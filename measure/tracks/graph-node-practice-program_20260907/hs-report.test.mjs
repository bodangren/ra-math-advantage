import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "@playwright/test";

test("review saved prerequisite steps across courses without transferring credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#prerequisite-review");
  assert.equal(await panel.count(), 1);
  await panel.locator("summary").click();
  const rows = panel.locator("textarea");
  const message = panel.getByRole("status");
  const list = panel.locator("#prerequisite-list");
  const run = async (text) => {
    await rows.fill(text);
    await panel.locator('button[type="submit"]').click();
  };
  const at = "2026-09-01T11:00:00.000Z";
  const check = at + "\tIM2.7.6\t1012>630\tcheck\t2/3\tLarger outcome in both sets";
  const retry = "2026-09-02T11:00:00.000Z\tIM2.7.6\t1012>630\tretry\t2/2";
  await run(retry + "\n" + check);
  const text = await list.innerText();
  assert.match(text, /Larger outcome in both sets/);
  assert.match(text, /Statistics and Probability.*S-CP\.A\.1/s);
  assert.match(text, /S-CP\.B\.7/);
  assert.match(text, /Draft/);
  assert.match(text, /2 of 3/);
  assert.match(text, /2 of 2/);
  assert.match(text, /different problem without help/i);
  assert.equal(await list.locator('a[href="#prerequisites-630-1012"]').count(), 1);
  const confirm = list.locator('a[href="#prerequisites-630-confirm"]');
  const [next] = await Promise.all([page.waitForEvent("popup"), confirm.click()]);
  await next.waitForLoadState();
  assert.equal(await next.inputValue("#component"), "confirm");
  assert.equal(await next.inputValue("#target"), "630");
  await next.close();
  await run(retry + "\n" + check.replace("09-01", "09-03"));
  assert.match(await list.innerText(), /after the return.*Check the target again/);
  await run(retry.replace("2/2", "1/2\tP(red or blue)"));
  assert.match(await list.innerText(), /Check the missed part/);
  await run(check + "\n" + at + "\tIM3.1.5\t708>755\tcheck\t2/2");
  assert.equal(await list.innerText(), "");
  assert.match(await message.innerText(), /shared review key/);
  await run(check.replace("2/3\tLarger outcome in both sets", "3/3"));
  assert.doesNotMatch(await list.innerText(), /Larger outcome in both sets/);
  assert.match(await list.innerText(), /No return result/);
  for (const bad of [check + "\n" + check, check.replace("630", "631"), check.replace("IM2", "IM3"),
    check.replace("09-01", "02-30"), check.replace("2026", "2099"), check.replace("check", "grade"),
    check.replace("2/3", "3/3"), check.replace("2/3", "3/2"), check.replace("2/3", "0/3"),
    "@case\t" + check]) {
    await run(bad);
    assert.equal(await list.innerText(), "", bad);
    assert.match(await message.innerText(), /row [12]/i);
  }
  await page.locator("#clear-student").click();
  await panel.locator("summary").click();
  await page.fill("#review-key", "case");
  const read = name => JSON.parse(readFileSync(new URL("../../../apps/math/curriculum/" + name + ".json", import.meta.url)));
  const fields = read("prerequisite-fields");
  const all = read("prerequisite-practice").links.flatMap(({ from, to, target }) => {
    const pair = from + ">" + to;
    return Object.entries(fields[pair]).map(([stage, parts]) =>
      ["@case", at, target, pair, stage, "0/" + parts.length, ...parts.map(([label]) => label)].join("\t"));
  });
  assert.equal(all.length, 417);
  await run(all.join("\n"));
  assert.match(await message.innerText(), /same student/i);
  assert.equal(await list.innerText(), "");
  await panel.getByRole("checkbox").check();
  await panel.locator('button[type="submit"]').click();
  assert.match(await message.innerText(), /417/);
  assert.equal(await list.locator("article").count(), 139);
  assert.equal(await list.locator("time").count(), 417);
  const whole = await list.innerText();
  for (const match of [/IM1\.1\.5/, /IM2\.12\.5/, /IM3\.1\.5/, /APPC\.1\.2/, /Signed half of the x coefficient/,
    /Component.*F-IF\.B\.6/s, /No Common Core link/, /Reviewed/]) assert.match(whole, match);
  assert.equal(await page.locator("#review-key").isEditable(), false);
  for (const id of ["standard-results", "manual-export", "series-export"]) assert.equal(await page.inputValue("#" + id), "");
  assert.equal(await page.evaluate(() => document.body.scrollWidth <= innerWidth), true);
  await rows.fill("@case\t" + check + "\n@other\t" + retry);
  assert.equal(await list.innerText(), "");
  await panel.locator('button[type="submit"]').click();
  assert.match(await message.innerText(), /review key on row 2/);
  await page.locator("#clear-student").click();
  assert.equal(await rows.inputValue(), "");
  assert.equal(await page.inputValue("#review-key"), "");
  assert.equal(await list.innerText(), "");
});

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
    assert.deepEqual(new Set(await page.locator("#cohort dt").allTextContents()),
      new Set(codes));
    for (const row of await page.locator("#cohort dd").allTextContents())
      assert.match(row, /^2 of 3 mastered · 1 developing/);
    const matched = page.locator("#matches details");
    assert.equal(await matched.count(), 4, label);
    assert.match(await matched.first().locator("summary").innerText(), /A · 2026-10-15.*0%.*180 RIT/);
    assert.match(await matched.nth(1).locator("summary").innerText(), /B · 2026-10-15.*100%.*210 RIT/);
    assert.equal(await matched.first().locator("dt").count(), codes.length);
    assert.match(await matched.last().locator("summary").innerText(), /Excluded.*missing/i);
    assert.match(await matched.last().textContent(), /on or after the test/);
    assert.match(report, /1 excluded test .*3 pairs · Pearson r = 1.000/);
    assert.match(report, /Tests entered 2026-10-15 · Decisions used 2026-09-01 ·/);
    assert.match(
      await calculate(rows, [...work, "A,2026-09-30,6.SP.B.5,M"]),
      /3 pairs · Pearson r = 1.000/,
    );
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

test("keep IM1 verbal translation available without the two rejected grade 6 links", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const open = async (tab, query) => {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await page.selectOption("#course", "IM1");
    await page.fill("#search", query);
    const item = page.locator("#list details").first();
    await item.locator("summary").first().click();
    return item.innerText();
  };
  const skill = await open("Skills", "Translate verbal descriptions into correct numerical expressions");
  assert.doesNotMatch(skill, /6\.EE\.A\.[12]|Prior grade/);
  assert.match(skill, /no exponents or variables/i);
  const objective = await open("Objectives", "IM1-M01-O01");
  assert.match(objective, /Write numerical expressions/);
  assert.doesNotMatch(objective, /6\.EE\.A\.[12]/);
  const { rows, entry } = await page.evaluate(() => ({
    rows: db.standards.filter(s => ["6.EE.A.1", "6.EE.A.2"].includes(s["Common Core"]))
      .map(s => [s["All component skill rows"], s["IM1 component rows"], s["IM1 direct rows"]]),
    entry: entryWorksheet("1"),
  }));
  assert.deepEqual(rows, [["2", "2", ""], ["9 | 10", "9 | 10", "3 | 4"]]);
  assert.ok(entry);
});

test("find every course standard even without an exact skill and open only core checks", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  await page.getByRole("button", { name: "Standards", exact: true }).click();
  const { map, standards } = await page.evaluate(() => {
    const { map, standards } = JSON.parse(document.querySelector("#data").textContent);
    return { map, standards };
  });
  assert.equal(map.length, 177);
  const full = map.filter((r) => r.Scope === "Core");
  assert.equal(full.length, 161);
  for (const course of ["IM3", "IM1", "IM2", "APPC", "All courses"]) {
    await page.selectOption("#course", course);
    while (await page.locator("#more").count()) await page.click("#more");
    const all = course === "All courses";
    const codes = new Set(map.filter((r) => r.Course === course).map((r) => r["Common Core"]));
    const expected = standards.filter((r) => all || codes.has(r["Common Core"]) ||
      r[course + " direct rows"] || r[course + " component rows"]);
    const actual = await page.locator("#list > details > summary").evaluateAll((nodes) =>
      nodes.map((s) => [s.firstChild.textContent.split(" · ")[0], s.querySelector("span").textContent]));
    assert.deepEqual(actual.map(([code]) => code), expected.map((r) => r["Common Core"]), course);
    for (const [i, row] of expected.entries()) {
      const prefix = all ? "All" : course;
      const kind = (suffix) => row[prefix + " " + suffix + (all ? " skill" : "") + " rows"];
      const label = kind("direct") ? "Direct skill link" : kind("component") ? "Component only" : "No exact skill";
      assert.equal(actual[i][1], row["Grade or scope"] + " · " + label, course + " " + actual[i][0]);
    }
    const hrefs = await page.locator('#list a[href^="#standard-"]').evaluateAll((links) =>
      links.map((a) => a.getAttribute("href")).sort());
    assert.deepEqual(hrefs, full.filter((r) => all || r.Course === course)
      .map((r) => "#standard-" + r.Course + "-" + r["Common Core"]).sort(), course);
  }
  await page.selectOption("#course", "IM3");
  await page.fill("#search", "S-IC.B.5");
  const row = page.locator("#list > details").filter({ hasText: "S-IC.B.5 · Statistics" });
  await row.locator("summary").first().click();
  assert.match(await row.locator("summary").first().innerText(), /No exact skill/);
  const link = row.getByRole("link", { name: "Check S-IC.B.5 in IM3" });
  const [method] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
  await method.waitForLoadState();
  const check = method.locator('[data-entry-standard="S-IC.B.5"]');
  assert.match(await check.innerText(), /IM3 teacher dashboard.*Select S-IC\.B\.5/);
  assert.match(await check.innerText(), /cannot establish mastery of the full standard/);
  assert.match(await check.locator("[data-check-method]").getAttribute("href"), /-830$/);
  for (const p of [page, method]) {
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
});

test("keep course evidence, standards and test windows separate", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await t.test("distinguish the audit from the later prerequisite review", async () => {
    const changes = page.locator("details").filter({ hasText: "Changes after this audit" });
    await changes.locator("summary").click();
    assert.match(await changes.innerText(), /9d4950d.*65 prerequisite links.*34.*draft/);
    const totals = await page.evaluate(() => [
      prerequisiteLinks.length + " prerequisites",
      supportLinks.length + " optional support checks",
      Object.keys(im3Checks).length + " IM3 Independent assignments",
      "201 original questions and 187 optional questions",
      Object.keys(independentQuestions).filter(id => {
        const skill = db.skills[Number(id) - 1];
        return skill["First lesson"].startsWith("IM3.") && skill["Review status"] === "draft";
      }).length + " draft skills first taught in IM3",
    ]);
    const overview = await changes.innerText();
    for (const total of totals) assert.ok(overview.includes(total), total);
    await tab("Skills");
    assert.match(await page.locator("section").innerText(), /841.*support.*919/);
  });
  await t.test("show only the selected course's link depth", async () => {
    await tab("Standards");
    await page.selectOption("#course", "IM3");
    await page.fill("#search", "A-CED.A.2");
    assert.match(await page.locator("#list summary").innerText(), /Component only/);
    await page.selectOption("#course", "All courses");
    assert.match(await page.locator("#list summary").innerText(), /Direct skill link/);
  });
  await t.test("locate independent work for each course and core code", async () => {
    await tab("MAP alignment");
    while (await page.locator("#more").count()) await page.locator("#more").click();
    const items = page.locator("#list details");
    assert.equal(await items.count(), 177);
    const hints = items
      .locator("dt")
      .filter({ hasText: /^Independent work$/ })
      .locator("xpath=following-sibling::dd[1]");
    const texts = await hints.allTextContents();
    assert.equal(texts.length, 161);
    for (const n of [1, 2, 3]) {
      const bank = JSON.parse(
        readFileSync(
          new URL(
            `../../../apps/math/curriculum/im${n}/standard-checks.json`,
            import.meta.url,
          ),
          "utf8",
        ),
      );
      const courseHints = texts.filter((text) => text.startsWith("IM" + n + " "));
      assert.equal(courseHints.length, Object.keys(bank).length);
      for (const code of Object.keys(bank)) {
        const hint = courseHints.find((text) => text.includes("Select " + code + ". "));
        assert.match(hint ?? "", /Common Core checks.*Independent confirmation/, code);
      }
    }
    const extras = items.filter({ hasText: "Additional (+)" });
    assert.equal(await extras.count(), 16);
    assert.equal(await extras.filter({ hasText: "Common Core checks" }).count(), 0);
  });
  await t.test("open a component check only from a target skill", async () => {
    await tab("MAP alignment");
    await page.fill("#search", "A-CED.A.1");
    assert.ok((await page.locator("#list [data-row]").count()) > 0);
    assert.equal(await page.locator("#list [data-target]").count(), 0);
  });
  await t.test("avoid double counting broader statistics standards", async () => {
    await tab("Student progress");
    for (const part of ["6.SP.B.5c", "6.SP.B.5d"]) {
      await page.getByLabel("Standard results").fill("6.SP.B.5 D M\n" + part + " D M");
      await tab("Summarize evidence");
      assert.match(await page.locator("output").innerText(), /broader code/);
    }
    await page.getByLabel("Standard results").fill("6.SP.B.5c D M\n6.SP.B.5d U M");
    await tab("Summarize evidence");
    assert.match(
      await page.locator("output").innerText(),
      /2 mastered .*Matched standards 1 .*1 gained/,
    );
  });
  await tab("Score comparison");
  await tab("Match dated records");
  await page.selectOption("#pick", { label: "IM3 · Algebra and number" });
  await page.fill("#scope", "A-CED.A.1");
  const scores = ["A", "B", "C"].map((key, i) =>
    [key, "2026-10-" + (15 + i), "IM3", "1.1", "Fall", "Algebra and number", i ? 210 : 180].join(
      ",",
    ),
  );
  const decisions = [
    "A,2026-08-15,A-CED.A.1,D",
    "B,2026-08-16,HSA-CED.A.1,M",
    "C,2026-09-01,A-CED.A.1,M",
  ];
  async function calculate(tests, work) {
    await page.fill("#scores", tests.join("\n"));
    await page.fill("#work", work.join("\n"));
    await tab("Calculate correlation");
    return page.locator("output").innerText();
  }
  await t.test("reject the same term label across years", async () => {
    assert.match(
      await calculate([scores[0], scores[1], scores[2].replace("2026", "2027")], decisions),
      /calendar year/,
    );
  });
  await t.test("reject a misspelled standard instead of retaining an older decision", async () => {
    assert.match(
      await calculate(scores, [...decisions, "B,2026-10-01,A-CDE.A.1,U"]),
      /evidence row 4/,
    );
  });
  await t.test("show the dates used after excluding older and later evidence", async () => {
    const result = await calculate(scores, [
      ...decisions,
      "A,2024-05-10,A-CED.A.1,M",
      "C,2026-10-17,A-CED.A.1,U",
    ]);
    assert.match(
      result,
      /Tests entered 2026-10-15 to 2026-10-17 · Decisions used 2026-08-15 to 2026-09-01/,
    );
    assert.match(result, /3 pairs · Pearson r = 1.000/);
  });
});

test("keep Pearson correlation stable for close scores and extreme scales", async (t) => {
  const page = await comparisonPage(t);
  const pairs = async (rows) => {
    await page.fill("textarea", rows);
    await page.click("#calc");
    return page.innerText("output");
  };
  const close = "200.00000000000003";
  assert.match(await pairs(`0,200\n100,${close}\n100,${close}`), /Pearson r = 1\.000/);
  assert.match(await pairs(`0,200\n100,200\n100,${close}`), /Pearson r = 0\.500/);
  assert.match(await pairs("50,210\n50.00000000000001,180\n50,210"), /Pearson r = −1\.000/);
  const zeros = "0".repeat(200);
  assert.match(await pairs(`0,1${zeros}\n50,3${zeros}\n100,2${zeros}`), /Pearson r = 0\.500/);
  assert.match(await pairs(`0,0.${zeros}1\n50,0.${zeros}3\n100,0.${zeros}2`), /Pearson r = 0\.500/);
  assert.match(await pairs("0,200\n50,200\n100,200"), /Both scores must vary/);
  assert.match(await pairs("50,180\n50,200\n50,210"), /Both scores must vary/);

  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  const keys = ["A", "B", "C"];
  await page.fill("#scores", keys.map((key, i) =>
    [key, "2026-05-05", "IM1", "1.1", "Spring", "Functions", i ? close : 200].join(",")).join("\n"));
  await page.fill("#work", keys.map((key, i) =>
    [key, "2026-04-25", "F-IF.B.6", i ? "M" : "D"].join(",")).join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"), /3 pairs · Pearson r = 1\.000/);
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

test("offer each graph support once with its review status and no placement weight", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const result = await page.evaluate(() => {
    const expected = [];
    for (const target of db.skills) {
      for (const status of ["Draft", "Reviewed"]) {
        for (const id of target[status + " skill support"].split(" | ").filter(Boolean)) {
          const from = db.skills.findIndex((s) => s["Skill ID"] === id) + 1;
          expected.push([from, Number(target["Review row"]), null, status.toLowerCase()]);
        }
      }
    }
    const notes = supportLinks.map(([s, d]) => supportNote(s, d));
    if (notes.some((note) => !note || note.length < 18 || note.endsWith(" undefined")))
      throw Error("Missing support advice");
    return {
      warnings: notes.filter((note) => note.includes("introduces this skill later")).length,
      expected: expected.sort(),
      actual: supportLinks.slice().sort(),
      pairs: checkLinks.map(([a, b]) => a + ">" + b),
    };
  });
  assert.equal(result.warnings, 17);
  assert.equal(result.expected.length, 286);
  assert.equal(result.actual.length, 286);
  assert.deepEqual(result.actual, result.expected);
  assert.equal(result.pairs.length, 436);
  assert.ok(result.pairs.includes("1012>630"));
  assert.equal(new Set(result.pairs).size, 436);
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.fill("#search", "801");
  await page.locator("#list summary").click();
  assert.match(await page.innerText("#list"), /introduces this skill later.*inverse argument/);
  await page.getByRole("button", { name: "Check optional skills", exact: true }).click({ timeout: 1800 });
  assert.equal(await page.inputValue("#target"), "801");
  await page.getByRole("button", { name: "Prerequisites", exact: true }).click();
  for (const [from, target, expected] of [
    ["1009", "845", /introduces this skill later/],
    ["914", "915", /introduces this skill later/],
    ["852", "922", /introduces this skill later/],
    ["903", "801", /introduces this skill later.*inverse argument/],
    ["803", "905", /Draft · Optional support · Optional method/],
    ["583", "934", /Reviewed · Optional support · Optional method/],
  ]) {
    await page.selectOption("#target", target);
    await page.selectOption("#component", from);
    const advice = await page.innerText("#relation");
    assert.match(advice, expected);
    assert.doesNotMatch(advice, /Weight/);
    assert.equal(await page.locator("[data-check]").count(), 1);
  }
});

test("review all draft prerequisites by target course and open only the selected operation", async (t) => {
  const page = await comparisonPage(t);
  await page.setViewportSize({ width: 360, height: 820 });
  await page.getByRole("button", { name: "Prerequisites", exact: true }).click();
  const menu = page.locator("#draft-links");
  assert.equal(await menu.count(), 1);
  assert.match(await menu.locator(":scope > summary").innerText(), /112/);
  await menu.locator(":scope > summary").click();
  const pairs = await page.evaluate(() => {
    const course = id => db.skills[id - 1]["First lesson"].split(".")[0];
    return prerequisiteLinks.filter(row => row[3] === "draft").map(([a, b,,,practice]) =>
      [course(b), course(a) !== course(b), "#prerequisites-" + b + "-" + a, practice]);
  });
  assert.equal(pairs.length, 112);
  for (const [name, total, cross] of [["IM1",52,0],["IM2",22,9],["IM3",25,20],["APPC",13,11]]) {
    const group = menu.locator("details").filter({ has: page.locator("summary", { hasText: name }) });
    await group.locator("summary").click();
    const links = await group.locator("a").evaluateAll(items => items.map(a =>
      [a.hash, a.innerText, a.target, a.rel, a.closest("ul").previousElementSibling.innerText]));
    assert.equal(links.length, total);
    assert.equal(links.filter(r => r[4].includes("earlier course")).length, cross);
    for (const [,prior,hash,task] of pairs.filter(p => p[0] === name)) {
      const row = links.find(r => r[0] === hash);
      assert.ok(row && row[1].includes(task), hash);
      assert.deepEqual(row.slice(2,4), ["_blank","noopener noreferrer"]);
      assert.equal(row[4].includes("earlier course"), prior);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.match(await menu.locator('a[href="#prerequisites-904-800"]').innerText(), /IM3 6.1.*APPC 2.13/);
  assert.match(await menu.locator('a[href="#prerequisites-224-220"]').innerText(), /Maximize.*minimum/);
  const destinations = await menu.locator("a").evaluateAll(links => links.map(a => a.hash));
  await page.evaluate(hashes => {
    for (const hash of hashes) {
      const [,to,from] = hash.split("-");
      practiceChecks(to,"prerequisites",from);
      const earlier = document.querySelectorAll("#sheet [data-check]");
      if (location.hash !== hash || earlier.length !== 1 || earlier[0].dataset.check !== from ||
          !document.querySelector("#relation").innerText.includes(from + " → " + to + " · Draft") ||
          !document.querySelector("#return") || document.querySelector("#sheet .key:not([hidden])"))
        throw Error("Unexpected draft worksheet " + hash);
    }
  }, destinations);
  await menu.locator(":scope > summary").click();
  await menu.locator("details summary").filter({ hasText: "IM2" }).click();
  const [pair] = await Promise.all([page.waitForEvent("popup"), menu.locator('a[href="#prerequisites-655-246"]').click()]);
  await pair.waitForLoadState();
  assert.equal(await pair.inputValue("#target"), "655");
  assert.equal(await pair.inputValue("#component"), "246");
  assert.match(await pair.innerText("#relation"), /246 → 655 · Draft.*9.5.*substitution/s);
  assert.equal(await pair.locator("[data-check]").count(),1);
  assert.equal(await pair.locator(".key:visible").count(),0);
  await pair.emulateMedia({ media:"print" });
  assert.equal(await pair.locator("#draft-links:visible, .key:visible").count(),0);
  assert.equal(await pair.locator("#sheet article:visible").count(),2);
});

test("check an alternate method from direct entry without disclosing the return problem", async (t) => {
  const page = await comparisonPage(t);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#entry-655", import.meta.url).href);
  await page.reload();
  const menu = page.locator("#next details").filter({ hasText: "Check a possible cause" });
  assert.equal(await menu.count(), 1);
  const first = await page.innerText("#return > p");
  await menu.locator("summary").click();
  const method = menu.locator('[data-from="249"]');
  assert.match(await method.innerText(), /addition or subtraction/);
  assert.match(await menu.locator('[data-from="256"]').innerText(), /multipliers/);
  const [check] = await Promise.all([page.waitForEvent("popup"), method.locator("a").click()]);
  await check.waitForLoadState();
  assert.equal(await check.inputValue("#target"),"249");
  assert.equal(await check.inputValue("#component"),"entry");
  assert.equal(await check.locator(".key:visible, [data-check]").count(),0);
  await check.close();
  await page.click("#showKey");
  await page.click("#next [data-retry]");
  assert.notEqual(await page.innerText("#return > p"), first);
  assert.equal(await page.inputValue("#component"), "return");
  assert.equal(await page.locator(".key:visible, [data-check], [data-retry]").count(),0);
  await page.selectOption("#component", "confirm");
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator("#sheet article:visible").count(),1);
  assert.equal(await page.locator(".advice:visible, .key:visible, #draft-links:visible").count(),0);
  await page.emulateMedia({ media: "screen" });
  const counts = await page.evaluate(() => {
    const results = {};
    for (const mode of ["checks", "prerequisites"]) {
      const ids = mode === "checks" ? Object.keys(checks) : [...new Set(checkLinks.map(r => String(r[1])))];
      practiceChecks(ids[0], mode, "entry");
      for (const id of ids) {
        const target = document.querySelector("#target");
        target.value = id;
        target.onchange();
        const found = [...document.querySelectorAll("#next [data-from]")].map(el => Number(el.dataset.from));
        const expected = methodChecks.filter(([,to,kind]) => to === Number(id) && kind !== "remove").map(row => row[0]);
        if (JSON.stringify(found) !== JSON.stringify(expected)) throw Error(mode + " " + id);
        for (const link of document.querySelectorAll("#next [data-from] a")) {
          const from = link.closest("[data-from]").dataset.from;
          if (!entryWorksheet(from) || link.hash !== (sharedIds.includes(from) ? "#shared-" : "#entry-") + from)
            throw Error("Wrong step " + from);
        }
        results[mode] = (results[mode] || 0) + found.length;
      }
    }
    return results;
  });
  assert.ok(counts.checks > 0 && counts.prerequisites > 0);
  t.diagnostic(JSON.stringify(counts));
});

test("distinguish a reviewed prerequisite link from the review of each skill", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-227-56", import.meta.url).href);
  assert.match(await page.innerText("#targetName"), /Skill status · draft/);
  assert.match(await page.innerText("#relation"), /56 → 227 · Reviewed.*Skill status · draft/);
  await page.selectOption("#target", "755");
  await page.selectOption("#component", "708");
  assert.match(await page.innerText("#relation"), /708 → 755 · Reviewed.*Skill status · approved/);
  assert.match(await page.innerText("#targetName"), /Skill status · draft/);
  await page.selectOption("#component", "confirm");
  assert.match(await page.innerText("#targetName"), /Skill status · draft/);
  assert.match(await page.innerText("[data-skip]"), /no automatic credit/);
  await page.selectOption("#target", "249");
  assert.match(await page.innerText('[data-next="256"]'), /Reviewed.*Skill status · draft/);
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.fill("#search", "755");
  await page.locator("summary").click();
  assert.match(await page.innerText("#list"), /Reviewed prerequisite.*708 .*Skill status · approved/s);
});

test("show the candidate prerequisite and a separate return task without granting credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = page.getByRole("button", { name: "Prerequisites", exact: true });
  assert.equal(await tab.count(), 1);
  await tab.click();
  const ids = await page.locator("#target option").evaluateAll((opts) => opts.map((o) => o.value));
  assert.equal(new Set(ids).size, 314);
  let method = 0,
    support = 0,
    draft = 0,
    reviewed = 0,
    soft = 0;
  const questions = new Map();
  const specific = new Set(["32>814","32>983","311>831","638>740","753>771","805>803","868>878","937>968"]);
  const returns = new Set();
  for (const id of ids) {
    await page.selectOption("#target", id);
    const earlier = await page
      .locator("[data-check]")
      .evaluateAll((items) => items.map((el) => el.dataset.check));
    assert.ok(earlier.length && !earlier.includes(id));
    if (id === "755") assert.deepEqual(earlier, ["708", "750"]);
    if (id === "710") assert.deepEqual(earlier, ["705", "706", "708"]);
    if (id === "711") assert.deepEqual(earlier, ["708"]);
    if (id === "919") assert.deepEqual(earlier, ["841", "942"]);
    if (id === "940") assert.deepEqual(earlier, ["939"]);
    for (const check of earlier) {
      await page.selectOption("#component", check);
      assert.equal(await page.locator(".key:visible").count(), 0);
      const text = await page.locator("#relation").innerText();
      if (/Optional method/.test(text)) {
        method++;
        assert.doesNotMatch(text, /Weight/);
        assert.ok(["905", "906", "934", "935"].includes(id));
        if (!/Optional support/.test(text)) assert.doesNotMatch(text, /Draft|Reviewed/);
      }
      if (/Optional support/.test(text)) {
        support++;
        assert.doesNotMatch(text, /Weight/);
        assert.match(text, /Draft|Reviewed/);
      } else if (/Optional method/.test(text)) {
        assert.doesNotMatch(text, /Weight/);
      } else if (/Draft/.test(text)) draft++;
      else {
        assert.match(text, /Reviewed/);
        reviewed++;
      }
      if (/Weight 0\.5/.test(text)) soft++;
      else if (!/Optional support|Optional method/.test(text)) assert.match(text, /Weight 1/);
      const items = await page.locator("#sheet article > p").allTextContents();
      assert.equal(items.length, 2);
      assert.ok(items.every((q) => q.length > 15));
      const pair = check + ">" + id;
      const questionId = specific.has(pair) ? pair : check;
      if (questions.has(questionId)) assert.equal(questions.get(questionId), items[0]);
      questions.set(questionId, items[0]);
      returns.add(items[1]);
      await page.locator("#showKey").click();
      const answers = await page.locator(".key:visible p").allTextContents();
      assert.equal(answers.length, 2);
      assert.ok(answers.every((answer) => answer.length > 5));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  assert.deepEqual([draft, reviewed, soft, support], [112, 27, 4, 286]);
  assert.match(questions.get("935"), /v − u.*2u.*dot product/);
  assert.match(questions.get("805>803"), /change of base.*log₆\(11\)/i);
  assert.equal(method, 13);
  assert.equal(questions.size, 261 + specific.size);
  for (const pair of specific) {
    const source = pair.split(">")[0];
    assert.ok(questions.get(pair) && questions.get(source));
    assert.notEqual(questions.get(pair), questions.get(source));
  }
  assert.equal(returns.size, 314);
  for (const q of questions.values()) assert.ok(!returns.has(q));
  await page.selectOption("#target", "710");
  assert.match(await page.locator("#targetName").innerText(), /IM2 12.5 · IM3 1.5/);
  await page.selectOption("#target", "755");
  assert.match(await page.locator("#relation").innerText(), /IM2 12\.5 \(supported step\) · IM3 1\.5 \(supported step\)/);
  await page.selectOption("#target", "862");
  assert.equal(
    await page
      .locator("#sheet svg circle")
      .evaluateAll((points) => points.filter((p) => getComputedStyle(p).fill !== "none").length),
    5,
  );
  for (const [id, count] of [
    ["862", 2],
    ["873", 2],
    ["49", 1],
    ["129", 2],
    ["237", 1],
    ["640", 2],
    ["741", 2],
    ["866", 2],
  ]) {
    await page.selectOption("#target", id);
    assert.equal(await page.locator("#sheet svg[aria-label]").count(), count);
  }
  await page.selectOption("#target", "940");
  await page.getByRole("button", { name: "Check earlier steps for 939" }).click();
  assert.equal(await page.locator("#target").inputValue(), "939");
  assert.deepEqual(await page.locator("[data-check]").evaluateAll((els) => els.map((el) => el.dataset.check)), ["10", "935", "937"]);
  assert.equal(await page.locator('[data-next="940"]').count(), 0);
  await page.getByRole("button", { name: /Return to target 940/ }).click();
  assert.equal(await page.inputValue("#component"), "return");
  assert.equal(await page.locator("#target").inputValue(), "940");
  await page.selectOption("#target", "919");
  await page.selectOption("#component", "942");
  assert.match(await page.locator("#relation").innerText(), /APPC 3.2/);
  assert.match(await page.locator("#sheet").innerText(), /vertical|undefined/i);
  await page.locator("#showKey").click();
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".key:visible, .tools:visible").count(), 0);
  assert.equal(await page.locator("#sheet article:visible").count(), 2);
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.fill("#search", "755");
  await page.locator("summary").click();
  await page.getByRole("button", { name: "Check prerequisites", exact: true }).click();
  assert.equal(await page.locator("#target").inputValue(), "755");
  assert.equal(await page.locator("[data-check]").count(), 2);
  assert.equal(await page.locator(".key:visible").count(), 0);
});

test("keep direct entry private when a teacher changes target skills across courses", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  for (const [tab, from, to] of [
    ["Component checks", "482", "534"],
    ["Prerequisites", "755", "919"],
  ]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await page.selectOption("#target", from);
    await page.selectOption("#component", "entry");
    await page.click("#showKey");
    await page.selectOption("#target", to);
    assert.equal(await page.inputValue("#component"), "entry", tab);
    assert.equal(await page.innerText("#return h3"), "Direct entry");
    assert.equal(await page.innerText("#return > p"), await page.evaluate((id) => entryTasks[id][0], to));
    assert.equal(await page.locator("[data-check], .key:visible").count(), 0);
    await page.click("#showKey");
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator("#sheet article:visible").count(), 1);
    assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
    await page.emulateMedia({ media: "screen" });
    for (const [stage, title] of [["return","Return to the target"],["confirm","Independent confirmation"]]) {
      await page.selectOption("#component", stage);
      await page.selectOption("#target", from);
      await page.click("#showKey");
      await page.selectOption("#target", to);
      assert.equal(await page.inputValue("#component"), stage, tab);
      assert.equal(await page.innerText("#return h3"), title);
      assert.equal(await page.locator("#sheet article").count(), 1);
      assert.equal(await page.locator("[data-check], .key:visible").count(), 0);
      assert.equal(await page.locator('[data-skip="'+to+'"]').count(), Number(stage==="confirm"));
      await page.emulateMedia({media:"print"});
      assert.equal(await page.locator("#sheet article:visible").count(), 1);
      assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
      await page.emulateMedia({media:"screen"});
    }
    await page.selectOption("#component", "");
    await page.selectOption("#target", from);
    assert.equal(await page.inputValue("#component"), "");
    assert.ok(await page.locator("[data-check]").count() > 0);
  }
});

for (const [name, hash, stage] of [
  ["prerequisite", "#prerequisites-755-708", "confirm"],
  ["component", "#checks-482", "return"],
  ["shared skill", "#shared-637", "confirm"],
  ["marked error", "#im3-step-2.4-2.remainder", "return"],
]) {
  test("restore the exact worksheet after a " + name + " check", async (t) => {
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
    page.setDefaultTimeout(4000);
    await page.goto(new URL("../../../outputs/hs-curriculum-review.html" + hash, import.meta.url).href);
    if (name === "marked error") await page.click("#im3-return");
    else await page.selectOption("#component", stage);
    const skill = await page.inputValue("#target");
    const prompt = await page.innerText("#return > p");
    const choices = await page.locator("#component option").allTextContents();
    await page.click("#showKey");
    assert.equal(await page.locator(".key:visible").count(), 1);
    await page.reload();
    assert.equal(await page.locator("#target").count(), 1);
    assert.equal(await page.inputValue("#target"), skill);
    assert.equal(await page.inputValue("#component"), stage);
    assert.deepEqual(await page.locator("#component option").allTextContents(), choices);
    assert.equal(await page.innerText("#return > p"), prompt);
    assert.equal(await page.locator("[data-check], .key:visible").count(), 0);
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator("#sheet article:visible").count(), 1);
    assert.equal(await page.locator(".key:visible, .tools:visible").count(), 0);
  });
}

test("reload a selected step without substituting a different operation", async (t) => {
  const page = await comparisonPage(t);
  for (const [label, id] of [["Prerequisites", "940"], ["Component checks", "482"]]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.selectOption("#target", id);
    const selected = await page.locator("[data-check]").last().getAttribute("data-check");
    await page.selectOption("#component", selected);
    const prompt = await page.innerText("[data-check] > p");
    await page.click("#showKey");
    await page.reload();
    assert.equal(await page.locator("[data-check]").count(), 1);
    assert.equal(await page.inputValue("#component"), selected);
    assert.equal(await page.innerText("[data-check] > p"), prompt);
    assert.equal(await page.locator(".key:visible").count(), 0);
    if (id === "940") {
      await page.click("[data-earlier='939']");
      await page.click("[data-earlier='937']");
      await page.click("#showKey");
      await page.reload();
      assert.equal(await page.inputValue("#target"), "937");
      assert.equal(await page.locator(".key:visible").count(), 0);
      assert.match(await page.innerText("[data-return]"), /target 939/);
      await page.click("[data-return]");
      await page.reload();
      assert.equal(await page.inputValue("#component"), "return");
      assert.equal(await page.locator("[data-check]").count(), 0);
      assert.match(await page.innerText("[data-return]"), /target 940/);
      await page.click("[data-return]");
      await page.reload();
      assert.equal(await page.inputValue("#target"), "940");
      assert.equal(await page.locator("[data-return]").count(), 0);
      assert.equal(await page.inputValue("#component"), "return");
      assert.equal(await page.locator("[data-check]").count(), 0);
    }
  }
  for (const invalid of ["checks-482-99999","prerequisites-940-10","checks-940-key"]) {
    await page.goto(new URL("../../../outputs/hs-curriculum-review.html#" + invalid, import.meta.url).href);
    await page.reload();
    assert.equal(await page.locator("#sheet").count(), 0);
  }
});

test("reload the selected confirmation without showing the original target or earlier steps", async (t) => {
  const page = await comparisonPage(t);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#entry-755", import.meta.url).href);
  await page.reload();
  for (const [stage, id] of [["confirm","919"],["return","755"],["entry","919"]]) {
    await page.selectOption("#component",stage);
    await page.selectOption("#target",id);
    const prompt = await page.innerText("#return > p");
    await page.click("#showKey");
    await page.reload();
    assert.equal(await page.inputValue("#target"),id);
    assert.equal(await page.inputValue("#component"),stage);
    assert.equal(await page.innerText("#return > p"),prompt);
    assert.equal(await page.locator("[data-check], .key:visible").count(),0);
  }
});

test("offer direct entry without showing earlier checks or granting credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const entries = new Map();
  const confirmations = new Map();
  for (const [name, count] of [["Component checks", 32], ["Prerequisites", 314]]) {
    await page.getByRole("button", { name, exact: true }).click();
    assert.equal(await page.locator('#component option[value="entry"]').count(), 1);
    const ids = await page.locator("#target option").evaluateAll((items) => items.map((o) => o.value));
    assert.equal(ids.length, count);
    for (const id of ids) {
      await page.selectOption("#target", id);
      await page.selectOption("#component", "");
      const prompt = await page.locator("#return > p").innerText();
      await page.locator("#showKey").click();
      const solution = await page.locator("#return .key p").innerText();
      await page.selectOption("#component", "entry");
      assert.equal(await page.locator("#sheet article").count(), 1);
      assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
      assert.equal(await page.locator("#return h3").innerText(), "Direct entry");
      const entry = await page.locator("#return > p").innerText();
      const graph = page.locator('#return svg[role="img"][aria-label]');
      const illustrated = ["49", "129", "168", "265", "640", "641", "704", "741", "862", "866", "873"].includes(id);
      assert.equal(await graph.count(), Number(illustrated), id);
      if (illustrated) {
        assert.ok((await graph.getAttribute("aria-label")).length > 24, id);
        assert.ok(await graph.isVisible());
      }
      assert.notEqual(entry, prompt, id);
      assert.ok(entry.trim() && !entry.includes("@"), id);
      assert.match(await page.locator("#relation").innerText(), /different problem/i);
      await page.locator("#showKey").click();
      const key = await page.locator(".key:visible p").innerText();
      assert.ok(key.trim() && key !== solution, id);
      if (entries.has(id)) assert.deepEqual(entries.get(id), [entry, key]);
      entries.set(id, [entry, key]);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      if (illustrated || id === ids[0]) {
        await page.emulateMedia({ media: "print" });
        assert.equal(await page.locator(".key:visible, .tools:visible, [data-check]").count(), 0);
        assert.equal(await page.locator("#return:visible").count(), 1);
        if (illustrated) assert.ok(await graph.isVisible());
        await page.emulateMedia({ media: "screen" });
      }
      await page.selectOption("#component", "confirm");
      assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
      assert.equal(await page.locator("#return h3").innerText(), "Independent confirmation");
      const fresh = await page.locator("#return > p").innerText();
      assert.ok(fresh.trim() && !fresh.includes("@") && fresh !== entry && fresh !== prompt, id);
      assert.match(await page.locator("#relation").innerText(), /without hints/);
      assert.equal(await graph.count(), Number(illustrated), id);
      if (illustrated) {
        assert.ok((await graph.getAttribute("aria-label")).length > 24, id);
        assert.ok(await graph.isVisible());
      }
      await page.click("#showKey");
      const answer = await page.locator(".key:visible p").innerText();
      assert.ok(answer.trim() && answer !== solution && answer !== key, id);
      if (confirmations.has(id)) assert.deepEqual(confirmations.get(id), [fresh, answer]);
      confirmations.set(id, [fresh, answer]);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      if (illustrated || id === ids[0]) {
        await page.emulateMedia({ media: "print" });
        assert.equal(await page.locator(".key:visible, .tools:visible, [data-check]").count(), 0);
        assert.equal(await page.locator("#return:visible").count(), 1);
        if (illustrated) assert.ok(await graph.isVisible());
        await page.emulateMedia({ media: "screen" });
      }
      await page.selectOption("#component", "return");
      assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
      assert.equal(await page.locator("#return h3").innerText(), "Return to the target");
      assert.equal(await page.locator("#return > p").innerText(), prompt);
      await page.locator("#showKey").click();
      assert.equal(await page.locator(".key:visible p").innerText(), solution);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator(".key:visible, .tools:visible, [data-check]").count(), 0);
    assert.equal(await page.locator("#return:visible").count(), 1);
    await page.emulateMedia({ media: "screen" });
  }
  assert.equal(confirmations.size, 332);
  assert.equal(new Set([...entries.values(), ...confirmations.values()].map(([prompt]) => prompt)).size, 664);
  assert.equal(entries.size, 332);
  assert.equal(new Set([...entries.values()].map(([prompt]) => prompt)).size, 332);
  await page.selectOption("#target", "17");
  await page.selectOption("#component", "entry");
  assert.match(await page.locator("#next").innerText(), /Next target 19.*Reviewed/);
  await page.getByRole("button", { name: /Next target 19/ }).click();
  assert.equal(await page.locator("#component").inputValue(), "entry");
  assert.equal(await page.locator("#target").inputValue(), "19");
  assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
  await page.selectOption("#target", "4");
  assert.equal(await page.locator("#component").inputValue(), "entry");
  assert.match(await page.locator("#next").innerText(), /Next target 17.*Draft/);
  await page.selectOption("#target", "939");
  assert.match(await page.locator("#next").innerText(), /Next target 940.*Reviewed/);
  await page.selectOption("#component", "937");
  assert.match(await page.locator("#relation").innerText(), /Optional support/);
  assert.equal(await page.locator("[data-check]").count(), 1);
  assert.equal(await page.locator("#return h3").innerText(), "Return to the target");
});

test("show the reason for every conditional check without treating methods as prerequisites", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  const pairs = await page.evaluate(() => {
    const expected = db.skills.flatMap((r) =>
      (r["Conditional check rows"].match(/\d+/g) ?? []).map((id) => id + ">" + r["Review row"]),
    );
    const optional = supportLinks.map(([from, to]) => from + ">" + to).sort();
    if (!["8>954", "19>960", "221>656", "486>488", "52>49", "52>50", "927>928", "935>965", "935>966", "937>939", "938>968", "943>946","32>969","797>970","805>971","23>972","816>973","494>974","23>975","841>976","637>1011","652>1011","1011>784","638>784","1011>887","1006>845","845>917","974>1003","975>1004","974>1005","41>1006","1003>1007","1006>1008","1008>1009","578>1010","725>839","1008>844","1009>845","1005>851","1005>913","1006>915","1008>916","1009>917","846>918","847>922",
      "27>29", "512>542", "449>546", "546>552", "311>554", "506>561", "559>562", "23>564", "588>591", "451>604", "456>613", "606>615", "27>636", "8>649", "21>653", "4>661", "690>691", "690>692", "37>703", "37>704", "700>704", "15>706", "4>714", "246>716", "32>721", "32>724", "15>705", "32>780"].every((pair) => optional.includes(pair)))
      throw Error("Unexpected support decisions");
    const found = methodChecks.map(([from, to, kind, note]) => {
      if (!db.skills[from - 1] || !db.skills[to - 1] || from === to) throw Error("Invalid skill");
      const inGraph = prerequisiteLinks.some(([s, d]) => s === from && d === to);
      if (inGraph !== (kind === "required")) throw Error("Wrong relation " + from + ">" + to);
      if (!["method", "support", "required", "remove"].includes(kind) || note.length < 18)
        throw Error("Missing decision for " + to);
      return from + ">" + to;
    });
    return { expected: expected.sort(), found: found.sort() };
  });
  assert.equal(new Set(pairs.expected).size, 1883);
  assert.deepEqual(pairs.found, pairs.expected);
  for (const [target, from, decision] of [
    [31, 8, "method"],
    [41, 39, "remove"],
    [4, 2, "required"],
    [129, 121, "required"],
    [108, 110, "method"],
    [488, 486, "support"],
    [656, 221, "support"],
    [928, 927, "support"],
    [939, 937, "support"],
    [49, 52, "support"],
    [658, 218, "required"],
    [954, 8, "support"],
    [825, 345, "required"],
    [860, 745, "required"],
    [840, 1005, "required"],
  ]) {
    await page.fill("#search", String(target));
    await page.locator("#list summary").click();
    const advice = page.locator('[data-from="' + from + '"]');
    assert.equal(await advice.count(), 1);
    assert.equal(await advice.getAttribute("data-kind"), decision);
    if (decision === "remove") {
      assert.equal(await advice.locator("button").count(), 0);
      assert.match(await advice.innerText(), /no line of symmetry/);
    } else {
      assert.ok((await advice.innerText()).length > 48);
      assert.equal(await advice.locator('[data-row="' + from + '"]').count(), 1);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.fill("#search", "31");
  await page.locator("#list summary").click();
  await page.locator('[data-from="8"] [data-row="8"]').click();
  assert.equal(await page.inputValue("#search"), "8");
  assert.equal(await page.locator("#list details[open]").count(), 1);
});

test("review all four courses' lesson codes without adding MAP or graph links", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const codes = new Set();
  for (const [app, modules] of [
    ["integrated-math-1", 14],
    ["integrated-math-2", 13],
    ["math", 0],
    ["pre-calculus", 0],
  ]) {
    const folder = new URL("../../../apps/" + app + "/convex/seed/", import.meta.url);
    const files = modules
      ? Array.from(
          { length: modules },
          (_, n) => `seed_im${app.at(-1)}_module_${n + 1}_standards.ts`,
        )
      : ["seed_lesson_standards.ts"];
    for (const file of files) {
      const source = readFileSync(new URL(file, folder), "utf8");
      const links = [...source.matchAll(/standardCode:\s*"([^"]+)"/g)];
      assert.ok(links.length, file);
      for (const link of links) codes.add(link[1]);
    }
  }
  const rejected = await page.evaluate(
    (all) => {
      const box = document.querySelector("#standard-results");
      return all.filter((code) => {
        box.value = code + " U D";
        box.dispatchEvent(new Event("input"));
        document.querySelector("#progress").click();
        return !document.querySelector("#standard-summary").textContent.includes("U → D");
      });
    },
    [...codes],
  );
  assert.deepEqual(rejected, []);
  await page.getByRole("button", { name: "Standards", exact: true }).click();
  for (const code of ["7.G.A.2", "7.SP.C.7a"]) {
    await page.fill("#search", code);
    assert.equal(await page.locator("#list summary").count(), 0);
  }
  await page.getByRole("button", { name: "Score comparison", exact: true }).click();
  await page.click("#match");
  const options = await page.locator("#pick option").allTextContents();
  assert.equal(options.length, 12);
  for (const label of options) {
    await page.selectOption("#pick", { label });
    assert.doesNotMatch(await page.inputValue("#scope"), /7\.G\.A\.2|7\.SP\.C\.7a/);
  }
});

test("reject empty spreadsheet columns before reporting strand gains or exporting MAP decisions", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const summarize = async (text) => {
    await page.fill("#standard-results", text);
    await page.click("#progress");
    return page.innerText("#standard-summary");
  };
  const valid = "hsf-if.b.6\t d \t m\nF-IF.B.4, M, D\nA-CED.A.1  -  U";
  assert.match(await summarize(valid), /1 gained/);
  await page.click("#manual-review summary");
  await page.fill("#manual-earlier", "2026-09-01");
  await page.fill("#manual-current", "2026-10-01");
  await page.fill("#manual-key", "case_1");
  await page.click("#manual-prepare");
  assert.match(await page.inputValue("#manual-export"), /case_1\t2026-10-01\tF-IF\.B\.6\tM/);
  for (const row of [
    "F-IF.B.6\tD\t\tM",
    "F-IF.B.6\t\tD\tM",
    "\tF-IF.B.6\tD\tM",
    "F-IF.B.6\tD\tM\t",
    "F-IF.B.6,D,,M",
  ]) {
    assert.match(await summarize(row), /Check row 1/);
    assert.equal(await page.isVisible("#manual-review"), false);
    assert.equal(await page.inputValue("#manual-export"), "");
  }
  assert.match(await summarize("F-IF.B.4 D M\n\nF-IF.B.6\tD\t\tM"), /Check row 3/);
});

test("export manual decisions for a single student and match only prior in-scope work", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Student progress");
  const summarize = async (text) => {
    await page.fill("#standard-results", text);
    await page.click("#progress");
    return page.innerText("#standard-summary");
  };
  const sample = "HSF-IF.B.6 D M\n7.G.A.2 U D\n7.SP.C.7a U M\nHSN-VM.C.11 U U";
  assert.match(await summarize(sample), /Prior grade/);
  assert.match(await page.innerText("#standard-summary"), /Number and Quantity \(\+\)/);
  await page.click("#manual-review summary");
  const key = page.locator("#manual-key");
  const earlier = page.locator("#manual-earlier");
  const current = page.locator("#manual-current");
  const rows = page.locator("#manual-export");
  await earlier.fill("2026-09-01");
  await current.fill("2026-09-01");
  await key.fill("case_1");
  await page.click("#manual-prepare");
  assert.equal(await rows.inputValue(), "");
  assert.match(await page.innerText("#manual-key-message"), /earlier/i);
  await current.fill("2026-10-01");
  await key.fill("bad key");
  await page.click("#manual-prepare");
  assert.equal(await rows.inputValue(), "");
  await key.fill("case_1");
  await page.click("#manual-prepare");
  const exported = await rows.inputValue();
  assert.equal(exported.split("\n").length, 8);
  assert.match(exported, /case_1\t2026-09-01\tF-IF\.B\.6\tD/);
  assert.match(exported, /case_1\t2026-10-01\tF-IF\.B\.6\tM/);
  assert.match(exported, /case_1\t2026-10-01\t7\.SP\.C\.7a\tM/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await earlier.fill("2026-11-01");
  assert.equal(await rows.inputValue(), "");
  assert.equal(await key.inputValue(), "case_1");
  await page.click("#manual-prepare");
  assert.equal(await rows.inputValue(), "");
  assert.match(await page.innerText("#manual-key-message"), /earlier/i);
  await earlier.fill("2026-09-01");
  await key.fill("case_2");
  assert.equal(await rows.inputValue(), "");
  assert.doesNotMatch(await rows.inputValue(), /case_1/);
  await page.fill("#standard-results", "F-IF.B.6 U U");
  assert.equal(await key.inputValue(), "");
  assert.equal(await rows.inputValue(), "");
  assert.equal(await page.isVisible("#manual-review"), false);
  assert.match(await summarize("F-IF.B.6 M M\nHSF-IF.B.6 D D"), /Duplicate/);
  assert.equal(await key.inputValue(), "");
  assert.equal(await rows.inputValue(), "");
  assert.match(await summarize("HSF-IF.C.7 U M\nF-IF.C.7a D M"), /broader code/);
  assert.match(await summarize("7.SP.C.7z U M"), /Check row/);
  await summarize(sample);
  await earlier.fill("2026-09-01");
  await current.fill("2026-10-01");
  await key.fill("case_3");
  await page.click("#manual-prepare");
  await page.click("#clear");
  for (const field of [key, earlier, current, rows]) assert.equal(await field.inputValue(), "");
  await tab("Score comparison");
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  await page.fill(
    "#scores",
    "case_1,2026-10-01,IM1,1.1,Fall,Functions,180\nB,2026-10-01,IM1,1.1,Fall,Functions,210\nC,2026-10-01,IM1,1.1,Fall,Functions,210",
  );
  await page.fill("#work", exported + "\nB,2026-09-01,F-IF.B.6,M\nC,2026-09-01,F-IF.B.6,M");
  await page.click("#calc");
  assert.match(
    await page.innerText("output"),
    /Decisions used 2026-09-01 · 1 standard .*3 pairs · Pearson r = 1\.000/,
  );
  await page.fill("#scope", "7.G.A.2");
  await page.click("#calc");
  assert.match(await page.innerText("output"), /Check the scope/);
  await tab("Student progress");
  assert.equal(await page.inputValue("#standard-results"), "");
  assert.equal(await rows.inputValue(), "");
});

test("keep core IM3 evidence when an additional inverse function part has a separate decision", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.fill("#review-key", "case_1");
  await page.click("#im3-review summary");
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  await page.fill("#im3-evidence", [
    "@case_1\t2026-12-01T10:00:00.000Z\t4.2\t1\t1\t8\t9\tF-BF.B.4\tcomponent\t0\tinverse-q-x",
    "@case_1\t2026-12-03T10:00:00.000Z\t4.2\t5\t1\t5\t5\tF-BF.B.4b\tdirect\t1",
  ].join("\n"));
  await page.click("#im3-review button[type=submit]");
  const core = page.locator('[data-im3-code="F-BF.B.4"]');
  const extra = page.locator('[data-im3-code="F-BF.B.4b"]');
  assert.equal(await core.getByLabel("Earlier decision").count(), 1);
  assert.equal(await core.getByRole("checkbox").count(), 0);
  await core.getByLabel("Earlier decision").selectOption("D");
  await extra.getByRole("checkbox", { name: /^Current/ }).check();
  await extra.getByLabel("Current decision").selectOption("M");
  const check = async (selector) => {
    const summary = await page.innerText(selector);
    assert.match(summary, /Functions\s+Earlier scope of 1 .*1 developing.*\s+F-BF\.B\.4\s+D → -/);
    assert.match(summary, /Functions \(\+\)\s+Earlier scope of 1 .*1 mastered.*\s+F-BF\.B\.4b\s+- → M/);
  };
  await page.click("#im3-use");
  await check("#standard-summary");
  await page.click("#im3-prepare");
  const decisions = await page.inputValue("#im3-export");
  assert.equal(decisions, "case_1\t2026-12-01\tF-BF.B.4\tD\ncase_1\t2026-12-15\tF-BF.B.4b\tM");

  await page.fill("#standard-results", "HSF-BF.B.4 D -\nF-BF.B.4b - M");
  await page.click("#progress");
  await check("#standard-summary");
  await page.click("#series-review summary");
  await page.fill("#series-first", "2026-12-01");
  await page.fill("#series-last", "2026-12-15");
  await page.fill("#series-scope", "F-BF.B.4 F-BF.B.4b");
  await page.fill("#series-IM3", decisions);
  await page.click("#series-review button[type=submit]");
  await check("#series-summary");
  assert.equal(await page.inputValue("#series-export"), decisions);

  // A later core decision can flag 4a for review. It cannot flag the additional part 4b.
  await page.fill("#series-scope", "F-BF.B.4a F-BF.B.4b");
  await page.fill("#series-IM3", [
    "case_1,2026-12-04,F-BF.B.4a,M",
    "case_1,2026-12-04,F-BF.B.4b,M",
    "case_1,2026-12-05,F-BF.B.4,D",
  ].join("\n"));
  await page.click("#series-review button[type=submit]");
  const message = await page.innerText("#series-message");
  assert.match(message, /Current review · Recheck F-BF\.B\.4a/);
  assert.doesNotMatch(message, /Recheck F-BF\.B\.4b/);
});

test("withhold IM3 mastery only for an exercise with a gap across that review cutoff", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click();
  await page.fill("#review-key", "case_1");
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const row = (day, attempt, task = "1.5-8", code = "N-CN.C.7") => [
    "@case_1", "2026-12-" + day + "T12:00:00.000Z", ...task.split("-"), attempt,
    bank[task][0], bank[task][0], code, "direct", 0,
  ].join("\t");
  const review = async (...lines) => {
    await page.fill("#im3-evidence", lines.join("\n"));
    await page.click("#im3-review button[type=submit]");
  };
  const standard = page.locator('[data-im3-code="N-CN.C.7"]');
  for (const [period, start, end] of [["Earlier", "01", "02"], ["Current", "02", "16"]]) {
    const first = row(start, 1);
    const third = row(end, 3);
    const full = standard.getByRole("checkbox", { name: new RegExp("^" + period) });
    const decision = standard.getByLabel(period + " decision", { exact: true });
    await review(third, first);
    assert.match(await standard.innerText(), /1\.5-8 · Attempt 1 · Correct/);
    assert.equal(await full.count(), 0);
    assert.equal(await decision.inputValue(), "U");
    assert.match(await page.innerText("#im3-message"), new RegExp("1\\.5-8.*" + period, "i"));
    await page.click("#im3-prepare");
    assert.doesNotMatch(await page.inputValue("#im3-export"), /\tM/);
    await review(third, first, row(start, 1, "1.4-7"));
    assert.equal(await full.count(), 1, "Another direct first attempt remains eligible");
    await review(third, first, row(end, 2));
    await full.check();
    await decision.selectOption("M");
    await page.click("#im3-prepare");
    assert.match(await page.inputValue("#im3-export"), /N-CN\.C\.7\tM/);
  }
  const partial = (day) => row(day, 2).replace("\t7\t7\tN-CN.C.7\tdirect", "\t1\t7\tA-REI.B.4b\tcomponent");
  const current = standard.getByRole("checkbox", { name: /^Current/ });
  const earlier = standard.getByRole("checkbox", { name: /^Earlier/ });
  const complete = row("03", 2).replace("\t7\t7\t", "\t1\t7\t");
  // A correction under a different standard must not disappear from the review.
  await review(partial("03"), row("02", 1));
  assert.equal(await current.count(), 0);
  assert.match(await standard.innerText(), /2026-12-03.*IM3 1.5-8.*Attempt 2.*Partly correct.*Missing standard row/s);
  assert.match(await page.innerText("#im3-message"), /Copy.*missing standard rows/i);
  await page.click("#im3-prepare");
  assert.match(await page.inputValue("#im3-export"), /2026-12-15\tN-CN.C.7\tU/);
  await review(partial("03"), row("02", 1), row("02", 1, "1.4-7"));
  assert.equal(await current.count(), 1, "Keep the other complete direct task eligible");
  await review(row("01", 1), partial("03"));
  await earlier.check();
  await standard.getByLabel("Earlier decision").selectOption("M");
  await page.click("#im3-prepare");
  assert.match(await page.inputValue("#im3-export"), /2026-12-01\tN-CN.C.7\tM.*2026-12-15\tN-CN.C.7\tU/s);
  await review(row("02", 1), partial("16"));
  assert.equal(await current.count(), 1, "Do not use a later correction to block a past decision");
  assert.doesNotMatch(await standard.innerText(), /Missing standard row/);
  await review(complete, row("02", 1));
  assert.equal(await current.count(), 1, "One consistent strand is sufficient");
  assert.doesNotMatch(await page.innerText("#im3-message"), /missing standard rows/i);
  const component = row("02", 1).replace("N-CN.C.7\tdirect","A-REI.B.4b\tcomponent");
  await review(complete, component);
  assert.equal(await current.count(), 0, "Do not infer a direct first attempt from a component");
  assert.match(await standard.innerText(), /Attempt 1.*Missing standard row/s);
  await review(complete, component, partial("03"), row("02", 1));
  assert.equal(await current.count(), 1);
  assert.doesNotMatch(await page.innerText("#im3-message"), /missing standard rows/i);
  assert.equal(await page.inputValue("#im3-export"), "");
  await review(row("01", 1), row("02", 2), row("16", 4));
  assert.equal(await standard.getByRole("checkbox", { name: /^Earlier/ }).count(), 1);
  assert.equal(await standard.getByRole("checkbox", { name: /^Current/ }).count(), 0);

  // The other task supports earlier mastery. A gap across both cutoffs can hide a correction.
  const confirmEarlier = async (...attempts) => {
    await review(row("01", 1, "1.4-7"), ...attempts);
    await earlier.check();
    await standard.getByLabel("Earlier decision").selectOption("M");
    await page.click("#im3-prepare");
    return page.inputValue("#im3-export");
  };
  const exportEarlier = (...attempts) => confirmEarlier(row("01", 1), ...attempts);
  const mastered = "case_1\t2026-12-01\tN-CN.C.7\tM";
  const gap = await exportEarlier(row("16", 3));
  assert.equal(gap, mastered + "\ncase_1\t2026-12-15\tN-CN.C.7\tU");
  assert.match(await standard.innerText(), /missing attempt/i);
  assert.equal(await exportEarlier(row("03", 2), row("16", 3)), gap);
  const restored = await exportEarlier(row("16", 2), row("16", 3));
  assert.equal(restored, mastered);
  assert.equal(await exportEarlier(), mastered);
  // A different exercise can start on a missing page and end after the cutoff.
  const after = row("16", 2);
  const missingFirst = await confirmEarlier(after);
  assert.equal(missingFirst, gap);
  assert.match(await standard.innerText(), /missing attempt/i);
  assert.doesNotMatch(await standard.innerText(), /1\.5-8|2026-12-16/);
  const message = page.locator("#im3-message");
  assert.match(await message.innerText(), /missing attempts.*1\.5-8.*copy.*older/i);
  assert.equal(await confirmEarlier(row("03", 1).replace("\t7\t7\t", "\t1\t7\t"), after), gap);
  assert.equal(await confirmEarlier(row("16", 1), after), mastered);
  assert.doesNotMatch(await message.innerText(), /missing attempt/i);
  const other = row("16", 2, "2.4-2", "A-APR.D.6");
  assert.equal(await confirmEarlier(other), "case_1\t2026-12-15\tA-APR.D.6\tU\n" + mastered,
    "Keep unrelated mastery and flag only the standard with a missing attempt");
  // A teacher can append this export to earlier decisions saved on a different page.
  await review(after, row("02", 1, "2.4-2", "A-APR.D.6"));
  await page.click("#im3-prepare");
  const appended = mastered + "\n" + await page.inputValue("#im3-export");
  assert.match(appended, /2026-12-15\tN-CN\.C\.7\tU/);
  assert.doesNotMatch(await standard.innerText(), /1\.5-8|2026-12-16/);
  assert.equal(await standard.getByRole("checkbox").count(), 0);
  await review(after);
  await page.click("#im3-prepare");
  assert.equal(await page.inputValue("#im3-export"), "case_1\t2026-12-15\tN-CN.C.7\tU");
  await review(after, row("16", 1));
  assert.equal(await standard.count(), 0);
  for (const history of [[row("03", 2)], [row("02", 1), row("03", 3)]]) {
    await review(...history);
    assert.match(await message.innerText(), /missing attempts.*1\.5-8.*copy.*older/i);
    assert.match(await message.innerText(), /compare.*courses/i);
  }
  await review(row("03", 2), row("02", 1));
  assert.doesNotMatch(await message.innerText(), /missing attempt/i);
  // A missing page can affect both a whole standard and its part on the same task.
  await review(row("16", 2, "5.5-1", "S-ID.B.6a"),
    row("16", 2, "5.5-1", "S-ID.B.6").replace("direct", "component"));
  await page.click("#im3-use");
  assert.match(await page.innerText("#standard-summary"), /1 unknown.*S-ID\.B\.6a/s);
  await page.click("#im3-prepare");
  assert.equal(await page.inputValue("#im3-export"), "case_1\t2026-12-15\tS-ID.B.6a\tU");
  await page.getByRole("button", { name: "Score comparison" }).click();
  await page.click("#match");
  await page.selectOption("#pick", "IM2 · Algebra and number");
  await page.fill("#scope", "N-CN.C.7");
  await page.fill("#scores", "case_1,2026-12-16,IM2,1.1,Winter,Algebra and number,210");
  for (const [work, result] of [
    [gap, /Excluded · unknown decision/],
    [missingFirst, /Excluded · unknown decision/],
    [appended, /Excluded · unknown decision/],
    [restored, /Included · 1 of 1 mastered/],
  ]) {
    await page.fill("#work", work);
    await page.click("#calc");
    assert.match(await page.innerText("#matches summary"), result);
  }
});

test("review current IM3 skill links alongside earlier attempts", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#im3-review summary");
  await page.getByLabel("Earlier cutoff (UTC)", { exact: true }).fill("2026-12-01");
  await page.getByLabel("Current cutoff (UTC)", { exact: true }).fill("2026-12-15");
  const list = page.locator("#im3-review-list");
  const submit = async (...rows) => {
    await page.fill("#im3-evidence", rows.join("\n"));
    await page.click("#im3-review button[type=submit]");
    return page.innerText("#im3-message");
  };

  const earlier = "2026-12-01T09:00:00.000Z\t6.3\t9\t1\t4\t5\tF-BF.B.5\tcomponent\t1";
  const at = "2026-12-02T09:00:00.000Z";
  const logs = "Evaluate logarithms with the Change of Base Formula";
  const graph = "Solve a logarithmic model by graph intersection";
  const miss = at + "\t6.3\t5\t1\t4\t5\tF-BF.B.5\tcomponent\t1\tindependent-26-change-base\t" + logs;
  const plot = at + "\t6.3\t6\t1\t9\t9\tA-REI.D.11\tcomponent\t0\t\t" + graph;
  const correction = at + "\t6.3\t9\t2\t5\t5\tF-BF.B.5\tcomponent\t1\t\t" + logs;
  assert.match(await submit(miss, plot, earlier, correction), /3 tasks · 4 attempts/);
  const attempts = list.locator("[data-im3-code] li");
  assert.match(await attempts.filter({ hasText: "6.3-9 · Attempt 1" }).innerText(), /Skill 805/);
  for (const [item, title] of [["5 · Attempt 1", logs], ["6 · Attempt 1", graph], ["9 · Attempt 2", logs]]) {
    const line = await attempts.filter({ hasText: "6.3-" + item }).innerText();
    assert.ok(line.includes(title), line);
    assert.doesNotMatch(line, /Skill 805|\d+\/\d+/);
    if (item.startsWith("9")) assert.match(line, /Correction/);
  }
  assert.match(await list.innerText(), /Which quotient equals log₇ 3\?/);
  assert.equal(await list.locator('a[href="#im3-confirm-805"], option[value="M"]').count(), 0);
  for (const invalid of [
    [miss.replace("component", "direct")],
    [miss.replace(logs, graph)],
    [earlier, earlier + "\t\t" + logs],
  ]) {
    assert.match(await submit(...invalid), /row 1|row 2|conflict/i);
    assert.equal(await list.innerText(), "");
  }

  // Build the expected imports from the app's curriculum, independently of the report's links.
  const read = (name) => JSON.parse(readFileSync(new URL("../../../apps/math/curriculum/" + name + ".json", import.meta.url)));
  const { assigned, standards } = read("im3/skill-graph/im3-independent-practice-credit");
  const { skills, merged } = read("skill-links");
  const changes = read("im3/exercise-skills");
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const titles = new Map(skills.map(({ id, title }) => [id, title]));
  const lines = Object.entries(assigned).flatMap(([task, old]) => {
    const id = merged[changes[task]] ?? changes[task];
    if (!id || id === (merged[old] ?? old)) return [];
    const [max] = bank[task];
    return standards[id].map(({ code, scope, plus }) =>
      [at, ...task.split("-"), 1, max, max, code, scope, plus ? 1 : 0, "", titles.get(id)].join("\t"),
    );
  });
  const parsed = await page.evaluate((text) => readIm3Evidence(text).attempts.length, lines.join("\n"));
  assert.equal(parsed, 124);
});

test("review IM3 evidence with distinct periods and preserve manual decisions", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click({ timeout: 2500 });
  const credit = JSON.parse(
    readFileSync(
      new URL(
        "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const bank = JSON.parse(await page.locator("#im3-checks").textContent());
  const taskRows = (task, at, attempt = 1, score = bank[task][0], max = bank[task][0]) => {
    const [lesson, example] = task.split("-");
    return credit.standards[credit.assigned[task]].map(({ code, scope, plus }) =>
      [at, lesson, example, attempt, score, max, code, scope, plus ? 1 : 0].join("\t"),
    );
  };
  const pull = (label) => page.getByLabel(label, { exact: true });
  const evidence = pull("IM3 evidence rows");
  const message = page.locator("#im3-message");
  const list = page.locator("#im3-review-list");
  const use = page.getByRole("button", { name: "Summarize reviewed decisions", exact: true });
  const inspect = page.getByRole("button", { name: "Review pasted evidence", exact: true });
  const standard = (code) => list.locator('[data-im3-code="' + code + '"]');
  const decide = (code, period) => standard(code).getByLabel(period + " decision", { exact: true });

  await pull("Earlier cutoff (UTC)").fill("2026-12-01");
  await pull("Current cutoff (UTC)").fill("2026-12-15");
  for (const task of ["1.5-5", "1.5-7"]) {
    const lines = taskRows(task, "2026-12-02T00:00:00.000Z");
    await evidence.fill(lines.join("\n"));
    await inspect.click();
    assert.match(await standard("A-REI.B.4b").innerText(), /Skill 710 .*Component/);
    assert.equal(await decide("A-REI.B.4b", "Current").locator('option[value="M"]').count(), 0);
    await evidence.fill(lines.join("\n").replace("A-REI.B.4b\tcomponent", "A-REI.B.4b\tdirect"));
    await inspect.click();
    assert.match(await message.innerText(), /Check evidence row/);
  }
  const earlier = taskRows("1.5-8", "2026-12-01T23:59:59.999Z");
  const current = taskRows("1.5-8", "2026-12-02T00:00:00.000Z", 2, 2);
  const after = taskRows("1.5-8", "2026-12-16T00:00:00.000Z", 3);
  const fixture = [
    ...earlier,
    ...earlier,
    ...taskRows("5.5-1", "2026-12-01T12:00:00.000Z"),
    ...taskRows("9.6-1", "2026-11-29T10:00:00.000Z"),
    ...current,
    ...taskRows("1.6-3", "2026-12-15T23:59:59.999Z", 1, 0),
    ...after,
  ].join("\n");
  await evidence.fill(fixture);
  await inspect.click();
  assert.match(await message.innerText(), /4 tasks · 5 attempts/);
  assert.match(await message.innerText(), /2 duplicate rows/);
  assert.match(await message.innerText(), /1 attempt after the current cutoff/);
  assert.match(await standard("N-CN.C.7").innerText(), /1\.5-8.*Skill 755 · draft.*Direct skill and lesson/s);
  assert.match(await standard("N-CN.C.7").innerText(), /Attempt 1 · Correct · .*Direct/);
  assert.match(await standard("N-CN.C.7").innerText(), /Attempt 2 · Partly correct · .*Direct/);
  assert.doesNotMatch(await standard("N-CN.C.7").innerText(), /Attempt 3/);
  assert.match(await standard("A-REI.B.4b").innerText(), /Component/);
  assert.match(await standard("A-REI.B.4b").innerText(), /Not correct yet.*Direct/s);
  assert.equal(await decide("S-ID.B.6", "Earlier").count(), 0);
  assert.match(await standard("S-ID.B.6").innerText(), /subpart/);
  assert.equal(await decide("S-ID.B.6a", "Earlier").count(), 1);
  assert.equal(await decide("A-REI.B.4b", "Earlier").locator('option[value="M"]').count(), 0);
  assert.equal(await decide("A-REI.B.4b", "Current").locator('option[value="M"]').count(), 0);
  assert.equal(await decide("N-CN.C.7", "Earlier").inputValue(), "U");
  assert.equal(await decide("N-CN.C.7", "Current").inputValue(), "U");
  assert.ok(await decide("F-BF.B.3", "Current").isDisabled());
  assert.equal(await decide("F-BF.B.3", "Current").inputValue(), "-");

  const manual = pull("Standard results");
  await manual.fill("F-IF.B.6 D M");
  await page.getByRole("button", { name: "Summarize evidence", exact: true }).click();
  assert.match(await page.locator("#standard-summary").innerText(), /1 gained/);
  await decide("N-CN.C.7", "Earlier").selectOption("D");
  const full = (code, period) =>
    standard(code).getByRole("checkbox", {
      name: period + " · I checked independent work for all of " + code + " in this period.",
      exact: true,
    });
  assert.equal(await decide("N-CN.C.7", "Current").locator('option[value="M"]').count(), 0);
  assert.doesNotMatch(await standard("N-CN.C.7").innerText(), /Common Core checks/);
  assert.equal(await full("N-CN.C.7", "Current").count(), 0);
  assert.match(await standard("N-CN.C.7").innerText(), /Attempt 2 · Partly correct · Correction/);
  assert.equal(await decide("N-CN.C.7", "Current").locator('option[value="D"]').count(), 0);
  assert.equal(await full("N-CN.C.7", "Earlier").count(), 1);
  // A different exercise can supply independent work in the current period.
  const fresh = taskRows("1.4-7", "2026-12-03T00:00:00.000Z");
  await evidence.fill([fixture, ...fresh].join("\n"));
  await inspect.click();
  await decide("N-CN.C.7", "Earlier").selectOption("D");
  await full("N-CN.C.7", "Current").check();
  await decide("N-CN.C.7", "Current").selectOption("M");
  assert.equal(await decide("F-BF.B.3", "Earlier").locator('option[value="M"]').count(), 0);
  assert.equal(await full("F-BF.B.3", "Current").count(), 0);
  assert.match(await standard("F-BF.B.3").innerText(), /even and odd/);
  await full("F-BF.B.3", "Earlier").check();
  assert.equal(await decide("F-BF.B.3", "Earlier").inputValue(), "U");
  await decide("F-BF.B.3", "Earlier").selectOption("M");
  await use.click();
  assert.equal(await manual.inputValue(), "F-IF.B.6 D M");
  assert.match(await page.locator("#standard-summary").innerText(), /N-CN.C.7\s+D → M/);
  assert.match(await page.locator("#standard-summary").innerText(), /A-REI.B.4b\s+U → U/);
  await pull("Temporary student key (optional)").fill("case_1");
  await page.click("#im3-prepare");
  const exportBox = pull("Rows for score comparison");
  const decisionRows = await exportBox.inputValue();
  assert.match(decisionRows, /case_1\t2026-12-01\tN-CN.C.7\tD/);
  assert.match(decisionRows, /case_1\t2026-12-15\tN-CN.C.7\tM/);
  assert.match(decisionRows, /case_1\t2026-12-15\tA-REI.B.4b\tU/);
  assert.doesNotMatch(decisionRows, /\tS-ID\.B\.6\t/);
  assert.doesNotMatch(decisionRows, /2026-12-15\tF-BF\.B\.3\t/);
  assert.match(decisionRows, /2026-12-01\tF-BF\.B\.3\tM/);
  // Use only the teacher decisions, never the raw score columns.
  await page.click("#series-review summary");
  await page.fill("#series-first", "2026-12-01");
  await page.fill("#series-last", "2026-12-15");
  await page.fill("#series-key", "case_1");
  await page.fill("#series-scope", "N-CN.C.7 A-REI.B.4b");
  await page.fill("#series-IM2", "case_1,2026-11-12,A-REI.B.4b,D");
  await page.fill("#series-IM3", decisionRows);
  await page.getByRole("button", { name: "Compare course decisions" }).click();
  assert.match(await page.innerText("#series-summary"), /N-CN\.C\.7\s+D → M/);
  assert.match(await page.innerText("#series-summary"), /A-REI\.B\.4b\s+U → U/);
  assert.equal((await page.inputValue("#series-export")).split("\n").length, 5);
  assert.equal(await exportBox.inputValue(), decisionRows);
  await page.getByRole("button", { name: "Clear course comparison" }).click();
  await page.click("#series-review summary");
  const sheets = page.locator('#im3-answers a[href^="#prerequisites-"]:not([data-method])');
  const methods = page.locator("#im3-answers a[data-method]");
  const shared = page.locator('#im3-answers a[href^="#shared-"]');
  assert.equal(await sheets.count(), 2);
  const sheet = page.getByRole("link", { name: /IM3 1\.5-8/ });
  assert.equal(await sheet.getAttribute("href"), "#prerequisites-755");
  assert.equal(await sheet.getAttribute("rel"), "noopener noreferrer");
  const opened = page.context().waitForEvent("page", { timeout: 10000 });
  await sheet.click();
  const copy = await opened;
  await copy.waitForLoadState();
  assert.equal(await copy.locator("#target").inputValue(), "755");
  assert.equal(await copy.locator("#sheet [data-check]").count(), 2);
  assert.match(await copy.locator("#relation").innerText(), /708 → 755.*Reviewed.*IM2/);
  assert.match(await copy.locator("#relation").innerText(), /750 → 755.*Reviewed.*IM3/);
  assert.equal(await copy.locator("#return").count(), 1);
  assert.equal(await copy.locator(".key:visible").count(), 0);
  assert.doesNotMatch(await copy.locator("body").innerText(), /case_1|2026-12-02T|Attempt 2/);
  await copy.close();
  assert.equal(await decide("N-CN.C.7", "Current").inputValue(), "M");
  assert.equal(await exportBox.inputValue(), decisionRows);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await full("F-BF.B.3", "Earlier").uncheck();
  assert.equal(await decide("F-BF.B.3", "Earlier").inputValue(), "U");
  assert.equal(await decide("N-CN.C.7", "Current").inputValue(), "M");
  assert.equal(await exportBox.inputValue(), "");
  assert.equal(await page.innerText("#standard-summary"), "");
  await pull("Temporary student key (optional)").fill("case_2");
  await page.click("#im3-prepare");
  assert.match(await page.innerText("#im3-key-message"), /Clear student work/);
  assert.equal(await exportBox.inputValue(), "");
  await pull("Temporary student key (optional)").fill("bad key");
  assert.equal(await exportBox.inputValue(), "");
  await pull("Earlier cutoff (UTC)").fill("2026-12-03");
  assert.equal(await sheets.count(), 0);
  assert.equal(await methods.count(), 0);
  assert.equal(await list.locator("select").count(), 0);
  assert.equal(await exportBox.inputValue(), "");
  assert.equal(await page.locator("#standard-summary").innerText(), "");
  assert.equal(await manual.inputValue(), "F-IF.B.6 D M");
  await page.getByRole("button", { name: "Clear IM3 review", exact: true }).click();
  assert.equal(await evidence.inputValue(), "");
  assert.equal(await pull("Current cutoff (UTC)").inputValue(), "");
  assert.equal(await manual.inputValue(), "F-IF.B.6 D M");

  await pull("Earlier cutoff (UTC)").fill("2026-12-01");
  await pull("Current cutoff (UTC)").fill("2026-12-15");
  for (const [task, max, missed, expected, input] of [
    ["6.3-2", 7, "plot", [989]],
    ["6.3-2", 7, "rate", []],
    ["6.3-6", 9, "independent-28-x-coordinate", [989]],
    ["6.4-6", 8, "independent-41-balance", [983]],
    ["6.5-1", 13, "independent-7a-k", [990]],
    ["6.5-1", 13, "independent-7c-threshold", [991]],
    ["6.5-1", 13, "independent-7a-rate,independent-7a-k,independent-7c-inequality", [990,991]],
    ["6.5-1", 13, "independent-7b-time", []],
    ["6.1-9", 5, "graphDivideInitial,graphIdentifyLogArgument", [], "the division by the initial amount"],
    ["6.1-10", 5, "graphIdentifyExponentialBase,graphConvertToLog", [], "the exponential base"],
    ["6.1-11", 14, "independent-25-rule,first-direction", [], "the first graph rule"],
    ["6.1-5", 14, "second-direction,second-right", [], "the direction of the second graph"],
    ["6.3-7", 4, "independent-12-log-equation,independent-12-power-property", [], "the logarithmic equation"],
    ["6.3-8", 4, "independent-12-isolate,independent-12-solution", [], "the exact solution"],
    ["6.3-9", 5, "independent-26-common-logs,independent-26-numerator", [], "the order of the logarithms"],
    ["6.3-5", 5, "independent-26-denominator,independent-26-value", [], "the denominator"],
    ["6.4-8", 6, "independent-25-power,independent-25-quotient", [], "the power rule"],
    ["6.4-9", 6, "independent-26-product,independent-26-single-log", [], "the product rule"],
    ["6.4-10", 3, "independent-30-natural-log,independent-30-isolate", [], "the natural logarithm"],
    ["6.4-4", 3, "independent-30-isolate,independent-30-value", [], "the exact solution"],
    ["6.5-4", 13, "independent-7a-rate-equation,independent-7a-rate", [990], "the rate equation"],
    ["6.5-5", 13, "independent-7a-model,independent-7c-inequality,independent-a309", [990], "the model for A"],
    ["6.5-4", 13, "independent-7a-model,independent-b31", [990,991]],
    ["6.5-5", 13, "independent-7b-equation,independent-7b-time", [], "the target equation"],
    ["6.5-4", 13, "independent-7c-inequality,independent-7c-threshold-equation", [991], "the strict inequality"],
    ["6.5-5", 13, "independent-7c-threshold-equation,independent-7c-threshold", [991], "the exact threshold"],
    ["6.5-6", 6, "independent-5-time,independent-5-check", [], "the rounded age"],
    ["6.5-2", 7, "independent-6a-rate", [990]],
    ["6.5-2", 7, "independent-6c-time", []],
    ["7.1-1", 6, "rationalOriginalRestrictions", [992]],
    ["7.1-4", 6, "independent-18-restriction", []],
    ["7.1-5", 9, "independent-23-divisor-nonzero-restriction", [992]],
    ["7.2-1", 11, "independent-6-domain,independent-25-domain", [992]],
    ["7.2-1", 11, "independent-6-lcd", []],
    ["7.3-2", 16, "graphReciprocalDomain", [992]],
    ["7.3-3", 15, "graphCostDomain", []],
    ["7.4-2", 15, "rationalAlgebraicDomain", [992]],
    ["7.4-2", 15, "rationalCountDomain", []],
    ["7.4-4", 12, "independent-14-slant-asymptote", [819]],
    ["7.4-4", 12, "independent-14-vertical-asymptote", [881]],
    ["7.6-3", 10, "independent-mixture-algebraic-exclusion", [992]],
    ["7.6-6", 9, "independent-24-interval-2-sign", [880]],
    ["7.6-6", 9, "independent-24-excluded", [992]],
    ["7.6-7", 5, "independent-26-minimum", []],
    ["7.1-6", 12, "independent-12-product-numerators,independent-12-numerator", [], "the products before cancellation"],
    ["7.1-7", 12, "independent-14-reciprocal-denominator,independent-14-product-denominators", [], "the reciprocal of the divisor"],
    ["7.1-7", 12, "independent-14-restrictions", [992]],
    ["7.2-6", 11, "independent-6-lcd,independent-6-first", [], "the common denominator"],
    ["7.2-6", 11, "independent-25-domain", [992]],
    ["7.2-7", 11, "independent-25-second,independent-25-combined", [], "both rewritten numerators"],
    ["7.2-1", 11, "independent-25-combined,independent-25-factored-numerator", [], "the combined numerator"],
    ["7.3-6", 6, "independent-22-h,independent-22-substitution", [], "the horizontal shift"],
    ["7.3-7", 6, "independent-22-k,independent-22-subtract", [], "the vertical shift"],
    ["7.3-7", 6, "independent-22-subtract,independent-22-a", [], "the two signed differences"],
    ["7.3-6", 6, "independent-22-substitution,independent-22-a", [], "the two signed differences"],
    ["7.3-5", 6, "independent-22-a,independent-22-rule", [], "the scale factor"],
    ["7.4-6", 12, "independent-4-domain", [992]],
    ["7.4-6", 12, "independent-4-numerator-degree,independent-4-horizontal-asymptote", [], "the two degrees"],
    ["7.4-7", 15, "rationalAlgebraicDomain,rationalAlgebraicZero", [992], "the original domain"],
    ["7.4-8", 15, "rationalVerticalAsymptote", [881]],
    ["7.4-9", 12, "independent-14-slant-asymptote", [819]],
    ["7.4-10", 12, "independent-14-remainder", [819]],
    ["7.4-10", 12, "independent-14-table-3,plot", [], "the table values"],
    ["7.4-11", 12, "independent-14-slant-asymptote", [819]],
    ["7.4-11", 12, "independent-14-remainder", [819]],
    ["7.4-11", 12, "independent-14-vertical-asymptote", [881]],
    ["7.4-11", 12, "independent-14-table-3,plot", [], "the table values"],
    ["7.6-8", 9, "independent-24-excluded,independent-24-solution", [992], "the excluded inputs"],
    ["7.6-8", 9, "independent-24-interval-3-sign,independent-24-solution", [880], "the signs on the intervals"],
    ["7.6-6", 9, "independent-24-numerator,independent-24-zeros", [], "the combined numerator"],
    ["2.3-10", 4, "polyNegativeRow,polyCombine", [], "the partial products"],
    ["2.3-11", 4, "polyConstantRow,polyCombine", [], "the partial products"],
    ["2.4-6", 8, "first-term,first-product", [], "the first quotient term"],
    ["2.4-6", 8, "second-product,remainder", [], "the second product"],
    ["2.4-5", 19, "normalization,coefficient-0", [], "the leading coefficient of the divisor"],
    ["2.4-5", 19, "bottom-3,normalized-remainder", [], "the last bottom entry"],
    ["2.4-5", 19, "normalized-remainder,remainder", [], "the remainder after normalization"],
    ["2.4-5", 19, "root,product-0", [], "the synthetic value"],
    ["2.4-7", 17, "root,excluded", [], "the synthetic value"],
    ["2.4-7", 17, "root,product-0", [], "the synthetic value"],
    ["2.4-7", 17, "bottom-1,product-1", [], "the previous bottom entry"],
    ["2.4-7", 17, "coefficient-2,bottom-2", [], "the dividend coefficient"],
    ["2.4-7", 17, "product-2,bottom-3", [], "the product in this column"],
    ["3.1-3", 6, "volume-function,solution-x", [], "the volume function"],
    ["3.1-2", 6, "target-volume,plot", [], "the target volume"],
    ["3.1-3", 6, "solution-x,height", [], "the intersection"],
    ["3.2-8", 7, "polyCommonPower,polyMultiplicity", [], "the common power"],
    ["3.2-9", 8, "substitution,quadratic-form", [], "the substitution"],
    ["3.2-10", 8, "quadratic-form,negative-factor", [], "the equation in u"],
    ["3.2-9", 8, "positive-factor,positive-u", [], "the factor with the positive solution"],
    ["3.2-10", 8, "negative-u,imaginary-root-radicand", [], "the negative solution for u"],
    ["3.3-3", 7, "rectangle-first-products,rectangle-cancellation", [], "the partial products"],
    ["3.3-4", 7, "width-positive,rectangle-conclusion", [], "both side lengths"],
    ["3.4-4", 31, "fnInput,fnMultiply", [], "the substitution value"],
    ["3.4-5", 17, "factor-independent-synthetic-value,factor-independent-product-0", [], "the synthetic value"],
    ["3.4-6", 17, "factor-independent-bottom-3,independent-remainder", [], "the last bottom entry"],
    ["3.4-5", 17, "independent-remainder,independent-factor-theorem", [], "the remainder"],
    ["3.5-6", 11, "independent-quadratic,independent-imaginary-magnitude", [], "the quadratic factor"],
    ["3.5-7", 11, "independent-imaginary-multiplicity,independent-nonreal-count", [], "the multiplicity of each nonreal root"],
    ["3.5-8", 21, "independent-cubic-product-0,independent-cubic-bottom-1", [], "the product in this column"],
    ["3.5-8", 21, "independent-function,plot", [], "the cubic function"],
    ["3.5-9", 21, "independent-quotient,independent-complex-real", [], "the quadratic quotient"],
    ["3.5-10", 7, "independent-y-intercept,independent-scale", [], "the y-intercept"],
    ["3.5-10", 7, "independent-first-factor,independent-expanded", [], "the linear factors"],
    ["8.1-2", 5, "independent-5-population", [348]],
    ["8.1-8", 5, "independent-5-population", [348]],
    ["8.1-9", 5, "independent-5-bias", []],
    ["8.1-10", 2, "independent-10-reason", []],
    ["8.1-11", 2, "independent-10-bias", []],
    ["8.2-4", 7, "independent-17-compare", [829]],
    ["8.2-4", 7, "independent-17-observed-aces,independent-17-experimental-probability", [], "the simulation counts"],
    ["8.2-4", 7, "independent-17-experimental-probability,independent-17-compare", [], "the two probabilities"],
    ["8.2-2", 7, "independent-17-compare", [829]],
    ["8.2-2", 7, "independent-17-meaning", []],
    ["8.2-3", 12, "independent-15-second-draw", [627]],
    ["8.2-3", 12, "independent-15-population,independent-15-second-draw", [], "the raffle counts"],
    ["8.2-3", 12, "independent-15-basketball,independent-15-first-draw", [], "the raffle counts"],
    ["8.2-3", 12, "independent-15-first-draw,independent-15-theoretical-probability", [], "the probability for each draw"],
    ["8.2-3", 12, "independent-15-prizes,independent-15-theoretical-probability", [], "the number of prizes"],
    ["8.2-3", 12, "independent-15-theoretical-probability,independent-15-compare", [627], "the two probabilities"],
    ["8.2-3", 12, "independent-15-all-basketball-count,independent-15-frequency", [], "the simulation counts"],
    ["8.2-3", 12, "independent-15-frequency,independent-15-compare", [], "the two probabilities"],
    ["8.2-3", 12, "independent-15-all-basketball-count,independent-15-second-draw", [627]],
    ["8.2-3", 12, "independent-15-compare", [829]],
    ["8.2-2", 7, "independent-17-trial-count,independent-17-experimental-probability", [], "the simulation counts"],
    ["8.2-2", 7, "independent-17-ace-probability,independent-17-compare", [], "the two probabilities"],
    ["8.2-2", 7, "independent-17-experimental-probability,independent-17-compare", [], "the two probabilities"],
    ["8.3-1", 6, "independent-2-mean", [311]],
    ["8.3-1", 6, "independent-2-meaning", [365]],
    ["8.3-2", 3, "independent-4-standard-deviation", [356]],
    ["8.3-3", 8, "independent-8-higher-mean,independent-8-greater-spread", [368,369]],
    ["8.3-2", 3, "independent-4-list,independent-4-mean,independent-4-standard-deviation", []],
    ["8.3-3", 8, "independent-8-class1-mean,independent-8-class1-list", []],
    ["8.3-3", 8, "independent-8-class2-list,independent-8-class1-mean", [311]],
    ["8.3-3", 8, "independent-8-class1-mean,independent-8-higher-mean", [311]],
    ["8.3-3", 8, "independent-8-greater-spread,independent-8-class2-standard-deviation", [356]],
    ["8.3-3", 8, "independent-8-class1-list", []],
    ["8.4-4", 8, "independent-fresh-normal-model", [378]],
    ["8.4-13", 8, "independent-fresh-normal-model", [378]],
    ["8.4-14", 8, "independent-fresh-reason", [378]],
    ["8.4-17", 5, "independent-14b-z", [999]],
    ["8.4-18", 5, "independent-14b-percent", []],
    ["8.5-5", 4, "independent-5-error", [1001]],
    ["8.5-6", 4, "independent-5-z,independent-5-error", [], "the critical z-value"],
    ["8.5-7", 8, "independent-8-qhat,independent-8-nqhat", [], "the complementary proportion"],
    ["8.5-7", 8, "independent-8-phat,independent-8-error", [], "the sample proportion"],
    ["8.5-8", 8, "independent-8-phat,independent-8-error,independent-8-upper", [], "the sample proportion"],
    ["8.5-8", 8, "independent-8-error,independent-8-lower", [], "the margin of error"],
    ["8.5-8", 8, "independent-8-nphat", [1002]],
    ["8.4-8", 5, "independent-14b-z", [999]],
    ["8.4-8", 5, "independent-14b-percent", []],
    ["8.5-2", 4, "independent-5-z", []],
    ["8.5-2", 4, "independent-5-z,independent-5-error,independent-5-lower,independent-5-upper", [], "the critical z-value"],
    ["8.5-2", 4, "independent-5-error,independent-5-upper", [1001], "the margin of error"],
    ["8.5-3", 8, "independent-8-phat,independent-8-nphat,independent-8-error,independent-8-lower", [], "the sample proportion"],
    ["8.5-3", 8, "independent-8-qhat,independent-8-nqhat,independent-8-error,independent-8-upper", [], "the complementary proportion"],
    ["8.5-3", 8, "independent-8-qhat,independent-8-nphat", [1002]],
    ["8.5-3", 8, "independent-8-phat,independent-8-nqhat", [1002]],
    ["8.5-3", 8, "independent-8-error,independent-8-lower", [], "the margin of error"],
    ["8.5-2", 4, "independent-5-error", [1001]],
    ["8.5-3", 8, "independent-8-nphat", [1002]],
    ["8.5-3", 8, "independent-8-lower", []],
    ["4.4-2", 10, "domain", [1011]],
    ["4.4-2", 10, "range", [1011]],
    ["4.4-2", 10, "plot", []],
    ["4.4-3", 12, "domain", [638]],
    ["4.4-3", 12, "independent-range", [638]],
    ["4.4-6", 25, "p-domain", [1011]],
    ["4.4-6", 25, "p-range", [1011]],
    ["4.4-6", 25, "q-domain", []],
    ["9.2-1", 7, "graphSine", [577]],
    ["9.2-2", 6, "graphCosecantFromRatio", [725]],
    ["9.2-2", 6, "graphAdjacentFromRatio", []],
    ["9.2-3", 8, "radius", []],
    ["9.2-4", 9, "undefined-reason", [725]],
    ["9.2-6", 4, "reference-angle", [1005]],
    ["9.2-6", 4, "coterminal-angle", [1003]],
    ["9.2-6", 4, "quadrant", []],
    ["9.3-1", 2, "cosine", [911]],
    ["9.3-2", 6, "tangent", [911]],
    ["9.3-2", 6, "cosecant", [725]],
    ["9.4-3", 4, "independent-14-amplitude", [1008]],
    ["9.4-6", 7, "independent-20-frequency", [1009]],
    ["9.4-6", 7, "independent-20-model", [916]],
    ["9.5-2", 8, "left-pole", [918]],
    ["9.5-3", 6, "middle-pole", [922]],
    ["9.5-4", 6, "midline", []],
    ["9.6-2", 7, "i2-period", [1008]],
    ["9.6-2", 7, "i2-shift", [647]],
    ["9.7-1", 2, "independent-2-radians", [975]],
    ["9.7-4", 2, "independent-32-bearing", []],
    ["9.2-8", 7, "graphSine", [577]],
    ["9.2-8", 7, "graphCotangentFromLengths", [725]],
    ["9.2-9", 8, "secant", [725]],
    ["9.2-10", 4, "coterminal-angle", [1003]],
    ["9.2-11", 4, "reference-angle", [1005]],
    ["9.3-6", 2, "sine", [911]],
    ["9.4-7", 4, "independent-15-amplitude", [1008]],
    ["9.4-10", 4, "independent-14-amplitude", [1008]],
    ["9.4-11", 4, "independent-14-period", [1008]],
    ["9.4-10", 4, "plot", []],
    ["9.4-11", 4, "independent-14-midline", []],
    ["9.4-8", 7, "independent-20-cycles", [1009]],
    ["9.4-9", 7, "independent-20-model", [916]],
    ["9.5-6", 8, "right-pole", [918]],
    ["9.5-7", 6, "period", [922]],
    ["9.6-6", 7, "i1-shift", [647]],
    ["9.6-7", 7, "i3-period", [1008]],
    ["9.6-8", 7, "i3-shift", [647]],
    ["9.6-9", 5, "i5-phase", []],
    ["9.6-10", 5, "i5-model", []],
    ["9.7-5", 1, "independent-14-value", []],
    ["9.7-6", 1, "independent-14-value", []],
    ["9.2-8", 7, "graphAdjacentFromLengths,graphTangentFromLengths", [], "the adjacent leg"],
    ["9.2-9", 8, "radius,secant", [], "the radius"],
    ["9.2-10", 4, "coterminal-angle,reference-angle", [1003], "the coterminal angle"],
    ["9.2-11", 4, "quadrant,trig-value", [], "the quadrant"],
    ["9.2-11", 4, "reference-angle,trig-value", [1005], "the reference angle"],
    ["9.3-2", 6, "cosine,tangent", [911], "the two coordinates"],
    ["9.4-8", 7, "independent-20-amplitude,independent-20-model", [], "the amplitude"],
    ["9.4-9", 7, "independent-20-frequency,independent-20-model", [1009], "the frequency"],
    ["9.5-6", 8, "x-intercept,right-pole", [], "the center of the branch"],
    ["9.5-7", 6, "period,plot", [922], "the period"],
    ["9.6-9", 5, "i5-phase,i5-model", [], "the phase shift"],
  ]) {
    const lines = taskRows(task, "2026-12-05T00:00:00.000Z", 1, max - missed.split(",").length, max);
    await evidence.fill(lines.map(line => line + "\t" + missed).join("\n"));
    await inspect.click();
    assert.match(await message.innerText(), /1 task · 1 attempt/);
    assert.deepEqual(await methods.evaluateAll(items => items.map(a => Number(a.hash.split("-")[1]))), expected, missed);
    if (input) {
      assert.ok((await list.innerText()).includes("Check " + input + " first"), missed);
      assert.equal(await list.locator("a[data-im3-step]").count(),missed.split(",").length);
    }
    assert.equal(await list.locator('option[value="M"]').count(), 0);
  }
  for (const task of ["7.3-5","7.3-6","7.3-7"]) {
    assert.equal(await page.evaluate(task=>im3ReviewInput(task,"independent-22-subtract",["independent-22-h","independent-22-substitution"],false) || "",task),"");
    assert.equal(await page.evaluate(task=>im3ReviewInput(task,"independent-22-substitution",["independent-22-k"],false) || "",task),"");
  }
  const fixtureAll = Object.keys(credit.assigned).flatMap((task) =>
    taskRows(task, "2026-01-01T00:00:00.000Z"),
  );
  assert.equal(fixtureAll.length, 554);
  // A nine-field row still needs the correct maximum, even when no part codes are available.
  const rejected = await page.evaluate((lines) => {
    const tasks = new Set();
    for (const line of lines) {
      const cells = line.split("\t");
      const task = cells[1] + "-" + cells[2];
      if (tasks.has(task)) continue;
      const wrongMax = Number(cells[5]) === 1 ? 2 : 1;
      cells[4] = cells[5] = String(wrongMax);
      try {
        readIm3Evidence(cells.join("\t"));
      } catch (error) {
        if (!error.message.includes("Check evidence row 1")) throw error;
        tasks.add(task);
        continue;
      }
      throw Error("Accepted a false full score for IM3 " + task);
    }
    return tasks.size;
  }, fixtureAll);
  assert.equal(rejected, 388);
  await pull("Earlier cutoff (UTC)").fill("2026-12-01");
  await pull("Current cutoff (UTC)").fill("2026-12-15");
  await evidence.fill(taskRows("2.1-3", "2026-12-05T00:00:00.000Z").join("\n"));
  await inspect.click();
  assert.match(await standard("A-SSE.A.1a").innerText(), /Correct.*Component/);
  assert.equal(await decide("A-SSE.A.1a", "Current").locator('option[value="M"]').count(), 0);
  assert.equal(await decide("A-SSE.A.1a", "Current").inputValue(), "U");
  const exercise = (key) => taskRows(key, "2026-12-05T00:00:00.000Z");
  await evidence.fill([...exercise("8.4-2"), ...exercise("5.1-4"), ...exercise("5.1-2")].join("\n"));
  await inspect.click();
  const mastery = (code) => decide(code, "Current").locator('option[value="M"]').count();
  for (const code of ["S-MD.A.2", "F-LE.A.2", "F-IF.C.7e"]) {
    assert.match(await standard(code).innerText(), /Direct skill link.*limited lesson evidence/i);
    assert.equal(await mastery(code), 0);
    assert.equal(await decide(code, "Current").inputValue(), "U");
  }
  await evidence.fill([
    ...taskRows("9.6-1", "2026-11-30T00:00:00.000Z"),
    ...exercise("9.6-5"), ...exercise("4.5-1"), ...exercise("1.5-10"), ...exercise("8.4-2"),
  ].join("\n"));
  await inspect.click();
  for (const code of ["F-BF.B.3", "N-RN.A.2", "S-MD.A.2"]) {
    assert.match(await standard(code).innerText(), /Direct skill link · Limited lesson evidence · IM3 component only/);
    assert.equal(await full(code, "Current").count(), 0);
  }
  assert.equal(await full("F-BF.B.3", "Earlier").count(), 1);
  assert.doesNotMatch(await standard("A-SSE.B.3b").innerText(), /IM3 component only/);
  assert.equal(await full("A-SSE.B.3b", "Current").count(), 0);
  // A later change in lesson placement alone cannot promote component evidence.
  const placement = await page.evaluate(() => {
    const row = db.skills[849];
    const old = row["All lessons and evidence status"];
    row["All lessons and evidence status"] = old.replace("IM3.9.6 related_reverse_operation", "IM3.9.6 direct");
    return old;
  });
  await evidence.fill(exercise("9.6-5").join("\n"));
  await inspect.click();
  assert.equal(await full("F-BF.B.3", "Current").count(), 0);
  assert.match(await standard("F-BF.B.3").innerText(), /IM3 component only/);
  await page.evaluate(old => { db.skills[849]["All lessons and evidence status"] = old; }, placement);
  await evidence.fill([...exercise("5.3-3"), ...exercise("5.3-2")].join("\n"));
  await inspect.click();
  for (const code of ["F-LE.A.2", "F-IF.C.7e"]) {
    assert.equal(await mastery(code), 0);
    await full(code, "Current").check();
    assert.equal(await mastery(code), 1);
    assert.equal(await decide(code, "Current").inputValue(), "U");
  }
  await evidence.fill(fixtureAll.join("\n"));
  await inspect.click();
  assert.match(await message.innerText(), /388 tasks · 388 attempts · 554 standard links/);
  const labels = await list.locator("[data-im3-code] li").allTextContents();
  assert.ok(labels.every(text => /Skill \d+ · (draft|reviewed|approved) · /.test(text)));
  assert.equal(labels.filter(text => text.endsWith("Direct skill and lesson")).length, 120);
  assert.equal(labels.filter(text => text.endsWith("IM3 component only")).length, 52);
  assert.equal(await list.locator("[data-im3-code]").count(), 66);
  const earlierLinks = await list.locator("[data-earlier-standard]").evaluateAll(nodes =>
    nodes.map(link => [link.closest("[data-im3-code]").dataset.im3Code,link.hash]));
  assert.equal(earlierLinks.length, 41);
  const im3Core = Object.keys(JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/standard-checks.json",import.meta.url),"utf8")));
  const outside = earlierLinks.filter(([code]) => !im3Core.includes(code));
  assert.equal(outside.length, 22);
  assert.equal(new Set(outside.map(([code]) => code)).size, 21);
  assert.equal(new Set(earlierLinks.map(([code]) => code)).size, 34);
  for (const [code, href] of earlierLinks) assert.ok(href.endsWith("-" + code));
  assert.deepEqual(earlierLinks.filter(([code]) => code === "F-IF.C.7a").map(r => r[1]),
    ["#standard-IM1-F-IF.C.7a", "#standard-IM2-F-IF.C.7a"]);
  const prior = standard("S-ID.A.2").locator("[data-earlier-standard]");
  const [priorPage] = await Promise.all([page.context().waitForEvent("page"),prior.press("Enter")]);
  await priorPage.waitForLoadState();
  assert.ok(await priorPage.locator('[data-entry-standard="S-ID.A.2"] [data-core-check]').isVisible());
  assert.match(await priorPage.locator("[data-core-check]").innerText(), /IM1 teacher dashboard/);
  assert.equal(await priorPage.evaluate(() => window.opener),null);
  assert.doesNotMatch(await priorPage.innerText("body"), /case_1|2026-12-05T|Attempt 1/);
  await priorPage.close();
  const checkedCodes = await list
    .getByRole("checkbox")
    .evaluateAll((nodes) => nodes.map((el) => el.closest("article").dataset.im3Code).sort());
  const coreChecks = [
    "A-APR.B.2",
    "A-APR.B.3",
    "A-APR.C.4",
    "A-APR.D.6",
    "A-CED.A.1",
    "A-REI.A.2",
    "A-REI.D.11",
    "A-SSE.A.2",
    "F-BF.B.3",
    "F-IF.C.7c",
    "F-IF.C.7e",
    "F-LE.A.4",
    "S-IC.A.2",
    "S-IC.B.6",
    "S-ID.A.4",
  ];
  const outsideCore = [
    "A-SSE.B.3a", "N-CN.C.7", "A-REI.C.7", "A-APR.C.5", "F-BF.A.1c", "F-BF.B.4b",
    "N-RN.A.2", "F-LE.A.2", "F-BF.B.5", "F-IF.C.7d", "S-ID.A.2", "F-TF.A.3", "F-TF.B.7",
  ];
  assert.deepEqual(checkedCodes, [...coreChecks, ...outsideCore].sort());
  assert.equal(await standard("A-REI.B.4b").getByRole("checkbox").count(), 0);
  assert.equal(await list.locator('option[value="M"]').count(), 0);
  for (const c of checkedCodes) {
    assert.equal(await decide(c, "Earlier").locator('option[value="M"]').count(), 0, c);
    assert.equal(await full(c, "Earlier").isChecked(), false, c);
    assert.equal((await standard(c).innerText()).includes("Common Core checks"), coreChecks.includes(c), c);
  }
  assert.match(await standard("S-IC.B.6").innerText(), /report/);
  assert.match(await standard("A-CED.A.1").innerText(), /inequalit/);
  await evidence.fill(
    [
      ...taskRows("8.5-3", "2026-11-21T00:00:00.000Z"),
      ...taskRows("8.5-3", "2026-12-05T00:00:00.000Z", 2),
    ].join("\n"),
  );
  await inspect.click();
  assert.match(await message.innerText(), /1 task · 2 attempts/);
  assert.equal(await full("S-IC.B.6", "Earlier").isChecked(), false);
  assert.equal(await full("S-IC.B.6", "Current").count(), 0);
  assert.match(await standard("S-IC.B.6").innerText(), /Attempt 2 · Correct · Correction/);
  await decide("S-IC.B.6", "Earlier").selectOption("D");
  await full("S-IC.B.6", "Earlier").check();
  assert.equal(await mastery("S-IC.B.6"), 0);
  await full("S-IC.B.6", "Earlier").uncheck();
  assert.equal(await decide("S-IC.B.6", "Earlier").inputValue(), "D");
  await full("S-IC.B.6", "Earlier").check();
  await decide("S-IC.B.6", "Earlier").selectOption("M");
  assert.equal(await mastery("S-IC.B.6"), 0);
  assert.match(await page.innerText("#im3-answers"), /Choose D for developing only when independent work shows a gap.*Keep U if you have only corrections or work with help/s);
  assert.deepEqual(await decide("S-IC.B.6", "Current").locator("option").evaluateAll(
    options => options.map(option => option.value)), ["U"]);
  assert.match(await standard("S-IC.B.6").innerText(), /Current.*only corrections.*independent/s);
  await use.click();
  assert.match(await page.innerText("#standard-summary"), /S-IC\.B\.6\s+M → U/);
  await pull("Temporary student key (optional)").fill("case_1");
  await page.click("#im3-prepare");
  const scoreRows = await exportBox.inputValue();
  assert.match(scoreRows, /2026-12-01\tS-IC\.B\.6\tM/);
  assert.match(scoreRows, /2026-12-15\tS-IC\.B\.6\tU/);
  const comparison = await comparisonPage(t);
  await comparison.click("#match");
  await comparison.selectOption("#score-kind", "overall");
  await comparison.selectOption("#pick", "IM3 · Overall");
  await comparison.fill("#scope", "S-IC.B.6");
  await comparison.fill("#scores", "case_1,2026-12-16,IM3,1.1,Winter,Overall,210");
  await comparison.fill("#work", scoreRows);
  await comparison.click("#calc");
  assert.match(await comparison.innerText("#matches"), /Excluded.*unknown decision/);
  assert.equal(await comparison.textContent("#cohort"), "");
  await comparison.close();
  // A first attempt on a component can reveal a gap but cannot establish mastery.
  await evidence.fill((await evidence.inputValue()) + "\n" +
    taskRows("8.4-3", "2026-12-06T00:00:00.000Z", 1, 0).join("\n"));
  await inspect.click();
  assert.equal(await mastery("S-IC.B.6"), 0);
  await full("S-IC.B.6", "Earlier").check();
  await decide("S-IC.B.6", "Earlier").selectOption("M");
  await decide("S-IC.B.6", "Current").selectOption("D");
  await use.click();
  assert.match(await page.innerText("#standard-summary"), /S-IC\.B\.6\s+M → D/);
  await inspect.click();
  assert.equal(await mastery("S-IC.B.6"), 0);
  assert.equal(await decide("S-IC.B.6", "Current").inputValue(), "U");
  const repeats = Object.keys(credit.assigned).flatMap((task) =>
    taskRows(task, "2026-12-05T00:00:00.000Z", 2));
  await evidence.fill([...fixtureAll, ...repeats].join("\n"));
  await inspect.click();
  assert.match(await message.innerText(), /388 tasks · 776 attempts/);
  const periods = await list.locator("[data-im3-code] select").evaluateAll(selects =>
    selects.map(select => [...select.options].map(option => option.value).join("")));
  assert.equal(periods.length,126);
  assert.ok(periods.every((values,i) => values === (i%2 ? "U" : "UD")));
  await evidence.fill(fixtureAll.join("\n"));
  await inspect.click();
  assert.equal(await sheets.count(), 0);
  assert.equal(await shared.count(), 0);
  const partial = Object.keys(credit.assigned).flatMap((task) =>
    taskRows(task, "2026-12-05T00:00:00.000Z", 1, bank[task][0] - 1),
  );
  await evidence.fill(partial.join("\n"));
  await inspect.click();
  assert.deepEqual(await methods.evaluateAll(items => Object.fromEntries(items.map(a => [a.dataset.method, Number(a.hash.split("-")[1])]))),
    {"5.3-2":741,"5.3-3":983,"5.4-2":984,"5.4-6":985,"5.4-8":986,"5.4-9":987,
      "5.4-12":984,"5.4-13":984,"5.4-20":985,"5.4-21":985,"5.5-2":988});
  assert.equal(await sheets.count(), 160);
  for (const [task, row] of [["2.4-2", 767], ["2.4-3", 767], ["2.4-6", 767], ["8.3-1", 831], ["8.3-2", 831], ["8.3-3", 831]]) {
    assert.equal(await sheets.filter({ hasText: "IM3 " + task + " " }).getAttribute("href"), "#prerequisites-" + row);
  }
  for (const [task, row] of [["3.2-7", 772], ["3.2-8", 771], ["3.2-9", 772], ["3.2-10", 772], ["3.4-4", 774],
    ["6.1-9",904], ["6.1-10",904], ["6.1-11",801], ["6.3-9",805],
    ["7.1-6",811], ["7.1-7",811], ["7.2-6",813], ["7.2-7",813], ["7.4-7",879], ["7.4-8",879],
    ["9.4-10",844], ["9.4-11",844]]) {
    assert.equal(await sheets.filter({ hasText: "IM3 " + task + " " }).getAttribute("href"), "#prerequisites-" + row);
  }
  const entries = page.locator('#im3-answers a[href^="#entry-"]:not([data-method])');
  for (const [task, row] of [["3.1-3", 770], ["3.3-3", 773], ["3.3-4", 773], ["3.4-5", 775], ["3.4-6", 775],
    ["3.5-6", 777], ["3.5-7", 777], ["3.5-8", 778], ["3.5-9", 778],
    ["6.3-7",804], ["6.3-8",804], ["6.4-8",806], ["6.4-9",806], ["6.4-10",807],
    ["6.5-4",808], ["6.5-5",808], ["6.5-6",809],
    ["7.3-6",815], ["7.3-7",815], ["7.4-6",816], ["7.4-9",817], ["7.4-10",817], ["7.4-11",817], ["7.6-8",823]]) {
    assert.equal(await entries.filter({ hasText: "IM3 " + task + " " }).getAttribute("href"), "#entry-" + row);
  }
  const rows = await page.evaluate(() => db.skills);
  const assigned = Object.entries(credit.assigned).flatMap(([task, skill]) => {
    const row = rows.find((r) => r["Skill ID"] === skill);
    const courses = new Set(row["All lessons and evidence status"].split(" | ").map((v) => v.split(".")[0]));
    return courses.size > 1 ? [[task, "#shared-" + row["Review row"]]] : [];
  });
  assert.ok(assigned.length > 0);
  assert.deepEqual(
    (await shared.evaluateAll((items) => items.map((a) => [a.closest("li").innerText.match(/IM3 (\d+\.\d+-\d+)/)[1], a.hash]))).sort(),
    assigned.sort(),
  );
  const checks = await sheets.evaluateAll((links) =>
    links.map((a) => [a.textContent, a.getAttribute("href")]),
  );
  assert.equal(new Set(checks.map(([, target]) => target)).size, 51);
  assert.equal(new Set(checks.map(([label]) => label.match(/IM3 (\d+\.\d+-\d+)/)[1])).size, 160);
  assert.equal(await sheets.filter({ hasText: "IM3 6.1-5 " }).getAttribute("href"), "#prerequisites-801");
  const skills = await page.evaluate(() => db.skills.map((row) => row["Skill ID"]));
  for (const [label, target] of checks) {
    const task = label.match(/IM3 (\d+\.\d+-\d+)/)[1];
    assert.equal(skills[Number(target.slice("#prerequisites-".length)) - 1], credit.assigned[task]);
  }
  assert.equal(await list.locator('select:enabled:not(:has(option[value="U"]:checked))').count(), 0);
  assert.equal(await list.locator('select:disabled:not(:has(option[value="-"]:checked))').count(), 0);
  {
    // The default rule needs three distinct scores. Never infer a teacher decision from the count.
    const assigned = Object.entries(credit.assigned);
    const skills = new Set(Object.values(credit.assigned));
    assert.equal(skills.size, 126);
    for (const skill of skills) {
      const tasks = assigned.filter(([, id]) => id === skill);
      assert.ok(tasks.length >= 3, skill);
    }
    const fullFirst = assigned.flatMap(([task]) => taskRows(task, "2026-12-12T00:00:00.000Z"));
    await evidence.fill(fullFirst.join("\n"));
    await inspect.click();
    assert.doesNotMatch(await list.innerText(), /only one or two fixed examples/);
    assert.equal(await list.locator("[data-im3-confirm]").count(), 0);
    assert.equal(await list.locator('select:enabled:not(:has(option[value="U"]:checked))').count(), 0);
    const two = ["7.1-3","7.1-6"].flatMap(task => taskRows(task, "2026-12-06T00:00:00.000Z"));
    await evidence.fill(two.join("\n"));
    await inspect.click();
    assert.doesNotMatch(await list.innerText(), /only one or two fixed examples/);
    assert.equal(await list.locator('select:enabled:not(:has(option[value="U"]:checked))').count(), 0);
    await evidence.fill(partial.join("\n"));
    await inspect.click();
  }
  const rechecks = list.locator("[data-im3-confirm]");
  {
    assert.equal(await rechecks.count(), 0);
    const repeats = Object.keys(credit.assigned).flatMap(task =>
      taskRows(task, "2026-12-12T00:00:00.000Z", 2),
    );
    await evidence.fill(repeats.join("\n"));
    await inspect.click();
    const entries = await rechecks.evaluateAll(nodes => nodes.map(node => ({
      task: node.dataset.im3Confirm,
      hash: node.querySelector("a")?.hash,
    })));
    assert.equal(entries.length, 388);
    const ids = new Set();
    for (const {task, hash} of entries) {
      assert.match(hash, /^#im3-confirm-\d+$/, task);
      const id = hash.split("-").at(-1);
      assert.equal(skills[Number(id) - 1], credit.assigned[task], task);
      ids.add(id);
    }
    assert.equal(ids.size, 126);
    const tasks = await page.evaluate(rows => rows.map(id => {
      const [prompt, key] = im3Confirmation(id);
      const [text, graphic] = prompt.split(" @");
      return { text, key, graphic: graphic && picture(graphic) };
    }), [...ids]);
    assert.equal(new Set(tasks.map(t => t.text)).size, ids.size);
    assert.ok(tasks.every(t => t.text.trim() && t.key.trim() && (t.graphic ?? true)));
    assert.equal(await sheets.count(), 0);
    assert.equal(await list.getByRole("checkbox").count(), 0);
  }
  const corrected = taskRows("6.1-5", "2026-12-12T00:00:00.000Z", 2);
  await evidence.fill([...partial, ...corrected].join("\n"));
  await inspect.click();
  assert.equal(await sheets.count(), checks.length - 1);
  assert.equal(await sheets.filter({ hasText: "IM3 6.1-5 " }).count(), 0);
  assert.equal(await sheets.filter({ hasText: "IM3 6.1-7 " }).count(), 1);
  assert.equal(await list.locator('select:enabled:not(:has(option[value="U"]:checked))').count(), 0);
  const recovered = taskRows("1.5-8", "2026-12-12T00:00:00.000Z", 3);
  await evidence.fill([...recovered, ...current, ...earlier].join("\n"));
  await inspect.click();
  assert.equal(await sheets.count(), 0);
  assert.equal(await rechecks.count(), 1);
  const confirm = rechecks.locator("a");
  assert.equal(await confirm.getAttribute("href"), "#im3-confirm-755");
  assert.equal(await confirm.getAttribute("rel"), "noopener noreferrer");
  const [question] = await Promise.all([page.context().waitForEvent("page"), confirm.click()]);
  await question.waitForLoadState();
  assert.match(await question.locator("#sheet h2").innerText(), /IM3 · 755/);
  assert.equal(await question.locator(".key:visible, [data-check]").count(), 0);
  assert.doesNotMatch(await question.innerText("body"), /case_1|2026-12-12T|Attempt 3/);
  await question.locator("#showKey").click();
  assert.equal(await question.locator(".key:visible").count(), 1);
  await question.emulateMedia({ media: "print" });
  assert.equal(await question.locator(".key:visible, .tools:visible").count(), 0);
  assert.equal(await question.locator("#sheet article p:visible").count(), 1);
  await question.close();
  await evidence.fill([...recovered, ...taskRows("1.5-8", "2026-12-16T00:00:00.000Z", 5)].join("\n"));
  await inspect.click();
  assert.equal(await rechecks.count(), 0);
  await evidence.fill(taskRows("1.5-8", "2026-12-01T12:00:00.000Z", 1, 1).join("\n"));
  await inspect.click();
  assert.equal(await sheets.count(), 0);
  await pull("Temporary student key (optional)").fill("case_1");
  await evidence.fill(earlier.join("\n"));
  await inspect.click();
  assert.ok((await list.locator("select").count()) > 0);
  assert.equal(await pull("Temporary student key (optional)").inputValue(), "");
  assert.equal(await exportBox.inputValue(), "");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  await page.getByRole("button", { name: "Score comparison", exact: true }).click();
  await page.locator("#match").click();
  await page.locator("#pick").selectOption("IM3 · Functions");
  await page.locator("#scope").fill("F-BF.B.3");
  await page.locator("#scores").fill("case_1,2026-12-16,IM3,1.1,Fall,Functions,210");
  await page.locator("#work").fill(decisionRows);
  await page.locator("#calc").click();
  assert.match(
    await page.locator("output").innerText(),
    /0 excluded tests · .*1 pair\. Use at least three matched pairs/,
  );
});

test("open the exact IM3 step and return to a different problem for the assigned skill", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  page.setDefaultTimeout(4500);
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click();
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  const credit = JSON.parse(
    readFileSync(
      new URL(
        "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const tasks = Object.keys(credit.assigned);
  const bank = JSON.parse(await page.locator("#im3-checks").textContent());
  const row = (task, part, attempt = 1, when = 6) => {
    const { code, scope, plus } = credit.standards[credit.assigned[task]][0];
    const max = bank[task][0];
    return [
      "2026-12-" + String(when).padStart(2, "0") + "T12:30:00.000Z",
      ...task.split("-"),
      attempt,
      part === "full" ? max : max - (part?.split(",").length ?? 1),
      max,
      code,
      scope,
      Number(Boolean(plus)),
      ...(part && part !== "full" ? [part] : []),
    ].join("\t");
  };
  const review = async (lines) => {
    await page.fill("#im3-evidence", lines.join("\n"));
    await page.getByRole("button", { name: "Review pasted evidence", exact: true }).click();
  };
  const list = page.locator("#im3-review-list");
  const steps = list.locator("a[data-im3-step]");
  const ids = await page.evaluate(() => db.skills.map((s) => s["Skill ID"]));
  for (const task of ["1.1-1", "1.1-7", "1.1-8", "2.1-2", "2.1-9", "2.1-10"]) {
    const first = row(task, "axis,inputs,table,plot");
    await review([first]);
    assert.match(await list.innerText(), /Check the axis first.*table and graph/s);
    assert.equal(await steps.count(), 4, "Keep optional checks for every marked part");
    await review([row(task, "inputs,table,plot")]);
    assert.match(await list.innerText(), /Check the table inputs first.*table and graph/s);
    await review([row(task, "table,plot")]);
    assert.doesNotMatch(await list.innerText(), /can affect the marks for the table and graph/);
    await review([first,row(task,"full",2,8)]);
    assert.doesNotMatch(await list.innerText(), /can affect the marks for the table and graph/);
    assert.equal(await steps.count(),0);
    assert.equal(await list.locator("[data-im3-confirm]").count(),1);
  }
  for (const withParts of [false, true]) {
    await review(
      tasks.map((task) => row(task, withParts ? Object.keys(bank[task][1])[0] : undefined)),
    );
    assert.match(await page.innerText("#im3-message"), /388 tasks · 388 attempts/);
    const links = await list
      .locator("section.panel > ul > li")
      .evaluateAll((items) =>
        items.map((item) => [
          item.textContent.match(/^IM3 ([\d.]+-\d+)/)[1],
          [...item.querySelectorAll("a:not([data-method])")].map((a) => a.hash),
        ]),
      );
    assert.equal(links.length, 388);
    assert.deepEqual(links.map(([task]) => task).sort(), [...tasks].sort());
    for (const [task, hashes] of links) {
      const id = ids.indexOf(credit.assigned[task]) + 1;
      assert.ok(
        hashes.some((h) =>
          ["#entry-", "#prerequisites-", "#shared-"].some((prefix) => h === prefix + id),
        ),
        task,
      );
    }
    assert.equal(await steps.count(), withParts ? 388 : 0);
    assert.equal(await list.locator("option[value=M]").count(), 0);
  }
  for (const task of ["4.1-1", "4.1-7", "4.1-8"]) {
    for (const part of [undefined, "independent-sum", "independent-negated-g", "independent-difference"]) {
      await review([row(task, part)]);
      const subtraction = part === "independent-negated-g" || part === "independent-difference";
      assert.equal(await list.locator('a[href="#prerequisites-688"]').count(), Number(subtraction));
      assert.equal(await list.locator('a[href="#shared-688"]').count(), 1);
      if (part) assert.equal(await steps.getAttribute("href"), "#im3-step-" + task + "." + part);
    }
  }
  // Two-digit example numbers must reach the matching worksheet without the student's answers.
  await review([row("1.5-15", "constant")]);
  assert.equal(await steps.getAttribute("href"), "#im3-step-1.5-15.constant");
  const [extension] = await Promise.all([page.waitForEvent("popup"), steps.click()]);
  await extension.waitForLoadState();
  assert.equal(await extension.innerText("#sheet article > p"), bank["1.5-15"][1].constant[1]);
  assert.equal(await extension.locator(".key:visible").count(), 0);
  assert.doesNotMatch(await extension.innerText("body"), /Attempt 1|12:30|2026-12-06/);
  await extension.click("#showKey");
  assert.equal(await extension.innerText("#sheet .key p"), bank["1.5-15"][1].constant[3]);
  await extension.getByRole("button", { name: "Return to the target after help", exact: true }).click();
  assert.equal(await extension.inputValue("#target"), "755");
  await extension.close();
  const line = row("1.5-8", "constant,imaginary");
  await review([line]);
  assert.deepEqual(await steps.evaluateAll((items) => items.map((a) => a.hash)), [
    "#im3-step-1.5-8.constant",
    "#im3-step-1.5-8.imaginary",
  ]);
  assert.equal(await steps.first().getAttribute("rel"), "noopener noreferrer");
  const [sheet] = await Promise.all([page.waitForEvent("popup"), steps.first().click()]);
  await sheet.waitForLoadState();
  assert.equal(await sheet.innerText("#sheet article > p"), bank["1.5-8"][1].constant[1]);
  assert.deepEqual(await sheet.locator("#sheet li").allTextContents(), ["Value of c"]);
  assert.equal(await sheet.locator(".key:visible").count(), 0);
  assert.doesNotMatch(await sheet.innerText("body"), /Attempt 1|12:30|Give i²|2026-12-06/);
  await sheet.click("#showKey");
  assert.match(await sheet.innerText("#sheet .key"), /Value of c → 25/);
  await sheet.emulateMedia({ media: "print" });
  assert.equal(await sheet.locator(".tools:visible,.key:visible").count(), 0);
  assert.equal(await sheet.locator("#sheet article:visible").count(), 1);
  await sheet.emulateMedia({ media: "screen" });
  await sheet.getByRole("button", { name: "Return to the target after help", exact: true }).click();
  assert.equal(await sheet.inputValue("#target"), "755");
  assert.equal(await sheet.inputValue("#component"), "return");
  assert.equal(await sheet.locator(".key:visible,[data-check]").count(), 0);
  const second = await sheet.innerText("#return > p");
  assert.notEqual(second, bank["1.5-8"][1].constant[1]);
  await sheet.selectOption("#component", "confirm");
  assert.notEqual(await sheet.innerText("#return > p"), second);
  await sheet.close();
  for (const last of [row("1.5-8", "full", 2, 7), row("1.5-8", "full", 3, 17)]) {
    await review([line, last]);
    assert.equal(await steps.count(), 0);
    assert.equal(await list.locator('a[href="#prerequisites-755"]').count(), 0);
  }
  for (const invalid of [
    "1.5-8.constructor",
    "1.5-8.__proto__",
    "1.5-8.random",
    "1.5-8.constant.more",
    "1.1-3.axis",
    "1.5-8.constant?score=3",
  ]) {
    await page.goto(url + "?test=step#im3-step-" + invalid);
    await page.reload();
    assert.equal(await page.locator("#sheet").count(), 0, invalid);
  }
});

test("carry IM3 scored checks to their source lessons without changing standards or copying student work", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 810 } });
  page.setDefaultTimeout(3500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click();
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  const submit = async (...rows) => {
    await page.fill("#im3-evidence", rows.join("\n"));
    await page.getByRole("button", { name: "Review pasted evidence", exact: true }).click();
  };
  const credit = JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
    import.meta.url), "utf8"));
  const row = (task, attempt, score, max, steps, index = 0, day = 5) => {
    const { code, scope, plus } = credit.standards[credit.assigned[task]][index];
    return ["2026-12-" + String(day).padStart(2, "0") + "T00:00:00.000Z", ...task.split("-"),
      attempt, score, max, code, scope, Number(Boolean(plus)), ...(steps === undefined ? [] : [steps])].join("\t");
  };
  // Replay a single error for every exported check. The app test verifies the content against the grader.
  const bank = JSON.parse(await page.locator("#im3-checks").textContent());
  for (const [task, number] of [["8.5-2", 5], ["8.5-3", 8], ["8.5-5", 5],
    ["8.5-6", 5], ["8.5-7", 8], ["8.5-8", 8]]) {
    for (const endpoint of ["lower", "upper"]) {
      const key = bank[task][1]["independent-" + number + "-" + endpoint][3];
      assert.ok(key.endsWith("Use the full estimate and margin in the original problem. Round only the final endpoint."),
        task + " " + endpoint);
    }
  }
  const cases = Object.entries(bank).flatMap(([task, [max, questions]]) =>
    Object.keys(questions).map((id, i) => row(task, i + 1, max - 1, max, id)),
  );
  assert.equal(cases.length, 2911);
  const coverage = await page.evaluate((lines) => {
    const { attempts } = readIm3Evidence(lines);
    const sources = new Set();
    const earlier = new Set();
    const priorCourse = new Set();
    const item = document.createElement("ol");
    for (const { task, checks } of attempts) {
      const question = im3Checks[task][1][checks];
      const [source, prompt, fields, key] = question;
      item.innerHTML = im3Probe(question);
      const link = item.querySelector("a");
      if (source.includes(" Lesson ")) {
        const lesson = source.replace(" Lesson ", ".");
        if (link?.hash !== "#lessons-" + lesson) throw Error("No source lesson for " + task);
        const [course, unit, number] = lesson.split(".");
        if (course === "IM3") {
          const [targetUnit, targetLesson] = task.split("-")[0].split(".").map(Number);
          if (!(+unit < targetUnit || (+unit === targetUnit && +number < targetLesson))) {
            throw Error(lesson + " must precede " + task);
          }
        } else if (course === "IM1" || course === "IM2") priorCourse.add(task);
        else throw Error("Unexpected source course for " + task);
        earlier.add(task);
        sources.add(lesson);
      } else if (link) throw Error("Unexpected lesson for " + task);
      if (item.querySelector("p").textContent !== prompt ||
          item.querySelector("details p").textContent !== key ||
          item.querySelector("details").open ||
          [...item.querySelectorAll("ul li")].some((li, i) => li.textContent !== fields[i]) ||
          item.querySelectorAll("ul li").length !== fields.length) throw Error("Wrong question for " + task);
    }
    return [attempts.length, sources.size, earlier.size, priorCourse.size];
  }, cases.join("\n"));
  assert.equal(bank["4.2-5"][1].fnComposition[0], "IM3 Lesson 4.1");
  assert.deepEqual(coverage, [2911, 113, 384, 366]);
  const part = (ids) => row("1.5-8", 1, 5, 7, ids);
  const old = part();
  const latest = part("constant,imaginary");
  const second = row("1.5-8", 1, 5, 7, "constant,imaginary", 1);
  const sample = row("8.1-2", 1, 4, 5, "independent-5-bias");
  const message = page.locator("#im3-message");
  const probes = page.locator("[data-im3-probe]");
  await submit(latest, latest, second, sample);
  assert.match(await message.innerText(), /2 tasks · 2 attempts · 3 standard links/);
  assert.equal(await probes.count(), 3);
  assert.match(await probes.nth(0).innerText(), /IM2 Lesson 12.5.*Find c.*Value of c/s);
  assert.match(await probes.nth(1).innerText(), /IM3 Lesson 1.3.*Give i²/s);
  assert.match(await probes.nth(2).innerText(), /IM1 Lesson 9.3.*interest in chess.*Chess club members only/s);
  assert.equal(await probes.locator("details[open]").count(), 0);
  await probes.first().locator("summary").click();
  assert.match(await probes.first().innerText(), /Value of c → 25/);
  const source = probes.last().locator('a[href^="#lessons-"]');
  assert.equal(await source.getAttribute("href"), "#lessons-IM1.9.3");
  const [copy] = await Promise.all([page.context().waitForEvent("page"), source.click()]);
  await copy.waitForLoadState();
  assert.match(await copy.innerText("#list details[open] summary"), /^IM1\.9\.3 /);
  assert.equal(await copy.locator("#list summary").count(), 1);
  assert.doesNotMatch(await copy.innerText("body"), /2026-12-05T/);
  await copy.close();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await page.locator('#im3-review-list select:enabled:not(:has(option[value="U"]:checked))').count(), 0);
  const later = row("1.5-8", 3, 7, 7, undefined, 0, 16);
  await submit(later, latest, sample);
  assert.match(await message.innerText(), /missing attempt.*1\.5-8/i);
  assert.equal(await probes.count(), 1);
  assert.match(await probes.innerText(), /9\.3/);
  assert.match(await page.innerText("#im3-review-list"), /1\.5-8 · Attempt 1 · Partly correct/);
  await submit(later, latest, row("1.5-8", 2, 7, 7, undefined, 0, 10));
  assert.equal(await probes.count(), 0);
  assert.doesNotMatch(await message.innerText(), /missing attempt/i);
  await submit(row("1.5-8", 2, 6, 7, "imaginary", 0, 10), row("1.5-8", 3, 7, 7, undefined, 0, 9));
  assert.match(await message.innerText(), /conflicting attempt dates/i);
  assert.equal(await page.innerText("#im3-review-list"), "");
  await submit(row("1.5-8", 2, 7, 7), latest);
  assert.equal(await probes.count(), 0);
  await submit(old, latest);
  assert.equal(await probes.count(), 2);
  await submit(latest, old);
  assert.equal(await probes.count(), 2);
  await submit(old);
  assert.equal(await probes.count(), 0);
  await submit(latest, row("1.5-8", 2, 6, 7, "branches", 0, 9),
    row("1.5-8", 3, 7, 7, undefined, 0, 16), row("8.1-2", 1, 4, 5, "independent-5-bias", 0, 1));
  assert.equal(await probes.count(), 1);
  assert.match(await probes.innerText(), /Solve u² = −16/);
  await submit(latest, row("1.5-8", 2, 7, 7, undefined, 0, 10));
  assert.equal(await probes.count(), 0);
  for (const invalid of [
    part(""), part("constant,constant"), part("constant,branches,imaginary"), part("constructor"),
    part("independent-5-bias"), part("constant\tbranches"), part("constant,<b>"),
    // A teacher reviews the survey rewrite and options. Only the two choices earn points.
    row("8.1-10", 1, 1, 2, "independent-10-rewrite"),
    row("8.1-11", 1, 1, 2, "independent-10-options"),
    row("8.1-11", 1, 4, 4),
    row("1.5-8", 1, 7, 7, "constant"), row("1.5-8", 1, 2, 3, "constant"),
  ]) {
    await submit(sample, invalid);
    assert.match(await message.innerText(), /Check evidence row 2/);
    assert.equal(await page.locator("#im3-review-list").innerText(), "");
  }
  await submit(latest, part("branches"));
  assert.match(await message.innerText(), /Conflicting attempt/);
  assert.equal(await probes.count(), 0);
});

test("reject invalid IM3 fields and conflicting attempts before showing decisions", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click({ timeout: 2500 });
  const pull = (label) => page.getByLabel(label, { exact: true });
  const evidence = pull("IM3 evidence rows");
  const inspect = page.getByRole("button", { name: "Review pasted evidence", exact: true });
  await pull("Earlier cutoff (UTC)").fill("2026-12-01");
  await pull("Current cutoff (UTC)").fill("2026-12-15");
  const valid = "2026-12-01T23:59:59.999Z\t1.5\t8\t1\t7\t7\tN-CN.C.7\tdirect\t0";
  const replace = (column, replacement) =>
    valid
      .split("\t")
      .map((cell, index) => (index === column ? replacement : cell))
      .join("\t");
  for (const wrong of [
    valid + "\tpersonal data",
    valid.replaceAll("\t", ","),
    replace(0, "2026-12-01"),
    replace(0, "2026-02-29T00:00:00.000Z"),
    replace(0, "2026-12-01T01:00:00.000+01:00"),
    replace(1, "1.05"),
    replace(2, "88"),
    replace(3, "0"),
    replace(3, "9007199254740992"),
    replace(4, "-1"),
    replace(4, "8"),
    replace(4, "3.0"),
    replace(5, "0"),
    replace(5, "8"),
    valid.replace("\t7\t7\t", "\t1\t1\t"),
    replace(6, "missing"),
    replace(6, "F-BF.B.3"),
    replace(7, "component"),
    replace(8, "1"),
    replace(8, "false"),
  ]) {
    await evidence.fill(valid + "\n" + wrong);
    await inspect.click();
    assert.match(await page.locator("#im3-message").innerText(), /Check evidence row 2/);
    assert.equal(await page.locator("#im3-review-list select").count(), 0);
  }
  for (const conflict of [replace(0, "2026-12-01T21:00:00.000Z"), replace(4, "2")]) {
    await evidence.fill(valid + "\n" + conflict);
    await inspect.click();
    assert.match(
      await page.locator("#im3-message").innerText(),
      /Conflicting attempt on evidence row 2/,
    );
  }
  await evidence.fill(valid);
  await pull("Current cutoff (UTC)").fill("2026-12-01");
  await inspect.click();
  assert.match(await page.locator("#im3-message").innerText(), /earlier cutoff must precede/i);
});

test("locate AP Precalculus Topic 1.1 tasks for manual review", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  page.setDefaultTimeout(3000);
  const original = await page.evaluate(() => JSON.stringify(db));
  const open = async (tab) => page.getByRole("button", { name: tab, exact: true }).click();
  const panel = page.locator("#list [data-appc-packet]");
  async function find(query, expected) {
    await page.fill("#search", query);
    assert.equal(await panel.count(), 1, query);
    await panel.locator("xpath=ancestor::details/summary").click();
    const text = await panel.innerText();
    assert.match(text, expected);
    assert.match(text, /manual review/i);
    assert.match(text, /no automatic credit/i);
    assert.match(text, /page 1.*worked.*guided.*page 2.*independent.*page 3.*after review/is);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await open("Lessons");
  await find("IM1.3.6", /Task B.*continuous/i);
  await find("APPC.1.1", /Task A.*interval.*Task B.*graph/i);
  const files = [];
  for (const [kind, label] of [
    ["student", "Student pages"],
    ["teacher", "Teacher key"],
  ]) {
    const href = await panel.getByRole("link", { name: label }).getAttribute("href");
    const path = new URL(href, page.url());
    assert.equal(path.hash, "#page=1");
    assert.ok(path.pathname.endsWith("/output/pdf/appc-topic-1-1-" + kind + ".pdf"));
    files.push(path);
  }
  await open("Objectives");
  await find("IM1-M03-O15", /Task B.*continuous/i);
  await find("APPC-1.1.A", /Task A.*interval/i);
  await find("APPC-1.1.B", /Task B.*graph.*continuous/i);
  await page.fill("#search", "IM1-M03-O16");
  assert.equal(await panel.count(), 0);
  await open("Skills");
  await find("856", /Task A.*component/i);
  await find("857", /Task B.*select.*separately/i);
  await find("42", /Task B.*rate/i);
  assert.equal(await page.locator("[data-packet]").count(), 1);
  await page.selectOption("#course", "IM1");
  assert.equal(await panel.count(), 0);
  await page.selectOption("#course", "APPC");
  assert.equal(await panel.count(), 1);
  assert.equal(await page.locator("[data-packet]").count(), 0);
  await page.fill("#search", "855");
  assert.equal(await panel.count(), 0);
  assert.equal(await page.evaluate(() => JSON.stringify(db)), original);
  for (const file of files) assert.equal(readFileSync(file).subarray(0, 5).toString(), "%PDF-");
});

test("locate Module 3 tasks without granting wider credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  page.setDefaultTimeout(3000);
  const original = await page.evaluate(() => JSON.stringify(db));
  const open = async (tab) => page.getByRole("button", { name: tab, exact: true }).click();
  const find = async (query, lesson, expected) => {
    await page.fill("#search", String(query));
    const entry = page.locator("#list details").first();
    await entry.locator("summary").click();
    const panel = entry.locator("[data-packet]");
    assert.equal(await panel.count(), 1, String(query));
    assert.match(await panel.innerText(), expected);
    for (const [kind, label] of [
      ["student", "Student page"],
      ["teacher", "Teacher key"],
    ]) {
      const href = await panel.getByRole("link", { name: label }).getAttribute("href");
      const path = new URL(href, page.url());
      assert.equal(path.hash, "#page=" + lesson);
      assert.ok(path.pathname.endsWith("/output/pdf/im1-module-3-" + kind + ".pdf"));
      assert.equal(readFileSync(path).subarray(0, 5).toString(), "%PDF-");
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await open("Lessons");
  for (let i = 1; i <= 6; i++) await find("IM1.3." + i, i, /manual review/i);
  await open("Objectives");
  const letters = ["ABC", "AB", "ABC", "AB", "ABCD", "AB"];
  let n = 0;
  for (const [i, set] of letters.entries())
    for (const letter of set) {
      await find(
        "IM1-M03-O" + String(++n).padStart(2, "0"),
        i + 1,
        new RegExp("Task " + letter + "\\b"),
      );
    }
  await open("Skills");
  for (const [i, lesson] of [1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6].entries()) {
    const expected = {
      30: /three parts/,
      31: /algebraic input/,
      32: /numerical input/,
      33: /units/,
      36: /draft/,
      38: /intersection/i,
      40: /IM2/,
      41: /relative/,
      42: /AP Precalculus/,
      43: /part of/,
    };
    await find(i + 27, lesson, expected[i + 27] ?? /manual review/i);
  }
  await page.fill("#search", "44");
  assert.equal(await page.locator("[data-packet]").count(), 0);
  await page.fill("#search", "42");
  await page.selectOption("#course", "APPC");
  assert.equal(await page.locator("[data-packet]").count(), 0);
  assert.equal(await page.evaluate(() => JSON.stringify(db)), original);
});

test("locate each IM1 and IM2 recovery step in the shared graph or identify a local check", () => {
  const read = (path) => readFileSync(new URL("../../../" + path, import.meta.url), "utf8");
  const data = read("outputs/hs-curriculum-review.html")
    .split('<script id="data" type="application/json">')[1]
    .split("</script>")[0];
  const skills = new Map(JSON.parse(data).skills.map((r) => [r["Skill ID"], r["First lesson"]]));
  const earlier = new Set();
  for (const [course, file, count] of [
    [1, "lesson-practice", 93],
    [2, "checkpoint-review", 96],
  ]) {
    const rows = Object.entries(
      JSON.parse(read(`apps/integrated-math-${course}/curriculum/${file}.json`)),
    );
    assert.equal(rows.length, count);
    const totals = {};
    const targeted = {};
    for (const [slug, item] of rows) {
      const review = item.review ?? item;
      const { source, skillId } = review;
      const [, unit, , lesson] = slug.split("-");
      if (skillId) {
        const first = skills.get(skillId);
        assert.ok(earlier.has(first), slug + " " + skillId);
        assert.equal(source, first.replace(/^IM(\d)\./, "Integrated Math $1, Lesson "));
      } else assert.ok(["Entry skill", "This lesson"].includes(source), slug);
      const origin = skillId ? skills.get(skillId).split(".")[0] : source;
      totals[origin] = (totals[origin] ?? 0) + 1;
      const specific = review.specific;
      assert.ok(specific, slug);
      if (specific.skillId) {
        const first = skills.get(specific.skillId);
        assert.ok(earlier.has(first), slug + " " + specific.skillId);
        assert.equal(specific.source, first.replace(/^IM(\d)\./, "Integrated Math $1, Lesson "));
        const from = first.split(".")[0];
        targeted[from] = (targeted[from] ?? 0) + 1;
      } else if (course === 2 && slug === "module-3-lesson-6") {
        assert.equal(specific.source, "Integrated Math 2, Lesson 3.1, Problem 28");
        assert.ok(earlier.has("IM2.3.1"));
      } else assert.equal(specific.source, course === 1 ? undefined : "This lesson");
      earlier.add(`IM${course}.${unit}.${lesson}`);
    }
    assert.deepEqual(targeted, course === 1 ? { IM1: 42 } : { IM1: 36, IM2: 18 });
    assert.equal(earlier.size, course === 1 ? 93 : 189);
    assert.deepEqual(
      totals,
      course === 1
        ? { IM1: 55, "Entry skill": 13, "This lesson": 25 }
        : { IM1: 46, IM2: 20, "Entry skill": 12, "This lesson": 18 },
    );
  }
});

test("find teacher skill IDs and distinguish identity proof from a numeric check", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const reviews = JSON.parse(
    readFileSync(
      new URL("../../../apps/integrated-math-2/curriculum/checkpoint-review.json", import.meta.url),
      "utf8",
    ),
  );
  const tab = async (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Skills");
  for (const slug of [
    "module-8-lesson-3",
    "module-9-lesson-1",
    "module-9-lesson-5",
    "module-12-lesson-5",
    "module-6-lesson-1",
  ]) {
    const step = reviews[slug];
    await page.fill("#search", step.skillId);
    assert.equal(await page.locator("#list summary").count(), 1, step.skillId);
    await page.locator("#list summary").click();
    assert.equal(await page.getByText(step.skillId, { exact: true }).count(), 1);
  }
  await page.fill("#search", "727");
  assert.match(await page.innerText("#list summary"), /IM2\.13\.1/);
  await tab("Lessons");
  await page.fill("#search", "IM2.13.2");
  assert.match(await page.innerText("#list summary"), /At least one shared objective/);
  await page.locator("#list summary").click();
  const skillGroup = (label) =>
    page.locator("#list").getByText(label, { exact: true }).locator("xpath=following-sibling::dd[1]")
      .locator("button[data-row]").evaluateAll((elements) => elements.map((b) => b.dataset.row));
  assert.deepEqual(await skillGroup("Skill rows"), ["725", "726", "727", "728"]);
  assert.deepEqual(await skillGroup("Specific check skill rows"), ["577"]);
  await tab("Objectives");
  await page.fill("#search", "IM2-M13-A4");
  await page.locator("#list summary").click();
  assert.match(await page.innerText("#list"), /726 direct/);
  await tab("MAP alignment");
  await page.selectOption("#course", "IM2");
  await page.fill("#search", "F-TF.C.8");
  assert.match(await page.innerText("#list summary"), /Direct skill and objective/);
  await page.locator("#list summary").click();
  assert.match(await page.innerText("#list"), /proof/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("limit graphical verification to the supplemental work in IM2 Lesson 13.5", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const skill = data.skills.find((s) => s["Review row"] === "733");
  assert.equal(skill["All lessons and evidence status"], "IM2.13.5 supported_step");
  assert.equal(skill["Component Common Core"], "A-REI.D.11");
  assert.equal(skill["Direct Common Core"], "");
  assert.match(skill["Draft lesson review"], /worksheet/);
  const objective = data.objectives.find((o) => o.Objective === skill.Objectives);
  assert.equal(objective.Objective, "IM2-M13-A8");
  assert.equal(objective["Direct skill rows"], "732");
  assert.match(objective["Skill links by scope"], /733 supported_step/);
});

test("separate the IM2 function checks and optional expected value work from core credit", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const skill = (id) => data.skills.find((s) => s["Review row"] === id);
  const lesson = (id) => data.lessons.find((l) => l.Lesson === id);
  const check = (id, objective, scope) => {
    const row = data.objectives.find((o) => o.Objective === objective);
    assert.ok(row["Other skill rows"].split(" | ").includes(id));
    assert.ok(row["Skill links by scope"].split(" | ").includes(id + " " + scope));
    assert.ok(!row["Direct skill rows"].split(" | ").includes(id));
    assert.ok(skill(id).Objectives.split(" | ").includes(objective));
  };
  for (const [id, where] of [
    ["29", "IM2.8.1"],
    ["30", "IM2.8.3"],
  ]) {
    assert.equal(
      skill(id)["All lessons and evidence status"],
      "IM1.3.2 direct | " + where + " supported_step",
    );
    assert.match(skill(id)["Draft lesson review"], /worksheet/);
    assert.match(lesson(where)["Draft lesson review"], /separately/);
  }
  check("29", "IM2-M08-A2", "supported_step");
  check("29", "IM2-M08-A3", "supported_step");
  check("30", "IM2-M08-A6", "supported_step");
  for (const id of ["628", "629"]) {
    const row = skill(id);
    assert.match(row["All lessons and evidence status"], /^IM2\.7\.6 no_school_objective/);
    assert.doesNotMatch(row.Objectives, /IM2/);
    assert.match(row["Reason or limit"], /optional/i);
    const code = row["Primary Common Core"];
    const standard = data.standards.find((s) => s["Common Core"] === code);
    assert.equal(standard["Grade or scope"], "Additional (+)");
    assert.match(standard["IM2 status"], /Optional/);
    assert.equal(
      data.map.some((r) => r.Course === "IM2" && r["Common Core"] === code),
      false,
    );
  }
  assert.match(lesson("IM2.7.6")["Draft lesson review"], /optional/i);
  check("628", "IM3-M08-O05", "partial_operation");
  assert.equal(skill("628")["IM3 examples without a matching lesson placement"], "");
  assert.ok(lesson("IM3.8.4")["Skill rows"].split(" | ").includes("628"));
});

test("match every Independent assignment and skill placement in both directions", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const { skills, lessons, objectives, standards, map } = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const { assigned } = JSON.parse(
    readFileSync(
      new URL(
        "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const rows = (value) => value.split(" | ").filter(Boolean);
  const byLesson = new Map(lessons.map((lesson) => [lesson.Lesson, lesson]));
  const assignments = {};
  let count = 0;
  for (const [index, skill] of skills.entries()) {
    const n = skill["Review row"];
    assert.equal(n, String(index + 1));
    const places = rows(skill["All lessons and evidence status"]).map((v) => v.split(" ")[0]);
    assert.equal(places.length, new Set(places).size);
    assert.equal(skill["First lesson"], places[0]);
    for (const id of places) {
      assert.ok(rows(byLesson.get(id)["Skill rows"]).includes(n), n + " at " + id);
      count++;
    }
    for (const label of rows(skill["IM3 Independent examples"])) {
      const key = label.slice(4);
      const id = "IM3." + key.split("-")[0];
      assert.ok(places.includes(id), label + " at row " + n);
      assert.ok(rows(byLesson.get(id)["IM3 Independent assignments"]).includes(label), label);
      assert.equal(assignments[key], undefined);
      assignments[key] = skill["Skill ID"];
    }
    assert.ok(!skill["IM3 examples without a matching lesson placement"]);
  }
  assert.deepEqual(assignments, assigned);
  assert.equal(Object.keys(assigned).length, 388);
  const bank = JSON.parse(html.split('<script id="im3-checks" type="application/json">')[1].split("</script>")[0]);
  assert.deepEqual(Object.keys(bank).sort(), Object.keys(assigned).sort());
  for (const [lesson, original, added] of [
    ["1.1", 1, [7, 8]],
    ["1.1", 2, [9, 10]],
    ["1.1", 4, [11, 12]],
    ["1.1", 5, [13, 14]],
    ["1.2", 1, [6, 7]],
    ["1.2", 2, [8, 9]],
    ["1.2", 3, [10, 11]],
    ["1.3", 1, [8, 9]],
    ["1.4", 7, [8, 9]],
    ["1.5", 4, [12, 13]],
    ["1.5", 7, [14]],
    ["1.5", 8, [15, 16]],
    ["1.5", 10, [17, 18]],
    ["1.6", 2, [6, 7]],
    ["1.6", 3, [8, 9]],
    ["1.6", 4, [10, 11]],
    ["1.7", 1, [6]],
    ["1.7", 3, [7]],
    ["2.1", 1, [7, 8]],
    ["2.1", 2, [9, 10]],
    ["2.1", 3, [11, 12]],
    ["2.2", 1, [6, 7]],
    ["2.2", 2, [8, 9]],
    ["2.2", 5, [10, 11]],
    ["2.3", 1, [8, 9]],
    ["2.3", 6, [10, 11]],
    ["2.4", 3, [6]],
    ["2.4", 4, [7]],
    ["2.5", 1, [4]],
    ["4.1", 1, [7, 8]],
    ["4.2", 1, [7, 8]],
    ["4.2", 2, [9, 10]],
    ["4.2", 3, [11, 12]],
    ["4.2", 4, [13, 14]],
    ["4.2", 5, [15]],
    ["4.3", 3, [7, 8]],
    ["4.3", 5, [9]],
    ["4.4", 5, [8, 9]],
    ["4.5", 7, [8]],
    ["4.6", 1, [8, 9]],
    ["4.6", 3, [10]],
    ["4.6", 6, [11, 12]],
    ["4.6", 7, [13, 14]],
    ["5.1", 1, [9, 10]],
    ["5.1", 3, [11, 12]],
    ["5.1", 4, [13]],
    ["5.1", 5, [14, 15]],
    ["5.1", 6, [16, 17]],
    ["5.1", 8, [18, 19]],
    ["5.2", 2, [5, 6]],
    ["5.2", 3, [7, 8]],
    ["5.2", 4, [9]],
    ["5.3", 1, [5, 6]],
    ["5.4", 1, [10, 11]],
    ["5.4", 2, [12, 13]],
    ["5.4", 3, [14, 15]],
    ["5.4", 4, [16, 17]],
    ["5.4", 5, [18, 19]],
    ["5.4", 6, [20, 21]],
    ["5.5", 1, [3]],
    ["7.4", 4, [11]],
    ["8.1", 2, [8, 9]],
    ["8.1", 3, [10, 11]],
    ["8.1", 4, [12, 13]],
    ["8.1", 6, [14]],
    ["8.2", 2, [4]],
    ["8.4", 2, [9, 10]],
    ["8.4", 3, [11, 12]],
    ["8.4", 4, [13, 14]],
    ["8.4", 5, [15, 16]],
    ["8.4", 8, [17, 18]],
    ["8.5", 2, [5, 6]],
    ["8.5", 3, [7, 8]],
    ["9.4", 3, [10, 11]],
  ]) {
    const source = lesson + "-" + original;
    for (const number of added) {
      const exercise = lesson + "-" + number;
      assert.equal(assigned[exercise], assigned[source], exercise);
      assert.deepEqual(bank[exercise], bank[source], "Score and step checks for " + exercise);
    }
  }
  assert.equal(new Set(skills.map((s) => s["Skill ID"])).size, 1012);
  assert.match(skills[705]["All lessons and evidence status"], /IM2\.12\.5 supported_step/);
  const completing = objectives.find(row => row.Objective === "IM2-M12-A7");
  assert.equal(completing["Direct skill rows"], "710");
  assert.ok(rows(completing["Other skill rows"]).includes("706"));
  assert.ok(rows(completing["Skill links by scope"]).includes("706 supported_step"));
  assert.equal(count, 1234);
  assert.equal(skills[914]["First lesson"],"IM3.9.4");
  assert.match(skills[914]["All lessons and evidence status"],/3\.4 cross_topic_evidence .*3\.5 direct/);
  assert.match(skills[864]["All lessons and evidence status"],/3\.5 partial_operation/);
  assert.equal(byLesson.get("APPC.3.4")["Component high school codes"],"F-IF.B.4");
  assert.equal(
    lessons.reduce((sum, l) => sum + rows(l["Skill rows"]).length, 0),
    count,
  );
  const assignmentLinks = new Map();
  for (const standard of standards) {
    for (const key of ["IM3 direct skill and lesson", "IM3 direct skill only"]) {
      for (const id of rows(standard[key] || "")) {
        const pair = id + " " + standard["Common Core"];
        assert.ok(!assignmentLinks.has(pair), pair);
        assignmentLinks.set(pair, key);
      }
    }
  }
  const expectedLinks = new Map();
  for (const skill of skills) {
    for (const id of rows(skill["IM3 Independent examples"])) {
      const direct = rows(skill["All lessons and evidence status"]).includes(
        id.split("-")[0].replace(" ", ".") + " direct",
      );
      for (const code of rows(skill["Direct Common Core"])) {
        expectedLinks.set(
          id + " " + code,
          direct ? "IM3 direct skill and lesson" : "IM3 direct skill only",
        );
      }
    }
  }
  assert.deepEqual(assignmentLinks, expectedLinks);
  assert.equal(
    [...assignmentLinks.values()].filter((v) => v === "IM3 direct skill and lesson").length,
    120,
  );
  for (const objective of objectives) {
    const links = rows(objective["Skill links by scope"]);
    assert.equal(new Set(links).size, links.length, objective.Objective);
    for (const entry of links) {
      const [id, scope] = entry.split(" ");
      const field = scope === "direct" ? "Direct skill rows" : "Other skill rows";
      assert.ok(rows(objective[field]).includes(id), objective.Objective + " " + entry);
    }
  }
  assert.equal(assignmentLinks.size, 218);
  assert.equal(assignmentLinks.get("IM3 5.1-2 F-IF.C.7e"), "IM3 direct skill only");
  assert.equal(assignmentLinks.get("IM3 5.3-2 F-IF.C.7e"), "IM3 direct skill and lesson");
  const ratio = skills[941];
  assert.equal(ratio["First lesson"], "IM3.9.2");
  assert.equal(ratio["IM3 Independent examples"], "");
  assert.match(ratio["Draft lesson review"], /9\.2.*Example 3.*Example 4.*horizontal.*vertical.*9\.3.*Example 2/);
  assert.match(ratio["Reason or limit"], /vertical.*without help/);
  assert.equal(skills[941]["Review status"], "draft");
  assert.equal(skills[941]["Direct Common Core"], "");
  assert.equal(skills[941]["Component Common Core"], "F-TF.A.2");
  assert.ok(
    rows(standards.find((s) => s["Common Core"] === "F-TF.A.2")["IM3 component rows"]).includes(
      "942",
    ),
  );
  for (const [id, n, scope] of [
    ["IM3-M05-O01", "272", "partial_operation"],
    ["IM3-M05-O05", "272", "direct"],
    ["IM3-M06-O01", "904", "partial_operation"],
    ["IM3-M09-O03", "942", "partial_operation"],
    ["IM3-M09-O04", "942", "partial_operation"],
    ["APPC-3.8.A", "942", "supported_step"],
  ]) {
    const row = objectives.find((o) => o.Objective === id);
    assert.ok(rows(row["Skill links by scope"]).includes(n + " " + scope));
    assert.equal(rows(row["Direct skill rows"]).includes(n), scope === "direct");
  }
  const entry = map.find((r) => r.Course === "IM3" && r["Common Core"] === "A-SSE.A.1a");
  assert.equal(entry["Course decision"], "Component only");
  assert.equal(entry["Direct skill rows"], "");
  assert.ok(rows(entry["Component rows"]).includes("868"));
});

test("follow the shared tangent skill from the skill page and the teacher key", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.fill("#search", "919");
  await page.locator("#list summary").click();
  const totals = await page.evaluate(() => [db.skills.length, db.lessons.length]);
  assert.ok((await page.innerText("header p")).includes(
    `${totals[0].toLocaleString("en-US")} skills in ${totals[1]} lessons`,
  ));
  assert.match(await page.locator("footer").innerText(), /Candidate 839f814 · Audit baseline af29a75/);
  assert.match(await page.locator("header small").innerText(), /28 DEC 2026/);
  const related = page.locator("#list [data-row='942']");
  assert.equal(await related.count(), 1);
  assert.match(await page.innerText("#list"), /Draft prerequisite/);
  assert.doesNotMatch(await page.innerText("#list"), /Hard prerequisites/);
  await related.click();
  assert.match(await page.innerText("#list"), /IM3\.9\.2 partial_operation.*IM3\.9\.3 partial_operation/s);
  assert.match(await page.innerText("#list"), /APPC\.3\.2 partial_operation/);
  assert.match(await page.innerText("#list"), /APPC\.3\.8 supported_step/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.getByRole("button", { name: "Prerequisites", exact: true }).click();
  await page.selectOption("#target", "919");
  assert.match(await page.innerText("#relation"), /IM3 9\.2 \(partial operation\) · IM3 9\.3 \(partial operation\) · APPC 3\.2 \(partial operation\) · APPC 3\.8 \(supported step\)/);
  assert.equal(await page.locator("#sheet [data-row='942']:visible").count(), 0);
  await page.locator("#showKey").click();
  await page.locator("#sheet [data-row='942']").click();
  assert.match(await page.innerText("#list summary"), /Evaluate tangent/);
});

test("separate IM2 textbook labels from school objectives and explain the lesson links", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const open = async (name) => {
    await page.getByRole("button", { name, exact: true }).click();
    await page.selectOption("#course", "IM2");
  };
  await open("Objectives");
  const status = page.locator("#list [role=status]").first();
  assert.equal(await status.innerText(), "123 school objectives · 7 textbook topic labels");
  await page.selectOption("#filter", "Use as a topic label. Check school objectives separately.");
  assert.equal(await status.innerText(), "0 school objectives · 7 textbook topic labels");
  await page.selectOption("#filter", "All categories");
  await page.fill("#search", "IM2-M01-L05");
  assert.equal(await status.innerText(), "0 school objectives · 1 textbook topic label");
  assert.match(await page.locator("#list summary").first().innerText(), /IM2-M01-L05/);
  await page.fill("#search", "IM2-M10-A4");
  assert.equal(await status.innerText(), "1 school objective · 0 textbook topic labels");
  await page.fill("#search", "");
  await page.selectOption("#course", "IM1");
  assert.equal(await status.innerText(), "145 matches");
  await open("Lessons");
  await page.fill("#search", "IM2.10.2");
  const intro = await page.locator("section > h2 + p").first().innerText();
  assert.match(intro, /Listed objectives.*curriculum.*Students.*select a student.*Objectives/i);
  await page.locator("#list summary").first().click();
  assert.match(await page.locator("#list").innerText(), /IM2-M10-A3 \| IM2-M10-A5 \| IM2-M10-A6/);
});

test("match IM2 school objectives to the revised Worked phases without adding skill credit", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const objectives = data.objectives.filter((o) => /^IM2-M\d+-[AEG]/.test(o.Objective));
  assert.equal(objectives.length, 123);
  assert.equal(objectives.filter((o) => o["Direct Worked examples"]).length, 123);
  assert.equal(objectives.filter((o) => o["Direct skill rows"]).length, 118);
  const added = objectives.filter((o) => o["IM2 supplement"]);
  assert.equal(added.length, 12);
  for (const row of added) {
    const { Objective: id } = row;
    const reference = row["IM2 supplement"];
    const [lesson, title] = reference.split(" · ");
    const [unit, number] = lesson.split(".");
    const slug = "module-" + unit + "-lesson-" + number;
    const source = readFileSync(
      new URL("../../../apps/integrated-math-2/curriculum/modules/" + slug, import.meta.url),
      "utf8",
    );
    assert.ok(source.includes("### " + title + "\n"), id);
    assert.ok(row["Direct Worked examples"].includes("math.us-hs.example.im2." + lesson + "."), id);
    const entry = data.lessons.find((l) => l.Lesson === "IM2." + lesson);
    assert.ok(
      entry[row["Direct skill rows"] ? "Direct on both" : "Direct on Worked only"]
        .split(" | ")
        .includes(id),
      id,
    );
  }
  assert.ok(
    !objectives
      .find((r) => r.Objective === "IM2-M03-A8")
      ["Other Worked examples"].includes(".3.2.006"),
  );
  assert.equal(
    data.lessons.find((l) => l.Lesson === "IM2.11.6")["Lesson decision"],
    "At least one shared objective",
  );
  assert.equal(
    data.lessons.find((l) => l.Lesson === "IM2.4.3")["Lesson decision"],
    "At least one shared objective",
  );
});

for (const unit of [1, 2, 3, 4]) {
  const root = new URL("../../../apps/pre-calculus/curriculum/", import.meta.url);
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  const { objectives } = JSON.parse(
    readFileSync(report, "utf8").split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const rows = objectives.filter((row) => row.Objective.startsWith("APPC-" + unit + "."));
  const read = (path) => readFileSync(new URL(path, root), "utf8");

  test("check AP teacher guide objectives in Unit " + unit, () => {
    for (const topic of new Set(rows.map((row) => row.Objective.slice(5, -2)))) {
      const guide = read("topics/unit-" + unit + "-topic-" + topic + ".md");
      const expected = rows.filter((row) => row.Objective.slice(5, -2) === topic);
      const ids = expected.map((row) => row.Objective.slice(5));
      const statements = guide.split(/^## CED (?:Learning Objectives|objectives)$/m)[1]?.split("\n## ")[0];
      assert.ok(statements, topic);
      const entries = [...statements.matchAll(/^- (?:Learning Objective \(LO\)|LO) (\d+\.\d+\.[A-Z]): (.+)$/gm)];
      assert.deepEqual(entries.map((entry) => entry[1]), ids, topic);
      for (const [index, entry] of entries.entries()) {
        const objective = expected[index];
        assert.ok(entry[2].startsWith(objective["Objective text"]), entry[1]);
        assert.ok(entry[2].includes("Use **" + objective["Classroom example"] + "**."), entry[1]);
        assert.ok(entry[2].includes("Check **" + objective["Independent problem"] + "** in Independent Practice."), entry[1]);
      }
      if (topic === "1.1") continue;
      for (const line of ["Learning-objective", "Essential-knowledge"]) {
        const header = guide.split("\n").find((text) => text.startsWith("- " + line + " famil"));
        const suffix = line === "Essential-knowledge" ? ".*" : "";
        assert.deepEqual([...header.matchAll(/`([^`]+)`/g)].map((m) => m[1]), ids.map((id) => id + suffix), topic);
      }
    }
  });

  test("check AP essential knowledge codes in Unit " + unit, () => {
    // Course and Exam Description, Fall 2026. Counts follow objective letters within each topic.
    const counts = [
      [[4, 5], [3, 3], [3, 3], [5], [6, 2], [3], [6], [2], [2], [2], [3, 2, 1], [6], [7, 4], [4, 1, 1]],
      [[3, 3], [5, 3], [5], [4], [6, 3], [2, 2], [4, 3, 3], [2, 5], [3], [5], [4], [4], [3, 2], [6], [2, 2]],
      [[2, 3], [5], [2], [4], [6], [6], [5], [2, 3, 5], [3], [3], [5], [2, 4, 2], [4], [3], [5]],
      [[5], [3], [4], [3], [3, 2], [3], [2, 3], [4, 3, 2, 2], [2], [2], [4, 3], [5], [4, 2, 2], [1, 3]],
    ][unit - 1];
    for (const [index, families] of counts.entries()) {
      const topic = unit + "." + (index + 1);
      const guide = read("topics/unit-" + unit + "-topic-" + topic + ".md");
      const section = guide.split("## CED Essential Knowledge")[1]?.split("\n## ")[0];
      assert.ok(section, topic);
      const expected = families.flatMap((size, letter) =>
        Array.from({ length: size }, (_, i) => topic + "." + "ABCD"[letter] + "." + (i + 1)),
      );
      const labels = [...section.matchAll(/^- EK ([\w.]+)[.:] .{15,}$/gm)].map((match) => match[1]);
      assert.deepEqual(labels, expected, topic);
    }
  });

  test("check AP scheduled objective work in Unit " + unit, () => {
    const { periods } = JSON.parse(read("implementation/class-period-packages/unit-" + unit + ".json"));
    const plan = read("unit-" + unit + "-class-period-plan.md").split("\n");
    const scheduled = new Set();
    for (const day of periods) {
      const topic = day.cedTopic?.id;
      if (!/^\d+\.\d+$/.test(topic)) continue;
      const target = day.competencyTarget;
      const id = target.learningObjectiveFamily;
      assert.ok(id.startsWith(topic + "."), day.periodId);
      assert.equal(target.essentialKnowledgeFamily, id + ".*", day.periodId);
      const row = plan.find((line) => line.startsWith("| " + day.period + " |"));
      const work = day.dailyPhases.independentPractice;
      assert.ok(work?.trim(), day.periodId);
      for (const code of [id, ...(work.match(/\b\d+\.\d+\.[A-Z]\b/g) ?? [])]) {
        assert.ok(row?.includes(code), day.periodId + " " + code);
        scheduled.add(code);
      }
    }
    assert.deepEqual([...scheduled].sort(), rows.map((row) => row.Objective.slice(5)).sort());
  });
}

test("check AP examples, separate evidence and teacher keys across the four units", async (t) => {
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  const data = JSON.parse(
    readFileSync(url, "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const gaps = data.objectives.filter(
    (o) =>
      o.Objective.startsWith("APPC-") &&
      (!o["Direct Worked examples"] || !o["Direct skill rows"]),
  );
  assert.deepEqual(gaps.map(o => o.Objective), ["APPC-2.13.A"]);
  assert.ok(gaps[0]["Direct Worked examples"]);
  assert.equal(gaps[0]["Separate evidence"], "905 | 906");
  const reviewed = data.objectives.filter((r) => r["Teacher check"]);
  assert.equal(reviewed.length, 90);
  assert.deepEqual(reviewed.map((o) => o.Objective), data.objectives
    .filter((o) => o.Objective.startsWith("APPC-")).map((o) => o.Objective));
  assert.equal(new Set(reviewed.map((o) => o["Teacher check"])).size, 90);
  for (const id of ["APPC-4.5.A", "APPC-4.5.B", "APPC-4.7.A"]) {
    const match = reviewed.find((r) => r.Objective === id);
    assert.ok(match["Direct skill rows"] && match["Direct Worked examples"], id);
  }
  for (const row of reviewed) {
    const [course, topic] = row.Objective.split(".");
    const unit = Number(course.at(-1));
    const dir = ["polynomial-rational", "exponential-logarithmic", "trigonometric-polar", "parameters-vectors-matrices"][unit - 1];
    const folder = "../../../apps/pre-calculus/curriculum/";
    const lesson = readFileSync(
      new URL(
        folder + `modules/unit-0${unit}-${dir}/lesson-${unit}-${topic}/lesson.md`,
        import.meta.url,
      ),
      "utf8",
    );
    const guide = readFileSync(
      new URL(folder + `topics/unit-${unit}-topic-${unit}.${topic}.md`, import.meta.url),
      "utf8",
    );
    assert.ok(row["Teacher check"]?.length > 40, row.Objective);
    assert.ok(
      lesson
        .split(/## (?:Authored )?Worked Example/).at(-1)
        .split("## Guided")[0]
        .includes("**" + row["Classroom example"]),
      row.Objective,
    );
    assert.ok(
      lesson.split("## Independent Practice")[1].includes("**" + row["Independent problem"]),
      row.Objective,
    );
    const key = guide.split("## Independent Practice Key")[1].split("## Exit Ticket Key")[0];
    const label = "**" + row["Independent problem"];
    assert.ok(
      key.includes(label + ".**") ||
        key.includes(label + " (" + row.Objective.slice(5) + ").**") ||
        (["APPC-1.13.A", "APPC-1.13.B"].includes(row.Objective) &&
          key.includes(label + " (1.13.A and 1.13.B).**")),
      row.Objective,
    );
  }
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(url.href);
  await page.getByRole("button", { name: "Objectives", exact: true }).click();
  await page.fill("#search", "APPC-4.14.B");
  await page.locator("#list summary").click();
  const details = page.locator("#list details[open]");
  assert.match(await details.innerText(), /Step back/);
  assert.match(await details.innerText(), /two inverse steps/);
  assert.match(await details.innerText(), /968 direct/);
  assert.equal(
    await details.getByRole("link", { name: "Teacher guide" }).getAttribute("href"),
    "../apps/pre-calculus/curriculum/topics/unit-4-topic-4.14.md",
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("keep separate IM2 methods visible and limit the evidence for angle formulas", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const data = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const combined = data.objectives.filter(
    (r) => r.Objective.startsWith("IM2-") && r["Separate evidence"],
  );
  assert.equal(combined.length, 5);
  for (const row of combined) {
    assert.equal(row["Direct skill rows"], "");
    assert.ok(row["Teacher review"].length > 30);
    for (const id of row["Separate evidence"].split(" | ")) {
      assert.ok(row["Other skill rows"].split(" | ").includes(id));
    }
  }
  for (let i = 0; i < 5; i++) {
    const row = data.objectives.find((r) => r.Objective === "IM2-M10-A" + (i + 2));
    assert.equal(row["Direct skill rows"], String(i + 943));
    assert.equal(row["Direct Common Core on direct skills"], "");
    assert.equal(row["Other Common Core on direct skills"], "8.EE.A.1");
  }
  const trig = data.standards.find((r) => r["Common Core"] === "F-TF.C.9");
  assert.equal(trig["IM2 direct rows"], "");
  assert.equal(trig["IM2 component rows"], "729 | 730 | 731 | 957 | 958");
  const area = data.map.filter(
    (r) => r.Course === "IM2" && r["MAP area candidate"] === "Functions",
  );
  assert.equal(area.filter((r) => r["Course decision"] === "Direct skill and objective").length, 7);
  for (const r of data.skills.slice(942, 976)) {
    assert.equal(r["Review status"], "draft");
    assert.ok(r["Diagnostic check"].length > 20);
    assert.equal(r["Direct Common Core"], "");
  }
});

test("give a new quadratic on the teacher worksheet after optional grouping practice", () => {
  const html = readFileSync(
    new URL("../../../outputs/hs-curriculum-review.html", import.meta.url),
    "utf8",
  );
  const group = html.match(/\n      956: \[([\s\S]*?)\n      \]/)?.[1];
  assert.ok(group);
  assert.doesNotMatch(group, /6x² \+ 7x − 3|6x² − 13x \+ 5/);
  assert.match(group, /12x² − 7x − 10/);
  assert.match(group, /\(4x − 5\)\(3x \+ 2\)/);
});

test("count the combined IM1 Examples 3 and 4 once in Lesson 9.6 and its two data standards", () => {
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  const data = JSON.parse(
    readFileSync(url, "utf8").split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const lesson = data.lessons.find(r => r.Lesson === "IM1.9.6");
  const objective = data.objectives.find(r => r.Objective === "IM1-M09-O09");
  assert.equal(objective["Direct Worked examples"], "math.us-hs.example.im1.9.6.021");
  assert.equal(lesson["Worked example count"], "3");
  assert.equal(objective["Direct skill rows"], "387 | 396");
  for (const [code, count] of [["S-ID.A.2", "12"], ["S-ID.A.3", "4"]]) {
    const standard = data.standards.find(r => r["Common Core"] === code);
    assert.equal(standard["Worked links"], count);
  }
});

test("distinguish direct pairs from combined work for all 433 school objectives", () => {
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  const data = JSON.parse(
    readFileSync(url, "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const objectives = data.objectives.filter((o) => !/^IM2-M01-L/.test(o.Objective));
  assert.equal(objectives.length, 433);
  assert.equal(objectives.filter((o) => o["Direct Worked examples"]).length, 432);
  const missing = objectives.filter((o) => !o["Direct Worked examples"] || !o["Direct skill rows"]);
  assert.equal(missing.length, 10);
  for (const row of missing) assert.ok(row["Separate evidence"], row.Objective);
  const byId = Object.fromEntries(objectives.map((o) => [o.Objective, o]));
  for (const [id, parts] of Object.entries({
    "IM1-M01-O09": "9 | 10",
    "IM1-M05-O10": "140 | 143",
    "IM3-M07-O08": "822 | 823 | 824 | 973",
    "IM3-M08-O05": "628 | 832",
  })) {
    assert.equal(byId[id]["Separate evidence"], parts);
    assert.match(byId[id]["Review decision"], /combined evidence/);
  }
  for (const id of [
    "IM1-M01-O09",
    "IM1-M03-O08",
    "IM1-M05-O10",
    "IM1-M07-O05",
    "IM1-M14-O09",
    "IM3-M02-O03",
    "IM3-M05-O07",
    "IM3-M06-O08",
    "IM3-M07-O07",
    "IM3-M07-O08",
    "IM3-M08-O05",
    "IM3-M09-O01",
    "IM3-M09-O02",
    "IM3-M09-O09",
  ])
    assert.ok(byId[id]["Teacher review"], id);
  assert.match(byId["IM3-M06-O08"]["Teacher review"], /6\.4-7.*withdrawn/);
  for (const row of data.skills.slice(968, 976)) {
    assert.equal(row["Review status"], "draft");
    assert.ok(row["Component Common Core"]);
    assert.ok(!row["Direct Common Core"]);
    assert.ok(row["Draft skill support"]);
    assert.ok(!row["Hard prerequisites"]);
  }
});

test("keep IM3 component evidence separate when a shared skill has a broader standard", () => {
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  const data = JSON.parse(
    readFileSync(url, "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  for (const [lesson, codes] of [
    ["IM3.5.4", ["F-BF.A.2", "F-IF.A.2", "F-LE.A.2"]],
    ["IM3.8.4", ["S-MD.A.2"]],
  ]) {
    const row = data.lessons.find((l) => l.Lesson === lesson);
    for (const code of codes) {
      assert.ok(!row["Direct high school codes"].split(" | ").includes(code), code);
      assert.ok(row["Component high school codes"].split(" | ").includes(code), code);
    }
  }
});

test("separate IM2 graph reading from construction and check the actual algebra method", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html#prerequisites-704", import.meta.url);
  await page.goto(url.href);
  assert.equal(await page.inputValue("#target"), "704");
  await page.selectOption("#component", "37");
  assert.match(await page.innerText("#relation"), /crossing|tangency/);
  const graph = page.locator('[data-check="37"] svg[role="img"]');
  assert.match(await graph.getAttribute("aria-label"), /−4, −2/);
  assert.equal(await graph.locator("circle").count(), 3);
  await page.click("#showKey");
  assert.match(await page.innerText('[data-check="37"] .key'), /−2, 0.*4, 0/);
  await page.selectOption("#component", "700");
  assert.match(await page.innerText("#relation"), /only if.*draw/);
  assert.equal(await page.locator(".key:visible").count(), 0);
  assert.match(await page.innerText("#return"), /table/);
  await page.selectOption("#component", "entry");
  assert.equal(await page.locator("#return svg circle").count(), 3);
  assert.match(await page.innerText("#return"), /up 4/);
  await page.selectOption("#target", "705");
  await page.selectOption("#component", "15");
  assert.match(await page.innerText("#relation"), /factor/);
  assert.match(await page.innerText("#return"), /factor/);
  await page.selectOption("#target", "780");
  await page.selectOption("#component", "32");
  assert.match(await page.innerText("#targetName"), /IM2 12.9.*IM3 4.1/);
  assert.match(await page.innerText("#relation"), /inner/);
  assert.match(await page.innerText("#next"), /782.*Reviewed.*899.*Draft/s);
  for (const id of ["782", "899"]) {
    await page.selectOption("#target", id);
    await page.selectOption("#component", "780");
    assert.match(await page.innerText("#relation"), /IM2 12.9.*partial.*IM3 4.1.*direct/i);
  }
  await page.selectOption("#target", "706");
  assert.match(await page.innerText("#targetName"), /IM2 12.4.*alternate method/i);
  await page.selectOption("#target", "691");
  await page.selectOption("#component", "690");
  assert.match(await page.innerText("#relation"), /IM2 11.2.*partial.*IM2 11.3.*direct/i);
  const data = await page.evaluate(() => db);
  const row = data.skills[779];
  assert.equal(row["First lesson"], "IM2.12.9");
  assert.equal(row["IM2 MAP area candidate"], "");
  assert.match(row["All lessons and evidence status"], /IM2.12.9 partial_operation/);
  const objective = data.objectives.find(r => r.Objective === "IM2-M12-A11");
  assert.ok(objective["Other skill rows"].split(" | ").includes("780"));
  assert.equal(data.standards.find(r => r["Common Core"] === "F-BF.A.1c")["IM2 direct rows"], "780");
  assert.ok(!data.map.some(r => r.Course === "IM2" && r["Common Core"] === "F-BF.A.1c"));
  const checks = JSON.parse(readFileSync(new URL(
    "../../../apps/integrated-math-2/curriculum/checkpoint-review.json", import.meta.url), "utf8"));
  const lesson = n => "IM2." + n.match(/\d+/g).join(".");
  const [optional, required] = await page.evaluate(() => [supportLinks, prerequisiteLinks]);
  const links = optional.filter(([from, to]) =>
    (from === 700 && to === 704) || Object.entries(checks).some(([key, value]) =>
      value.skillId === data.skills[from - 1]["Skill ID"] &&
      data.skills[to - 1]["All lessons and evidence status"].includes(lesson(key) + " ")
    )
  );
  assert.equal(links.length, 30);
  for (const [from, to, weight, status] of optional) {
    const earlier = data.skills[from - 1]["Skill ID"];
    const target = data.skills[to - 1];
    assert.equal(weight, null);
    if (links.some(([a, b]) => a === from && b === to)) assert.equal(status, "draft");
    const field = status === "draft" ? "Draft skill support" : "Reviewed skill support";
    assert.ok(target[field].split(" | ").includes(earlier));
    assert.ok(!required.some(([a, b]) => a === from && b === to));
  }
});

test("keep the earlier step specific to the task across courses", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-954", import.meta.url).href);
  const check = async (target, source, expected) => {
    await page.selectOption("#target", target);
    await page.selectOption("#component", source);
    assert.match(await page.innerText("#relation"), expected);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  for (const target of ["107","117"]) await check(target,"52",/solve.*two equations.*vertical/i);
  await check("293","286",/growth.*decay separately/i);
  await check("662","656",/both.*equality.*dashed/i);
  await check("735","745",/output units.*input unit.*calculation separately/i);
  await check("904","800",/conversion.*requested.*composition/i);
  await check("981","944",/two equal factors.*2k/);
  await check("838","577",/reciprocal.*complementary angles/i);
  await check("954", "8", /Optional support.*like terms/s);
  await check("740", "638", /IM2 8.1.*IM2 8.2.*Example 5/s);
  await check("655", "246", /9.5.*elimination/s);
  await check("783", "675", /power laws/);
  await check("898", "141", /curv.*quadratic/i);
  await check("929", "52", /coincide/);
  const [first, rows, earlier] = await page.evaluate(() => [
    db.skills[637]["First lesson"],
    db.lessons.find((r) => r.Lesson === "IM2.8.1")["Skill rows"].split(" | "),
    db.skills[959]["Earlier hard prerequisites beyond one step"],
  ]);
  assert.equal(first, "IM2.8.1");
  assert.ok(rows.includes("638"));
  assert.equal(earlier, "");
});

test("return through the exact earlier steps without assigning a different skill", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-774", import.meta.url).href);
  const target = page.locator("#target");
  const original = await page.innerText("#return > p");
  const check = async (id) => {
    await page.getByRole("button", { name: "Check earlier steps for " + id, exact: true }).press("Enter");
    assert.equal(await target.inputValue(), id);
    assert.equal(await page.locator(".key:visible").count(), 0);
    assert.equal(await back.count(), 1);
    assert.ok(await target.evaluate((el) => el === document.activeElement));
  };
  const back = page.locator("#next [data-return]");
  const resume = async (id) => {
    assert.equal(await back.count(), 1);
    assert.equal(await page.locator('[data-next="' + id + '"]').count(), 0);
    assert.match(await back.innerText(), new RegExp("Return to target " + id + " ·"));
    await page.click("#showKey");
    await back.click();
    assert.equal(await target.inputValue(), id);
    assert.equal(await page.inputValue("#component"), "return");
    assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  await page.click("#showKey");
  await check("32");
  const intermediate = await page.innerText("#return > p");
  await check("4");
  assert.equal(await page.locator("[data-check]").getAttribute("data-check"), "2");
  await resume("32");
  assert.equal(await page.innerText("#return > p"), intermediate);
  await resume("774");
  assert.equal(await page.innerText("#return > p"), original);
  assert.equal(await back.count(), 0);
  await page.selectOption("#component", "32");
  await check("32");
  await page.click('[data-next="814"]');
  assert.equal(await target.inputValue(), "814");
  assert.equal(await page.inputValue("#component"), "entry");
  assert.equal(await back.count(), 0);
  await page.selectOption("#target", "960");
  assert.equal(await page.inputValue("#component"), "entry");
  await page.selectOption("#component", "954");
  await check("954");
  assert.match(await page.innerText("#relation"), /Optional support/);
  await page.selectOption("#target", "740");
  assert.equal(await back.count(), 0);
});

test("review IM2 checkpoints by date without awarding standards or placement", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM2 checkpoints", { exact: true }).click({ timeout: 2000 });
  const panel = page.locator("#im2-review");
  assert.match(await panel.innerText(), /Checkpoint results.*Export this module/);
  const rows = panel.getByLabel("IM2 checkpoint rows");
  const results = panel.locator("#im2-list");
  const message = panel.getByRole("status");
  const run = async (lines) => {
    await rows.fill(lines.join("\r\n"));
    await panel.getByRole("button", { name: "Review checkpoints", exact: true }).click();
  };
  const manual = page.getByLabel("Standard results");
  await manual.fill("G-CO.C.11 U D");
  const first = "IM2\t2026-12-01T23:59:59.999Z\tmodule-2-lesson-5\t1\t1";
  const miss = "IM2\t2026-12-02T00:00:00.000Z\tmodule-2-lesson-5\t2\t0";
  const late = "IM2\t2026-12-16T00:00:00.000Z\tmodule-2-lesson-5\t3\t1";
  const start = panel.getByLabel("Earlier IM2 cutoff (UTC)");
  const end = panel.getByLabel("Current IM2 cutoff (UTC)");
  await start.fill("2026-12-01");
  await end.fill("2026-12-01");
  await run([first]);
  assert.match(await message.innerText(), /earlier/i);
  await end.fill("2026-12-15");
  await run([late, miss, first, miss]);
  assert.match(await message.innerText(), /2 attempts.*1 duplicate.*1 after/);
  assert.match(await results.innerText(), /Rhombi and Squares.*Earlier.*Attempt 1 · Correct.*Current.*Attempt 2 · Not correct yet/s);
  assert.doesNotMatch(await results.innerText(), /Attempt 3/);
  assert.equal((await results.innerText()).match(/G-CO.C.11/g)?.length, 1);
  assert.equal(await results.locator('a[href="#prerequisites-552"]').count(), 1);
  assert.equal(await results.locator("select,button,input,textarea").count(), 0);
  assert.equal(await manual.inputValue(), "G-CO.C.11 U D");
  assert.equal(await page.locator("#standard-summary").innerText(), "");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await end.fill("2026-12-16");
  assert.equal(await results.innerText(), "");
  await run([late, miss, first]);
  assert.deepEqual(await results.locator("a").evaluateAll((links) => links.map((a) => a.hash)), [
    "#standard-IM2-G-CO.C.11", "#confirm-IM2.2.5",
  ]);
  await run([miss.replace("02T", "01T")]);
  assert.deepEqual(await results.locator("a").evaluateAll((links) => links.map((a) => a.hash)), [
    "#standard-IM2-G-CO.C.11",
  ]);
  for (const bad of [
    miss.replace("IM2", "IM3"), miss.replace("module-2", "module-22"),
    miss.replace("02T", "32T"), miss.replace("000Z", "000"),
    miss.replace("\t2\t", "\t0\t"), miss + "1", miss + "\tname",
    miss.replace("module-2-lesson-5", "<svg>"), miss.slice(0,-1) + "1",
  ]) {
    await run([miss, bad]);
    assert.match(await message.innerText(), /row 2/);
    assert.equal(await results.innerText(), "");
  }
  const questions = JSON.parse(readFileSync(new URL("../../../apps/integrated-math-2/curriculum/questions.json",import.meta.url),"utf8"));
  await run(Object.keys(questions).map(slug => miss.replace("module-2-lesson-5",slug)));
  assert.equal(await results.locator("article").count(), 96);
  const lesson = id => results.locator("article").filter({ hasText: "IM2 " + id + " ·" });
  assert.match(await lesson("5.2").innerText(), /Component links · [^\n]*F-TF\.A\.1/);
  assert.doesNotMatch(await lesson("5.2").innerText(), /Direct skill links/);
  assert.match(await lesson("8.2").innerText(), /Direct and component links · F-IF\.B\.4/);
  assert.equal((await lesson("8.2").innerText()).match(/F-IF\.B\.4/g)?.length, 1);
  assert.match(await lesson("12.3").innerText(), /Direct skill links · F-IF\.B\.4/);
  assert.match(await results.innerText(), /Earlier grades · [^\n]*8\.G\.B\.6/);
  assert.equal(await results.getByText(/No Common Core link/).count(), 1);
  assert.deepEqual(
    await results.locator("article").filter({ hasText: "No Common Core link" })
      .locator('a[href^="#mp-"]').evaluateAll(links => links.map(a => a.hash.slice(4)).sort()),
    ["IM2.1.5"],
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.doesNotMatch(await lesson("12.2").innerText(), /5 units left/);
  const shift = ["IM2","2026-12-02T00:00:00.000Z","module-12-lesson-2","1","0","specific","correct","none","2026-12-03T00:00:00.000Z","-"].join("\t");
  await run([shift]);
  assert.match(await results.innerText(), /5 units left.*both coordinates were −8.*vertical coordinate/);
  assert.match(await results.innerText(), /4 units left/);
  await run([shift.replace("02T","17T").replace("03T","18T")]);
  assert.doesNotMatch(await results.innerText(), /5 units left/);
  await panel.getByRole("button", {name:"Clear IM2 review"}).click();
  for(const field of [rows,start,end]) assert.equal(await field.inputValue(),"");
  assert.equal(await results.innerText(),"");
  assert.equal(await manual.inputValue(), "G-CO.C.11 U D");
});

test("trace one anonymous key across course records without moving a decision date", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Student progress");
  await page.fill("#standard-results", "HSF-IF.B.6 M D\nF-IF.B.4 U D\nA-REI.B.3 D M");
  await page.click("#progress");
  await page.click("#manual-review summary");
  await page.fill("#manual-earlier", "2025-12-02");
  await page.fill("#manual-current", "2026-01-15");
  await page.fill("#manual-key", "A_1");
  await page.click("#manual-prepare");
  const original = await page.inputValue("#manual-export");
  await page.getByText("Compare decisions across courses", { exact: true }).click();
  const panel = page.locator("#series-review");
  await panel.getByLabel("Expected student key").fill("A_1");
  await panel.getByLabel("First review date").fill("2026-04-30");
  await panel.getByLabel("Second review date").fill("2026-12-01");
  const scope = "F-IF.B.6 F-IF.B.4 A-REI.B.3 G-CO.D.13 7.SP.C.7a N-VM.C.11 F-BF.A.1c";
  await panel.getByLabel("Standards to compare").fill(scope);
  const put = (course, text) => panel.getByLabel(course + " reviewed decisions").fill(text);
  await put("IM1", original);
  await put(
    "IM2",
    [
      "A_1,2026-04-30,F-IF.B.6,D",
      "A_1,2026-02-21,F-IF.B.4,D",
      "A_1,2026-06-01,F-BF.A.1c,D",
      "A_1,2026-01-15,HSA-REI.B.3,M",
      "A_1,2026-12-01,7.SP.C.7a,D",
    ].join("\n"),
  );
  await put(
    "IM3",
    [
      "A_1,2026-10-01,F-IF.B.6,M",
      "A_1,2026-09-02,F-IF.B.4,M",
      "A_1,2026-05-01,HSF-IF.B.6,D",
      "A_1,2026-10-12,F-BF.A.1c,M",
    ].join("\n"),
  );
  const ap = [
    "A_1,2026-12-02,F-IF.B.4,D",
    "A_1,2026-11-01,HSF-IF.B.6,U",
    "A_1,2026-11-12,N-VM.C.11,M",
    "A_1,2026-11-20,F-IF.C.7a,D",
  ].join("\n");
  await put("AP Precalculus", ap);
  const review = () => tab("Compare course decisions");
  await review();
  const summary = panel.locator("#series-summary");
  const decision = panel.getByLabel("Combined decision rows");
  const report = await summary.innerText();
  assert.match(report, /F-IF\.B\.4\s+D → M/);
  assert.match(report, /F-IF\.B\.6\s+D → U/);
  assert.match(report, /A-REI\.B\.3\s+M → -/);
  assert.match(report, /G-CO\.D\.13\s+- → -/);
  assert.match(report, /1 gained · 0 to recheck/);
  assert.match(report, /Prior grade/);
  assert.match(report, /Number and Quantity \(\+\)/);
  assert.match(report, /IM2.*Component only/);
  assert.match(report, /No new decision/);
  assert.match(report, /APPC.*2026-11-01.*U/);
  assert.match(report, /IM1.*IM2.*2026-01-15.*M/);
  assert.match(
    await summary.locator('[data-shared-skill="39"]').innerText(),
    /IM2\.8\.2 partial operation/,
  );
  assert.match(
    await summary.locator('[data-shared-skill="780"]').innerText(),
    /IM2\.12\.9 partial operation.*IM3\.4\.1 direct/,
  );
  assert.doesNotMatch(report, /2026-12-02|F-IF\.C\.7a|A_1/);
  assert.match(await panel.innerText(), /1 duplicate.*2 outside/i);
  const sheet = summary.locator('[data-shared-skill="780"] a[href^="#prerequisites-"]');
  assert.equal(await sheet.getAttribute("rel"), "noopener noreferrer");
  const [copy] = await Promise.all([page.context().waitForEvent("page"), sheet.click()]);
  await copy.waitForLoadState();
  assert.equal(await copy.inputValue("#target"), "780");
  assert.match(await copy.innerText("#relation"), /32.*780/);
  await copy.close();
  const text = await decision.inputValue();
  assert.equal(text.split("\n").length, 16);
  assert.equal(text.split("\n").filter((line) => line.includes("A-REI.B.3\tM")).length, 1);
  assert.match(text, /A_1\t2026-11-01\tF-IF.B.6\tU/);
  assert.doesNotMatch(text, /2026-12-02|F-IF\.C\.7a|G-CO\.D\.13|2026-12-01\tA-REI/);
  assert.equal(await page.inputValue("#manual-export"), original);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await tab("Score comparison");
  await tab("Match dated records");
  await page.selectOption("#pick", "IM2 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  await page.fill("#work", text + "\nB,2026-09-02,F-IF.B.6,D\nC,2026-09-02,F-IF.B.6,D");
  const calc = async (date) => {
    await page.fill(
      "#scores",
      ["A_1", "B", "C"]
        .map((key, i) => [key, date, "IM2", "1.1", "Fall", "Functions", i ? 180 : 210].join(","))
        .join("\n"),
    );
    await tab("Calculate correlation");
    return page.locator("output").innerText();
  };
  assert.match(await calc("2026-11-01"), /2026-10-01.*3 pairs · Pearson r = 1.000/);
  assert.match(await calc("2026-11-02"), /1 excluded test .*2 pairs/);
});

test("reject ambiguity across course records and remove old results on changes", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(2500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Student progress");
  await page.click("#series-review summary");
  const panel = page.locator("#series-review");
  const review = () => tab("Compare course decisions");
  const results = panel.locator("#series-summary");
  const rows = panel.getByLabel("Combined decision rows");
  const inputs = {
    "Expected student key": "K",
    "First review date": "2025-10-01",
    "Second review date": "2026-11-01",
    "Standards to compare": "F-IF.B.6",
    "IM1 reviewed decisions": "K,2025-09-01,F-IF.B.6,M",
    "IM3 reviewed decisions": "K,2026-10-01,F-IF.B.6,D",
  };
  for (const [name, value] of Object.entries(inputs)) await panel.getByLabel(name).fill(value);
  for (const [label, value, message] of [
    ["IM3 reviewed decisions", "k,2028-12-01,F-IF.B.4,M", /key.*IM3.*1/i],
    ["IM3 reviewed decisions", "K,2025-09-01,HSF-IF.B.6,D", /conflict.*IM3.*1/i],
    ["IM3 reviewed decisions", "K,2026-02-29,F-IF.B.6,D", /IM3.*1/i],
    ["IM3 reviewed decisions", "K,2026-02-28,F-IF.B.7,M", /IM3.*1/i],
    ["IM3 reviewed decisions", "K,2026-02-28,F-IF.B.6,1", /IM3.*1/i],
    ["IM3 reviewed decisions", "IM2\t2026-07-01T00:00:00.000Z\tmodule-2-lesson-5\t1\t1", /IM3.*1/i],
    ["Expected student key", "", /key/i],
    ["Standards to compare", "F-IF.B.7", /listed standards/i],
    ["Standards to compare", "F-IF.B.6 HSF-IF.B.6", /duplicate/i],
    ["Standards to compare", "6.SP.B.5,6.SP.B.5c F-IF.B.6", /broader/i],
    ["Standards to compare", "G-CO.D.13", /no decisions/i],
    ["First review date", "2026-11-01", /date/i],
  ]) {
    await review();
    assert.match(await results.innerText(), /1 to recheck/);
    const field = panel.getByLabel(label);
    await field.fill(value);
    assert.equal(await results.textContent(), "");
    assert.equal(await rows.inputValue(), "");
    await review();
    assert.match(await panel.locator('[role="status"]').innerText(), message);
    assert.equal(await rows.inputValue(), "");
    assert.equal(await results.textContent(), "");
    await field.fill(inputs[label]);
  }
  await review();
  await tab("Clear course comparison");
  for (const field of await panel.locator("input:not([type=checkbox]),textarea").all())
    assert.equal(await field.inputValue(), "");
  assert.equal(await panel.locator("#series-include-parts").isChecked(), false);
  assert.equal(await panel.locator("#series-include-parts").isVisible(), false);
  assert.equal(await results.textContent(), "");
});

test("distinguish shared skills from whole standards across course records for every placement", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 980, height: 850 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const { skills, standards } = await page.evaluate(() =>
    JSON.parse(document.querySelector("#data").textContent),
  );
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  await page.fill("#series-key", "test");
  await page.fill("#series-first", "2025-05-30");
  await page.fill("#series-last", "2026-05-30");
  const decisions = standards.map((s) => s["Common Core"]);
  const panel = page.locator("#series-review");
  const all = new Set();
  for (const parents of [false, true]) {
    const codes = standards
      .filter((s) => Boolean(s["More specific codes"]) === parents)
      .map((s) => s["Common Core"]);
    await page.fill("#series-scope", codes.join(" "));
    for (const [i, source] of ["IM1", "IM2", "IM3", "APPC"].entries()) {
      await page.fill(
        "#series-" + source,
        decisions.map((code) => ["test", "2025-04-0" + (i + 1), code, "D"].join("\t")).join("\n"),
      );
    }
    await panel.getByRole("button", { name: "Compare course decisions" }).click();
    const seen = await panel
      .locator("[data-shared-skill]")
      .evaluateAll((nodes) =>
        nodes.map((node) => [
          node.dataset.standard,
          Number(node.dataset.sharedSkill),
          node.textContent,
          node.querySelector('a[href^="#shared-"]')?.hash,
        ]),
      );
    const expected = new Set();
    for (const r of skills) {
      const sources = new Set(
        r["All lessons and evidence status"].split(" | ").map((s) => s.split(".")[0]),
      );
      if (sources.size < 2) continue;
      for (const field of ["Direct Common Core", "Component Common Core"])
        for (const code of r[field].split(" | "))
          if (codes.includes(code)) expected.add(code + "|" + r["Review row"]);
    }
    assert.equal(seen.length, expected.size);
    for (const [code, n, text, hash] of seen) {
      assert.ok(expected.delete(code + "|" + n));
      all.add(n);
      const skill = skills[n - 1];
      assert.ok(text.includes(skill.Skill));
      assert.ok(text.includes(skill["Review status"]));
      const standard = standards.find((s) => s["Common Core"] === code);
      for (const source of ["IM1", "IM2", "IM3", "APPC"]) {
        const direct = standard[source + " direct rows"].split(" | ").includes(String(n));
        const component = standard[source + " component rows"].split(" | ").includes(String(n));
        assert.equal(
          text.includes(source + " · Component of the standard"),
          component,
          code + " " + n + " " + source,
        );
        assert.equal(
          text.includes(source + " · Direct standard link"),
          direct,
          code + " " + n + " " + source,
        );
      }
      assert.ok(text.includes("Skill status · " + skill["Review status"]));
      for (const placement of skill["All lessons and evidence status"].split(" | "))
        assert.ok(text.includes(placement.replaceAll("_", " ")), placement);
      assert.equal(hash, "#shared-" + n);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.equal(all.size, 106);
});

test("review IM1 practice without backdating help or giving credit for corrections", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM1 practice", { exact: true }).click({ timeout: 2000 });
  const panel = page.locator("#im1-review");
  assert.match(await panel.innerText(), /Checkpoint results.*Export this module/);
  const rows = panel.getByLabel("IM1 practice rows");
  const results = panel.locator("#im1-list");
  const message = panel.getByRole("status");
  const run = async (...lines) => {
    await rows.fill(lines.join("\r\n"));
    await panel.getByRole("button", { name: "Review practice", exact: true }).click();
  };
  const manual = page.getByLabel("Standard results");
  await manual.fill("F-IF.B.6 U D");
  const original =
    "IM1\t2026-12-01T23:59:59.999Z\tmodule-3-lesson-3\t1\tspecific\tassisted\tsolution";
  const later = "IM1\t2026-12-02T00:00:00.000Z\tmodule-3-lesson-3\t2\tgeneral\tcorrect\thint";
  const late = "IM1\t2026-12-16T00:00:00.000Z\tmodule-3-lesson-3\t3\tcorrect\tnone\tnone";
  const start = panel.getByLabel("Earlier IM1 cutoff (UTC)");
  const end = panel.getByLabel("Current IM1 cutoff (UTC)");
  await start.fill("2026-12-01");
  await end.fill("2026-12-01");
  await run(original);
  assert.match(await message.innerText(), /earlier/i);
  await end.fill("2026-12-15");
  for (const lesson of ["1-lesson-6","8-lesson-4"]) {
    const earlier = original.replace("3-lesson-3",lesson).replace("specific","general");
    await run(earlier);
    assert.match(await results.innerText(),/Earlier check of value only.*decimal/i);
    await run(earlier.replace("general","specific"));
    assert.doesNotMatch(await results.innerText(),/Earlier check of value only/);
  }
  const correct = late.replace("12-16", "12-14").replace("\t3\t", "\t1\t");
  for (const id of ["6-lesson-3", "7-lesson-5"]) {
    await run(correct.replace("3-lesson-3", id));
    assert.match(await results.innerText(), /Earlier check of value only.*reversing both endpoint types.*same count.*which integers/i);
    assert.equal(await results.locator("[data-step]").count(), 0);
  }
  const histogram = original.replace("3-lesson-3", "9-lesson-2");
  for (const record of [histogram.replace("solution", "none"), histogram.replace("specific", "general")]) {
    await run(record);
    assert.match(await results.innerText(), /Earlier check of value only.*4 ≤ x < 6.*1 ≤ L < 2.*which values/i);
  }
  for (const record of [correct.replace("3-lesson-3", "9-lesson-2"),
    histogram.replace("specific", "general").replace("solution", "none")]) {
    await run(record);
    assert.doesNotMatch(await results.innerText(), /Earlier check of value only/);
    assert.match(await results.innerText(), /IM1 9\.2/);
  }
  const rotation = original.replace("3-lesson-3", "13-lesson-3");
  await run(rotation);
  assert.match(await results.innerText(), /Earlier check of value only.*half turn.*reflection.*−8.*quarter turn/i);
  await run(rotation.replace("solution","none"));
  assert.doesNotMatch(await results.innerText(), /Earlier check of value only/);
  await run(original.replace("3-lesson-3", "8-lesson-5"));
  assert.match(await results.innerText(), /Earlier check of value only.*fourth power.*sign of the common ratio/i);
  await run(correct.replace("3-lesson-3", "8-lesson-5"));
  assert.doesNotMatch(await results.innerText(), /Earlier check of value only/);
  const miss = later.replace("\t2\t", "\t1\t");
  await run(miss.replace("3-lesson-3", "6-lesson-3"));
  assert.match(await results.innerText(), /3 ≤ x < 7.*3 ≤ x < 6\.5/s);
  await run(miss.replace("3-lesson-3", "4-lesson-2").replace("general", "specific"));
  assert.match(await results.innerText(), /sign and order.*slope calculation.*y decreases by 15/s);
  await run(late.replace("12-16","12-14").replace("3-lesson-3","11-lesson-8").replace("\t3\t","\t1\t"));
  assert.match(await results.innerText(),/Earlier check of value only.*two significant digits/i);
  await run(later, late, original, later);
  assert.doesNotMatch(await results.innerText(),/Earlier check of value only/);
  assert.match(await message.innerText(), /2 attempts.*1 duplicate.*1 after/);
  assert.match(
    await results.innerText(),
    /Earlier.*Attempt 1.*Not correct yet.*specific.*Earlier step.*Correct after a hint.*Retry problem.*solution.*Current.*Attempt 2.*Not correct yet.*general.*Earlier step.*Correct before a hint.*Retry problem.*hint given/s,
  );
  assert.doesNotMatch(await results.innerText(), /Attempt 3|\/1/);
  assert.match(await results.innerText(), /F-IF.B.6/);
  assert.match(await panel.innerText(), /Only the first answer has a date/);
  assert.equal(await results.locator("select,button,input,textarea").count(), 0);
  assert.equal(await page.locator("#standard-summary").innerText(), "");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await end.fill("2026-12-16");
  assert.equal(await results.innerText(), "");
  await run(late);
  assert.match(await results.innerText(), /Attempt 3.*Correct/s);
  assert.doesNotMatch(await results.innerText(), /Earlier step|Retry problem/);
  for (const bad of [
    original.replace("IM1", "IM2"),
    original.replace("module-3", "module-23"),
    original.replace("01T", "33T"),
    original.replace("\t1\t", "\t0\t"),
    original.replace("specific", "correct"),
    original.replace("specific", "other"),
    original.replace("assisted", "none"),
    original.replace("assisted", "hint"),
    original.replace("solution", "<svg>"),
    original + "\tname",
    original.replace("solution", "correct"),
  ]) {
    await run(original, bad);
    assert.match(await message.innerText(), /row 2/);
    assert.equal(await results.innerText(), "");
  }
  const questions = JSON.parse(
    readFileSync(
      new URL("../../../apps/integrated-math-1/curriculum/lesson-practice.json", import.meta.url),
      "utf8",
    ),
  );
  await run(...Object.keys(questions).map((slug) => original.replace("module-3-lesson-3", slug)));
  assert.equal(await results.locator("article").count(), 93);
  const exponential = results.locator("article").filter({ hasText: "IM1 8.3 ·" });
  assert.match(await exponential.innerText(), /Component links · [^\n]*F-LE\.A\.1c/);
  assert.doesNotMatch(await exponential.innerText(), /Direct skill links · [^\n]*F-LE\.A\.1c/);
  assert.match(await results.innerText(), /Earlier grades · [^\n]*6\.EE\.A\.1/);
  assert.equal(await results.getByText(/No Common Core link/).count(), 4);
  assert.deepEqual(
    await results.locator("article").filter({ hasText: "No Common Core link" })
      .locator('a[href^="#mp-"]').evaluateAll(links => links.map(a => a.hash.slice(4)).sort()),
    ["IM1.10.1", "IM1.12.2", "IM1.12.3", "IM1.13.5"],
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await panel.getByRole("button", { name: "Clear IM1 review" }).click();
  for (const field of [rows, start, end]) assert.equal(await field.inputValue(), "");
  assert.equal(await results.innerText(), "");
  assert.equal(await manual.inputValue(), "F-IF.B.6 U D");
});

test("review AP Precalculus grades only after the latest grade and the submission", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review AP Precalculus grades", { exact: true }).click({ timeout: 2000 });
  const panel = page.locator("#appc-review");
  const rows = panel.getByLabel("AP Precalculus grade rows");
  const results = panel.locator("#appc-list");
  const message = panel.getByRole("status");
  const earlier = panel.getByLabel("Earlier AP cutoff (UTC)");
  const current = panel.getByLabel("Current AP cutoff (UTC)");
  const manual = page.getByLabel("Standard results");
  const run = async (...data) => {
    await rows.fill(data.join("\r\n"));
    await panel.getByRole("button", { name: "Review grades", exact: true }).click();
  };
  const first =
    "APPC\t1.6\t4\tIndependent Practice\t2026-12-01T12:00:00.000Z\t2026-12-01T23:59:59.999Z\t2\t2";
  const revised = first.replace("01T23:59:59.999", "02T00:00:00.000").replace("\t2\t2", "\t1.5\t2");
  const guided = first.replace("Independent", "Guided").replace("\t2\t2", "\t0\t2");
  const exit = first.replace("Independent Practice", "Reflection");
  await manual.fill("F-IF.B.4 U D");
  await earlier.fill("2026-12-01");
  await current.fill("2026-12-01");
  await run(first);
  assert.match(await message.innerText(), /earlier/i);
  await current.fill("2026-12-15");
  await run();
  assert.match(await message.innerText(), /Paste/);
  await run(revised, first, guided, exit, revised);
  assert.match(await message.innerText(), /3 grades.*1 duplicate.*1 replaced.*0 after/);
  assert.match(
    await results.innerText(),
    /APPC-1.6.A.*Describe end behaviors of polynomial functions/s,
  );
  assert.match(await results.innerText(), /Component.*F-IF.C.7c/);
  const grades = results.locator("li");
  assert.equal(await grades.count(), 3);
  assert.match(
    await grades.filter({ hasText: "Independent Practice" }).innerText(),
    /Current.*Version 4.*Partly correct.*Submitted.*12-01T12.*Last graded.*12-02T00/s,
  );
  assert.match(await grades.filter({ hasText: "Guided Practice" }).innerText(), /Earlier.*Not correct yet/);
  assert.match(await grades.filter({ hasText: "Reflection" }).innerText(), /Earlier.*Correct/);
  assert.equal(await results.locator("select,input,button,textarea").count(), 0);
  assert.equal(await page.locator("#standard-summary").innerText(), "");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const after = revised.replace("02T00", "16T00");
  await run(first, revised, after);
  assert.match(await message.innerText(), /0 grades.*2 replaced.*1 after/);
  assert.equal(await results.innerText(), "");
  await run(after, first);
  assert.equal(await results.innerText(), "");
  for (const bad of [
    first.replace("APPC", "IM1"),
    first.replace("1.6", "1.15"),
    first.replace("1.6", "4.99"),
    first.replace("\t4\t", "\t3\t"),
    first.replace("Practice", "Quiz"),
    first.replace("01T12", "02T12"),
    first.replace("01T12", "31T12"),
    first.replace("01T23", "32T23"),
    first.replace(".999Z", "Z"),
    first.replace("\t2\t2", "\t2.1\t2"),
    first.replace("\t2\t2", "\t-1\t2"),
    first.replace("\t2\t2", "\t0\t0"),
    first.replace("\t2\t2", "\t\t2"),
    first.replace("\t2\t2", "\tInfinity\tInfinity"),
    first + "\tname",
    first.replace("\t2\t2", "\t1\t2"),
  ]) {
    await run(first, bad);
    assert.match(await message.innerText(), /row 2/);
    assert.equal(await results.innerText(), "");
  }
  const lines = [];
  for (const [unit, n] of [14, 15, 15, 14].entries()) {
    for (let i = 1; i <= n; i++) {
      const topic = String(unit + 1) + "." + i;
      const source = readFileSync(
        new URL(
          "../../../apps/pre-calculus/curriculum/topics/unit-" +
            (unit + 1) +
            "-topic-" +
            topic +
            ".md",
          import.meta.url,
        ),
        "utf8",
      );
      const version = source.match(/Use these answers only for \[Version (\d+)\]/)[1];
      for (const grade of [guided, first, exit])
        lines.push(grade.replace("1.6\t4", topic + "\t" + version));
    }
  }
  await run(...lines);
  assert.equal(await results.locator("article").count(), 58);
  assert.equal(await grades.count(), 174);
  assert.equal(new Set((await results.innerText()).match(/APPC-\d\.\d+\.[A-Z]/g)).size, 90);
  assert.equal(await results.getByText(/No Common Core link/).count(), 5);
  assert.deepEqual(
    await results.locator("article").filter({ hasText: "No Common Core link" })
      .locator('a[href^="#mp-"]').evaluateAll(links => links.map(a => a.hash.slice(4)).sort()),
    ["APPC.3.13", "APPC.3.14", "APPC.4.1", "APPC.4.4", "APPC.4.7"],
  );
  const combined = results.locator("article").filter({ hasText: "APPC-2.13.A" });
  assert.match(await combined.innerText(), /Verify the combined evidence before credit/);
  assert.match(await combined.locator('a[href="#prerequisites-905"]').innerText(), /equations/);
  assert.match(await combined.locator('a[href="#prerequisites-906"]').innerText(), /inequalities/);
  const vectors = results.locator("article").filter({ hasText: "APPC-4.8.D" });
  assert.match(await vectors.innerText(), /Problem 4.*alternative triangle method/s);
  assert.match(await vectors.locator('a[href="#prerequisites-934"]').innerText(), /angle/);
  assert.match(await vectors.locator('a[href="#prerequisites-935"]').innerText(), /components/);
  assert.equal(await results.locator('a[href^="#prerequisites-"]').count(), 4);
  assert.equal(await results.getByText(/^Independent Practice · /).count(), 90);
  for (const id of ["905", "906", "934", "935"]) {
    const link = results.locator('a[href="#prerequisites-' + id + '"]');
    const [sheet] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
    await sheet.locator("#target").waitFor({ timeout: 5000 });
    assert.equal(await sheet.inputValue("#target"), id);
    const earlier = {
      905: [802, 803, 804, 807],
      906: [795, 801, 895, 905],
      934: [436, 583, 935],
      935: [492, 571, 851],
    };
    assert.deepEqual(
      await sheet
        .locator("[data-check]")
        .evaluateAll((items) => items.map((el) => Number(el.dataset.check))),
      earlier[id],
    );
    assert.match(await sheet.innerText("#relation"), /Optional method/);
    if (id === "935") {
      assert.match(await sheet.innerText("#return > p"), /counterclockwise/);
      await sheet.selectOption("#component", "entry");
      assert.match(await sheet.innerText("#return > p"), /counterclockwise/);
    }
    if (id === "934") {
      await sheet.click("#showKey");
      assert.match(await sheet.innerText('[data-check="935"] .key'), /\(8, 6\).*10/);
      await sheet.click("#showKey");
    }
    if (id === "906" || id === "934") {
      const step = id === "906" ? "905" : "935";
      const question = await sheet.innerText("#return > p");
      await sheet.click('[data-earlier="' + step + '"]');
      assert.equal(await sheet.inputValue("#target"), step);
      await sheet.click("[data-return]");
      assert.equal(await sheet.inputValue("#component"), "return");
      assert.equal(await sheet.innerText("#return > p"), question);
    }
    assert.equal(await sheet.locator(".key:visible").count(), 0);
    await sheet.close();
    assert.equal(await grades.count(), 174);
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await current.fill("2026-12-16");
  assert.equal(await results.innerText(), "");
  await run(after);
  assert.match(await results.innerText(), /Partly correct/);
  await panel.getByRole("button", { name: "Clear AP review" }).click();
  for (const field of [earlier, current, rows]) assert.equal(await field.inputValue(), "");
  assert.equal(await results.innerText(), "");
  assert.equal(await manual.inputValue(), "F-IF.B.4 U D");
});

test("follow explicit AP recommendations across lessons without transferring credit", async (t) => {
  const { writtenChecks, phaseTitleFor } =
    await import("../../../apps/pre-calculus/lib/written-checks.ts");
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(url.href);
  const db = JSON.parse(await page.locator("#data").textContent());
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#appc-review");
  await panel.locator("summary").first().click();
  await panel.locator("#appc-earlier").fill("2026-12-01");
  await panel.locator("#appc-current").fill("2026-12-20");
  const results = panel.locator("#appc-list");
  const run = async (...lines) => {
    await panel.locator("#appc-evidence").fill(lines.join("\n"));
    await panel.getByRole("button", { name: "Review grades" }).click();
  };
  const line = (topic, version, phase, choice) =>
    [
      "APPC",
      topic,
      version,
      phase,
      "2026-12-02T00:00:00.000Z",
      "2026-12-03T00:00:00.000Z",
      "1",
      "2",
      choice,
    ].join("\t");
  const lines = Object.entries(writtenChecks).map(([topic, c]) =>
    line(topic, c.version, phaseTitleFor(c.target), c.title),
  );
  assert.equal(lines.length, 57);
  await run(...lines);
  const suggestions = results.locator("[data-recommendation]");
  assert.equal(await suggestions.count(), 57, await panel.getByRole("status").innerText());
  const required = await page.evaluate(() =>
    prerequisiteLinks.map(([from, to]) => from + ">" + to),
  );
  assert.equal(await suggestions.locator("a[data-return-task]").count(), 57);
  await suggestions.evaluateAll((items) => {
    for (const item of items) {
      const target = [...item.querySelectorAll('a[href^="#skills-"]')].at(-1).hash.slice(8);
      const retry = item.querySelector("[data-return-task]");
      if (retry.hash !== "#return-" + target || (!sharedIds.includes(target) && !entryWorksheet(target)))
        throw Error("Wrong return task for " + item.dataset.recommendation);
    }
  });
  const support = new Set();
  const rendered = await suggestions.evaluateAll((items) =>
    items.map((item) => ({
      topic: item.dataset.recommendation,
      text: item.innerText,
      links: Array.from(item.querySelectorAll('a[href^="#skills-"]'), (a) => [a.getAttribute("href"), a.innerText]),
      shared: Array.from(item.querySelectorAll('a[href^="#shared-"]'), (a) => a.hash),
    })),
  );
  for (const { topic, text, links, shared } of rendered) {
    assert.deepEqual(shared, links.flatMap(([href]) => {
      const id = href.slice(8);
      const placements = db.skills[Number(id) - 1]["All lessons and evidence status"].split(" | ");
      return new Set(placements.map((v) => v.split(".")[0])).size > 1 ? ["#shared-" + id] : [];
    }), topic);
    const c = writtenChecks[topic];
    assert.ok(
      text.includes(c.title) && text.includes(c.target) && text.includes(c.earlierLesson),
      topic,
    );
    assert.ok(links.length >= 1, topic);
    for (const [href, label] of links) {
      assert.match(href, /^#skills-[1-9]\d*$/);
      const skill = db.skills[Number(href.split("-")[1]) - 1];
      assert.ok(label.includes(skill.Skill), topic);
    }
    const target = Number(links.at(-1)[0].slice(8));
    assert.ok(
      db.lessons
        .find((r) => r.Lesson === "APPC." + topic)
        ["Skill rows"].split(" | ")
        .includes(String(target)),
      topic + " target",
    );
    const prior = c.earlierLesson
      .replace(/Integrated Math (\d), Lesson /, "IM$1.")
      .replace("AP Precalculus, Topic ", "APPC.");
    if (links.length === 2) {
      const n = Number(links[0][0].slice(8));
      const priorId = db.skills[n - 1]["Skill ID"];
      const targetSkill = db.skills[target - 1];
      const pair = n + ">" + target;
      const draft = targetSkill["Draft skill support"].split(" | ").includes(priorId);
      assert.notEqual(draft, required.includes(pair), topic + " requires one graph relation");
      if (draft) {
        support.add(pair);
        assert.ok(targetSkill["Conditional check rows"].split(" | ").includes(String(n)), topic);
      }
      assert.notEqual(n, target);
      assert.ok(
        db.lessons
          .find((r) => r.Lesson === prior)
          ?.["Skill rows"].split(" | ")
          .includes(String(n)),
        topic + " prior " + prior,
      );
    }
  }
  assert.equal(support.size, 46);
  assert.ok(db.skills[842]["Support first taught later"].includes("APPC.2.7"));
  assert.ok(
    db.skills[878]["Draft skill support"].split(" | ").includes(db.skills[809]["Skill ID"]),
  );
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const sample = lines.find((l) => l.startsWith("APPC\t4.6\t"));
  await run(sample);
  const laterSubmission = sample.split("\t").slice(0, 8);
  laterSubmission[4] = laterSubmission[5] = "2026-12-21T00:00:00.000Z";
  laterSubmission[6] = laterSubmission[7];
  await run(sample, laterSubmission.join("\t"));
  assert.equal(await suggestions.count(), 1, "A future submission cannot erase an earlier recommendation.");
  await panel.locator("#appc-current").fill("2026-12-21");
  await run(laterSubmission.join("\t"), sample);
  assert.equal(await suggestions.count(), 0);
  await panel.locator("#appc-current").fill("2026-12-20");
  await run(sample);
  const earlier = results.locator('a[href="#skills-692"]');
  assert.equal(await earlier.count(), 1);
  const [graph] = await Promise.all([page.waitForEvent("popup"), earlier.click()]);
  await graph.waitForLoadState();
  assert.match(await graph.locator("#list").innerText(), /692 · 11g/);
  await graph.close();
  const [retry] = await Promise.all([
    page.waitForEvent("popup"),
    suggestions.locator("a[data-return-task]").press("Enter"),
  ]);
  await retry.waitForLoadState();
  assert.equal(await retry.inputValue("#target"), await suggestions.locator("a[data-return-task]").getAttribute("data-return-task"));
  assert.equal(await retry.inputValue("#component"), "return");
  assert.equal(await retry.locator(".key:visible").count(), 0);
  await retry.selectOption("#component", "confirm");
  assert.equal(await retry.inputValue("#component"), "confirm");
  await retry.close();
  const base = sample.split("\t").slice(0, 8).join("\t");
  for (const other of [
    base.replace("03T", "04T"),
    base.replace("02T", "03T"),
    base.replace("03T", "23T"),
  ]) {
    await run(other, sample);
    assert.equal(await suggestions.count(), 0);
  }
  for (const bad of [
    sample.replace("Independent", "Guided"),
    sample.replace("\t1\t2", "\t2\t2"),
    sample + "!",
    base + "\t",
    base + "\tzeros",
    sample.replace("4.6", "4.7"),
  ]) {
    await run(bad);
    assert.match(await panel.getByRole("status").innerText(), /row 1/);
    assert.equal(await results.innerText(), "");
  }
  for (const choice of ["restrictions", "cancellation", "zeros"]) {
    await run(line("1.8", 3, "Independent Practice", choice));
    assert.equal(await suggestions.count(), 1);
    assert.match(await suggestions.innerText(), /Problem 2/);
    assert.match(await suggestions.innerText(), /Integrated Math 3/);
  }
  await run(base);
  assert.equal(await suggestions.count(), 0);
  assert.equal(await page.locator("#standard-summary").innerText(), "");
});

test("keep one temporary review key across the four courses and clear the student before switching", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3500);
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(url.href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const handoff = page.locator("p").filter({hasText:/before you archive a class/i});
  assert.equal(await handoff.count(), 1);
  assert.ok(await handoff.isVisible());
  assert.match(await handoff.innerText(), /remove a student.*access.*school.*fresh independent check/i);
  const key = page.getByLabel("Review key for all courses (optional)", { exact: true });
  const cases = {
    im1: "IM1\t2026-12-01T23:59:59.999Z\tmodule-3-lesson-3\t1\tspecific\tassisted\tsolution",
    im2: "IM2\t2026-12-01T23:59:59.999Z\tmodule-2-lesson-5\t1\t1",
    im3: "2026-12-01T23:59:59.999Z\t1.5\t8\t1\t7\t7\tN-CN.C.7\tdirect\t0",
    appc: "APPC\t1.8\t3\tIndependent Practice\t2026-12-01T12:00:00.000Z\t2026-12-01T23:59:59.999Z\t1\t2\tzeros",
    transfer: "APPC\ttransfer.v1\t2026-12-02T00:00:00.000Z\t870\t1\t4\t5\tconstant",
  };
  const prefix = "@A_12\t";
  for (const [course, row] of Object.entries(cases)) {
    const panel = page.locator("#" + course + "-review");
    await panel.locator("summary").first().click();
    assert.match(await panel.locator("p").first().innerText(), /\bExport\b/, course);
    const at = (id) => page.locator("#" + course + "-" + id);
    await at("earlier").fill("2026-12-01");
    await at("current").fill("2026-12-15");
    const run = async (text) => {
      await at("evidence").fill(text);
      await panel.locator('button[type="submit"]').click();
    };
    const list = at(course === "im3" ? "review-list" : "list");
    if (course === "im1") {
      await run(prefix + row);
      assert.match(await at("message").innerText(), /review key/i);
      await key.fill("A Name");
      await run(row);
      assert.match(await at("message").innerText(), /review key/i);
      await key.fill("A_12");
    }
    await run(prefix + row);
    assert.ok(
      (await list.innerText()).length > 20,
      course + " " + (await at("message").innerText()),
    );
    assert.equal(await key.evaluate((field) => field.readOnly), true);
    if (course === "appc") assert.equal(await list.locator("[data-recommendation]").count(), 1);
    if (course === "im3") {
      assert.equal(await at("key").inputValue(), "A_12");
      await page.click("#im3-prepare");
      assert.match(await at("export").inputValue(), /^A_12\t/);
      await at("use").click();
      assert.match(await page.locator("#standard-summary").innerText(), /IM3/);
    }
    for (const wrong of [row, "@a_12\t" + row, "@B\t" + row, "@\t" + row]) {
      await run(prefix + row + "\n" + wrong);
      assert.match(await at("message").innerText(), /review key.*row 2/i);
      assert.equal(await list.innerText(), "");
      if (course === "im3") {
        assert.equal(await at("export").inputValue(), "");
        assert.equal(await page.locator("#standard-summary").innerText(), "");
      }
    }
    await run(prefix + row);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      course,
    );
  }
  await page.locator("#standard-results").fill("F-IF.B.4 D M");
  await page.locator("#progress").click();
  await page.locator("#manual-review summary").click();
  for (const name of ["manual", "series", "im3"]) {
    const alias = page.locator("#" + name + "-key");
    assert.equal(await alias.inputValue(), "A_12");
    assert.ok(await alias.evaluate((el) => el.readOnly));
  }
  await page.locator("#manual-earlier").fill("2026-12-01");
  await page.locator("#manual-current").fill("2026-12-15");
  await page.click("#manual-prepare");
  assert.match(await page.locator("#manual-export").inputValue(), /^A_12\t/);
  assert.equal(page.url(), url.href);
  await page.getByRole("button", { name: "Clear student work", exact: true }).click();
  assert.equal(await key.inputValue(), "");
  assert.equal(await key.evaluate((el) => el.readOnly), false);
  for (const course of Object.keys(cases))
    assert.equal(await page.locator("#" + course + "-evidence").inputValue(), "");
  assert.equal(await page.locator("#manual-export").inputValue(), "");
  assert.equal(await page.locator("#im3-export").inputValue(), "");
  assert.equal(await page.locator("#standard-summary").innerText(), "");
  await key.fill("B");
  assert.equal(await page.locator("#series-key").inputValue(), "B");
});

test("check each operation on fresh within-course problems before inferring an earlier skill", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Prerequisites", exact: true }).click();
  const { entry, tasks, local, independent } = await page.evaluate(() => {
    const course = (n) =>
      db.skills.find((r) => r["Review row"] === String(n))["First lesson"].split(".")[0];
    const local = prerequisiteLinks.filter(
      ([s, d, , status]) => status === "draft" && course(s) === course(d),
    );
    return { entry: entryTasks, tasks: prerequisiteTasks, local, independent: independentQuestions };
  });
  assert.equal(local.length, 72);
  for (const [s, d] of local) {
    const earlier = tasks[s].slice(0, 2);
    const retry = independent[d]?.[1] ?? tasks[d].slice(-2);
    assert.equal(new Set([earlier[0], (independent[d]?.[0] ?? entry[d])[0], retry[0]]).size, 3);
    assert.notEqual(earlier[1], retry[1]);
  }
  // The IM1 5.1 assessment and the earlier line must stay independent.
  assert.doesNotMatch(tasks[107][0], /−2, 9.*4, −3/);
  assert.match(tasks[106][1], /b = 7/);
  assert.match(tasks[107][1], /−3\/2.*b = 4/);
  for (const problem of [tasks[132], entry[132]]) assert.match(problem[0], /slope-intercept/);
  for (const [problem, percent] of [
    [tasks[407], 25],
    [entry[407], 40],
  ]) {
    assert.match(problem[0], /row total/);
    assert.ok(problem[1].includes(percent + "% of all"));
  }
  assert.match(tasks[481][1], /vertical.*undefined/i);
  assert.match(entry[481][1], /horizontal.*zero/i);
  assert.match(tasks[512][1], /△LMN ≅ △PQR/);
  assert.doesNotMatch(tasks[511].at(-2), /AB = AD/);
  assert.match(tasks[511].at(-1), /vertical angles/i);
  assert.match(tasks[511].at(-1), /flow proof/i);
  // Using a single distance divided by the final time must give a different rate.
  const [a, b, c, d] = tasks[735][0].match(/\d+/g).map(Number);
  assert.notEqual((c - a) / (d - b), c / d);
  assert.notEqual((c - a) / (d - b), a / b);
  assert.ok(tasks[735][1].includes((c - a) / (d - b) + " meters per second"));
  assert.doesNotMatch(tasks[656][0], /y > x − 2 and y ≤ −x \+ 4/);
  assert.match(tasks[656][1], /\(2, 3\).*included/);
  assert.match(tasks[656].at(-1), /strict|dashed|exclude/i);
  await page.selectOption("#target", "710");
  await page.selectOption("#component", "706");
  assert.match(await page.innerText("#relation"), /12.5.*Step 4.*Example 2/);
  assert.match(tasks[771][1], /multiplicity 2/);
  for (const problem of [tasks[904], entry[904]]) assert.match(problem[0], /domain.*range/i);
  for (const problem of [tasks[968], entry[968]]) {
    assert.match(problem[0], /unique/i);
    assert.match(problem[1], /determinant.*zero|zero.*determinant/i);
    assert.match(problem[1], /forward/i);
  }
  for (const id of ["511", "735", "771", "904", "968"]) {
    await page.selectOption("#target", id);
    await page.selectOption("#component", "return");
    assert.equal(await page.locator(".key:visible").count(), 0);
    await page.locator("#showKey").click();
    assert.equal(await page.locator("#return .key p").innerText(), tasks[id].at(-1));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("show the student practice title for the selected prerequisite only", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-117", import.meta.url).href);
  const lessons = {};
  for (const [course, app, suffix] of [
    ["IM1", "integrated-math-1", "-1-5"],
    ["IM1", "integrated-math-1", "-6-9"],
    ["IM1", "integrated-math-1", "-10-14"],
    ["IM2", "integrated-math-2", ""],
    ["IM3", "math", ""],
    ["APPC", "pre-calculus", ""],
  ]) {
    const { lessonChecks } = await import("../../../apps/" + app + "/lib/lesson-checks" + suffix + ".ts");
    for (const [key, checks] of Object.entries(lessonChecks)) {
      const lesson = course + "." + key.match(/\d+/g).join(".");
      assert.ok(!lessons[lesson]);
      lessons[lesson] = checks;
    }
  }
  const links = await page.evaluate(() => prerequisiteLinks.map(([s, d]) => [
    s, d, db.skills[d - 1]["First lesson"], db.skills[s - 1]["All lessons and evidence status"]
  ]));
  assert.equal(links.length, 139);
  const seen = new Set();
  for (const [s, d, first, placements] of links) {
    const lesson = s === 246 && d === 655 ? "IM2.9.5" :
      s === 8 && d === 690 ? "IM2.11.3" :
      s === 879 && d === 880 ? "APPC.1.8" :
      s === 911 && d === 913 ? "APPC.3.3" : first;
    await page.selectOption("#target", String(d));
    await page.selectOption("#component", "entry");
    assert.equal(await page.locator("#relation [data-practice]").count(), 0);
    await page.selectOption("#component", String(s));
    const label = await page.locator("#relation [data-practice]").allTextContents();
    assert.equal(label.length, 1, s + " → " + d);
    const check = lessons[lesson].find((c) =>
      label[0] === lesson.replace(".", " ") + " · " + c.title);
    assert.ok(check, label[0]);
    assert.ok(!seen.has(check), label[0]);
    seen.add(check);
    const prior = check.earlierLesson.startsWith("This lesson") ? lesson : check.earlierLesson
      .replace(/^Integrated Math (\d), Lesson /, "IM$1.")
      .replace("AP Precalculus, Topic ", "APPC.");
    assert.ok(placements.split(" | ").some((p) => p.startsWith(prior + " ")), label[0] + " / " + prior);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.doesNotMatch(await page.locator("#sheet").innerText(), /Optional practice/);
    if (d === 224) {
      assert.equal(check, lessons["IM1.6.5"][0]);
      const minimum = lessons["IM1.6.5"][4];
      assert.match(minimum.title,/minimum/i);
      assert.ok((await page.innerText("#relation")).includes("IM1 6.5 · " + minimum.title));
    }
    if (d === 904) assert.ok((await page.innerText("#relation")).includes(lessons["APPC.2.13"][0].title));
  }
  await page.selectOption("#target", "954");
  await page.selectOption("#component", "8");
  assert.equal(await page.locator("#relation [data-practice]").count(), 0);
});

test("choose the actual earlier question for every IM1 and IM2 miss without inferring mastery", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const data = JSON.parse(await page.locator("#data").textContent());
  const skills = new Map(data.skills.map((s) => [s["Skill ID"], s]));
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const key = page.locator("#review-key");
  await key.fill("example");
  let matched = 0, local = 0;
  for (const [course, file] of [[1, "lesson-practice"], [2, "checkpoint-review"]]) {
    const bank = JSON.parse(readFileSync(new URL(
      "../../../apps/integrated-math-" + course + "/curriculum/" + file + ".json", import.meta.url), "utf8"));
    const panel = page.locator("#im" + course + "-review");
    await panel.locator("summary").click();
    await panel.locator('input[type="date"]').first().fill("2026-12-01");
    await panel.locator('input[type="date"]').last().fill("2026-12-15");
    const list = panel.locator("#im" + course + "-list");
    const run = async (rows) => {
      await panel.locator("textarea").fill(rows.join("\n"));
      await panel.locator('button[type="submit"]').click();
    };
    const row = (slug, kind) => ["@example", "IM" + course, "2026-12-02T00:00:00.000Z",
      slug, "1", ...(course === 2 ? ["0"] : []), kind, "solution", "hint",
      "2026-12-02T00:01:00.000Z,2026-12-02T00:02:00.000Z", "2026-12-02T00:03:00.000Z"].join("\t");
    for (const kind of ["specific", "general"]) {
      await run(Object.keys(bank).map((slug) => row(slug, kind)));
      const notes = await list.locator("[data-step]").evaluateAll((elements) => elements.map((el) => ({
        worksheet: el.querySelector("[data-step-check]")?.hash, text: el.innerText, href: el.querySelector('a[href^="#skills-"]')?.getAttribute("href"),
        question: el.querySelector("q[data-follow-up]")?.textContent,
        shared: el.querySelector('a[href^="#shared-"]')?.hash,
      })));
      assert.equal(notes.length, Object.keys(bank).length);
      for (const [i, item] of Object.values(bank).entries()) {
        const guide = item.review ?? item;
        const check = kind === "general" ? guide : guide.specific;
        const { text, href } = notes[i];
        assert.ok(text.includes(check.title), check.title);
        assert.equal(notes[i].question, kind === "general" ? guide.step.prompt : check.prompt, check.title);
        if (course === 2 && kind === "general" &&
            ["module-11-lesson-1", "module-12-lesson-1"].includes(Object.keys(bank)[i])) {
          assert.match(notes[i].question, /coefficient/);
          assert.match(text, /This lesson/);
          assert.equal(href, undefined);
          assert.equal(notes[i].worksheet, undefined);
        }
        assert.match(text, /Teach the earlier step/);
        assert.match(text, /Finish the retry problem/);
        if (check.skillId) {
          const skill = skills.get(check.skillId);
          assert.equal(href, "#skills-" + skill["Review row"]);
          const courses = new Set(skill["All lessons and evidence status"].split(" | ").map((v) => v.split(".")[0]));
          assert.equal(notes[i].shared, courses.size > 1 ? "#shared-" + skill["Review row"] : undefined);
          assert.equal(notes[i].worksheet, "#entry-" + skill["Review row"]);
          assert.ok(await page.evaluate((id) => entryWorksheet(id),skill["Review row"]), check.skillId);
          assert.ok(text.includes(skill.Skill));
          assert.ok(text.includes(skill["First lesson"].replace(".", " ")));
          matched++;
        } else {
          assert.equal(href, undefined);
          assert.equal(notes[i].shared, undefined);
          assert.equal(notes[i].worksheet, undefined);
          assert.ok(text.includes(check.source ?? "This lesson"));
          local++;
        }
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  assert.deepEqual([matched, local], [217, 161]);
  assert.equal(await page.locator("#standard-results").inputValue(), "");
  assert.equal(await page.locator("#standard-summary").innerText(), "");
});

test("teach the matching IM1 and IM2 step after a dated solution and keep the return target", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:360,height:800}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", {name:"Student progress",exact:true}).click();
  await page.fill("#review-key","example");
  const first = "2026-12-02T00:01:00.000Z", second = "2026-12-02T00:02:00.000Z";
  for (const course of ["IM1","IM2"]) {
    const at = (id) => page.locator("#"+course.toLowerCase()+"-"+id);
    await at("review").locator("summary").first().click();
    await at("earlier").fill("2026-12-01");
    await at("current").fill("2026-12-15");
    const run = async (text) => {
      await at("evidence").fill(text);
      await at("review").locator('button[type="submit"]').click();
      assert.equal(await at("list").locator("[data-step]").count(),1,text);
    };
    const teaching = at("list").locator('[data-step] a[href^="#teach-"]');
    const cases = course === "IM1" ? [
      ["1.5","general",4,10], ["1.5","specific",4,10], ["2.3","specific",15,17],
      ["3.2","specific",4,32], ["3.2","general",4,32],
    ] : [
      ["4.6","specific",578,579], ["7.6","general",1012,630], ["7.6","specific",1012,630],
      ["9.4","specific",230,655], ["9.5","equation",246,655],
    ];
    for (const [lesson,kind,from,to] of cases) {
      const prefix = ["@example",course,"2026-12-02T00:00:00.000Z",
        "module-"+lesson.replace(".","-lesson-"),"1",...(course==="IM2"?["0"]:[]),kind].join("\t");
      const dated = prefix+"\tsolution\tnone\t"+[first,second]+"\t-";
      await run(dated);
      assert.equal(await teaching.count(),1,lesson+" "+kind);
      assert.equal(await teaching.getAttribute("href"),"#teach-"+to+"-"+from);
      const [copy] = await Promise.all([page.waitForEvent("popup"),teaching.click()]);
      await copy.waitForLoadState();
      assert.ok(await copy.locator("#guided-question").isVisible());
      assert.equal(await copy.locator(".key:visible").count(),0);
      assert.ok(!copy.url().includes("example"));
      if (from === 578) assert.match(await copy.innerText("#sheet ol"), /sine.*3\/5.*3 m/is);
      if (from === 15) assert.match(await copy.innerText("#sheet ol"), /divide both sides/i);
      await copy.click("#step-return");
      assert.equal(await copy.inputValue("#target"),String(to));
      assert.equal(await copy.inputValue("#component"),"return");
      await copy.close();
      assert.equal(await at("evidence").inputValue(),dated);
      for (const record of [prefix+"\tsolution\tnone", prefix+"\thint\tnone\t"+first+"\t-",
        dated+"\tpaper.v1\t2026-12-04T00:00:00.000Z\tindependent",
        dated.replace("\tnone\t","\tcorrect\t").slice(0,-1)+"2026-12-02T00:03:00.000Z"]) {
        await run(record);
        assert.equal(await teaching.count(),0,record);
      }
    }
  }
  assert.equal(await page.inputValue("#standard-results"),"");
});

test("use the step and retry separately and retire guidance after a later correction", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#im2-review");
  await panel.locator("summary").click();
  await page.locator("#im2-earlier").fill("2026-12-01");
  await page.locator("#im2-current").fill("2026-12-15");
  const list = page.locator("#im2-list");
  const run = async (...rows) => {
    await page.fill("#im2-evidence", rows.join("\n"));
    await panel.locator('button[type="submit"]').click();
  };
  const miss = "IM2\t2026-12-02T00:00:00.000Z\tmodule-12-lesson-5\t1\t0";
  const later = "IM2\t2026-12-03T00:00:00.000Z\tmodule-12-lesson-5\t2\t1";
  const firstTry = "2026-12-02T00:01:00.000Z";
  const secondTry = "2026-12-02T00:02:00.000Z";
  const thirdTry = "2026-12-02T00:03:00.000Z";
  const product = miss.replace("module-12-lesson-5", "module-7-lesson-6") +
    "\tproduct\tcorrect\tassisted\t2026-12-02T00:01:00.000Z\t2026-12-02T00:02:00.000Z,2026-12-02T00:03:00.000Z";
  await run(product);
  const branch = list.locator("[data-step]");
  assert.equal(await branch.count(), 1);
  const bank = JSON.parse(readFileSync(new URL(
    "../../../apps/integrated-math-2/curriculum/checkpoint-review.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(bank).filter((slug) => bank[slug].product), ["module-7-lesson-6"]);
  const check = bank["module-7-lesson-6"].product;
  assert.equal(check.wrong, 0.12);
  assert.equal(check.skillId, undefined);
  assert.equal(await branch.locator("strong").innerText(), check.title + " · " + check.source);
  assert.equal(await branch.locator("q[data-follow-up]").textContent(), check.prompt);
  assert.match(await branch.innerText(), /Check the target method.*Give a fresh target without a hint/s);
  assert.doesNotMatch(await branch.innerText(), /Count the overlap once/);
  assert.equal(await branch.locator("a, [data-im1-context]").count(), 0);
  assert.equal(await page.inputValue("#standard-results"), "");
  assert.equal(await page.innerText("#standard-summary"), "");
  const future = "IM2\t2026-12-16T00:00:00.000Z\tmodule-7-lesson-6\t3\t1";
  for (const lesson of ["4.2", "12.3", "12.4"]) {
    const slug = "module-" + lesson.replace(".", "-lesson-");
    const root = product.replace("module-7-lesson-6", slug).replace("product", "root");
    await run(root);
    assert.equal(await branch.count(), 1, slug);
    assert.equal(await branch.locator("strong").innerText(), bank[slug].root.title + " · " + bank[slug].root.source);
    assert.equal(await branch.locator("q[data-follow-up]").textContent(), bank[slug].root.prompt);
    assert.equal(await branch.locator("a, [data-im1-context]").count(), 0);
    assert.match(await list.innerText(), /requested root/);
    await run(root, later.replace("module-12-lesson-5", slug));
    assert.equal(await branch.count(), 0);
    assert.equal(await list.locator('a[href="#confirm-IM2.' + lesson + '"]').count(), 1);
    for (const wrong of [root.replace(slug, "module-12-lesson-5"), root.replace("\t0\troot", "\t1\troot")]) {
      await run(wrong);
      assert.match(await panel.getByRole("status").innerText(), /row 1/);
    }
  }
  const outer = product.replace("module-7-lesson-6", "module-12-lesson-9").replace("product", "outer");
  await run(outer);
  assert.equal(await branch.count(), 1, "Review the second function when the inner result was entered");
  const outerCheck = bank["module-12-lesson-9"].outer;
  assert.equal(await branch.locator("strong").innerText(), outerCheck.title);
  assert.equal(await branch.locator("q[data-follow-up]").textContent(), outerCheck.prompt);
  assert.equal(await branch.locator("[data-step-check]").getAttribute("href"), "#entry-32");
  assert.match(await list.innerText(), /outer function.*Correct before a hint.*Correct after a hint/s);
  assert.equal(await page.inputValue("#standard-results"), "");
  for (const wrong of [outer.replace("lesson-9", "lesson-8"), outer.replace("\t0\touter", "\t1\touter")]) {
    await run(wrong);
    assert.match(await panel.getByRole("status").innerText(), /row 1/);
  }
  await run(outer, later.replace("lesson-5", "lesson-9"));
  assert.equal(await branch.count(), 0);
  assert.equal(await list.locator('a[href="#confirm-IM2.12.9"]').count(), 1);
  const first = product.split("\tproduct")[0] + "\tspecific\tnone\tnone";
  await run(future, first);
  assert.equal(await branch.count(), 0);
  assert.equal(await list.locator('a[href^="#prerequisites-"], a[href^="#confirm-"]').count(), 0);
  assert.match(await list.innerText(), /Missing attempt/i);
  assert.doesNotMatch(await list.innerText(), /2026-12-16/);
  await run(future, first, product.replace("\t1\t0", "\t2\t0"));
  assert.doesNotMatch(await list.innerText(), /Missing attempt/i);
  assert.equal(await branch.locator("q[data-follow-up]").textContent(), check.prompt);
  await run(product, later.replace("module-12-lesson-5", "module-7-lesson-6"));
  assert.equal(await branch.count(), 0);
  for (const kind of ["general", "specific"]) {
    const overlap = miss.replace("module-12-lesson-5", "module-7-lesson-6") + "\t" + kind + "\thint\tnone\t" + firstTry + "\t-";
    await run(overlap);
    assert.equal(await branch.locator("[data-step-check]").getAttribute("href"), "#entry-1012");
    assert.match(await branch.innerText(), /IM2 7.2 .*unions and intersections/i);
    assert.match(await branch.innerText(), /IM2 7.6 .*Find the probability of either event or both/);
    assert.equal(await page.inputValue("#standard-results"), "");
    await run(overlap, later.replace("module-12-lesson-5", "module-7-lesson-6"));
    assert.equal(await branch.count(), 0);
  }
  for (const bad of [product.replace("lesson-6", "lesson-5"), product.replace("module-7-", "module-6-"),
    product.replace("\t0\tproduct", "\t1\tproduct"), product.replace("product", "Product")]) {
    await run(bad);
    assert.match(await panel.getByRole("status").innerText(), /row 1/);
    assert.equal(await list.innerText(), "");
  }
  const specific = [miss, "specific", "assisted", "correct", [firstTry, secondTry], thirdTry].join("\t");
  await run(specific);
  const note = list.locator("[data-step]");
  assert.equal(await note.count(), 1);
  assert.match(await note.innerText(), /Repeat the earlier step without a hint/);
  assert.match(await note.innerText(), /Confirm the target without help/);
  assert.equal(await note.locator("a").first().getAttribute("href"), "#skills-692");
  assert.match(await list.innerText(), /Not correct yet.*Correct after a hint.*Correct before a hint/s);
  assert.match(await panel.innerText(), /Only the checkpoint has a date/);
  await run(miss + "\tspecific\tcorrect\thint");
  assert.match(await list.innerText(), /Follow-up dates unavailable.*Correct before a hint.*Incorrect, hint given/s);
  assert.match(await note.innerText(), /Check the follow-up dates/);
  assert.doesNotMatch(await note.innerText(), /Check the target method|Finish the retry problem/);
  await run([miss, "general", "correct", "solution", firstTry, [secondTry, thirdTry]].join("\t"));
  assert.match(await note.innerText(), /Check the target method/);
  assert.equal(await note.locator("a").first().getAttribute("href"), "#skills-698");
  assert.doesNotMatch(await note.innerText(), /Teach the earlier step|Optional practice/);
  await run(miss + "\tspecific\tnone\tnone");
  assert.match(await note.innerText(), /Ask for the earlier step/);
  await run(miss + "\tspecific\thint\tnone\t" + firstTry + "\t-");
  assert.match(await note.innerText(), /another answer after the hint/);
  await run(later, specific);
  assert.equal(await note.count(), 0);
  assert.deepEqual(await list.locator("a").evaluateAll((links) => links.map((a) => a.hash)), [
    "#standard-IM2-A-SSE.A.2", "#standard-IM2-A-SSE.B.3b", "#standard-IM2-F-IF.C.8a",
    "#standard-IM2-A-REI.B.4a", "#standard-IM2-A-REI.B.4b", "#confirm-IM2.12.5",
  ]);
  await run(specific.replaceAll("02T","01T"));
  assert.equal(await note.count(), 0);
  await run(miss);
  assert.equal(await note.count(), 0);
  for (const bad of [later + "\tspecific\tnone\tnone", miss + "\tspecific\thint\tcorrect",
    miss + "\tgeneral\tnone\tassisted", miss + "\tspecific\tnone", miss + "\tother\tnone\tnone",
    miss + "\tspecific\tcorrect\t<script>", specific + "\tname"]) {
    await run(bad);
    assert.match(await panel.getByRole("status").innerText(), /row 1/);
    assert.equal(await list.innerText(), "");
  }
  await run(specific, miss);
  assert.match(await panel.getByRole("status").innerText(), /Conflicting/);
  await page.locator("#im1-review summary").click();
  await page.locator("#im1-earlier").fill("2026-12-01");
  await page.locator("#im1-current").fill("2026-12-15");
  await page.fill("#im1-evidence", product.replace("IM2", "IM1").replace("lesson-6", "lesson-5").replace("\t0\tproduct", "\tproduct"));
  await page.locator('#im1-review button[type="submit"]').click();
  assert.match(await page.innerText("#im1-message"), /row 1/);
  const undated = "IM1\t2026-12-02T00:00:00.000Z\tmodule-1-lesson-5\t1\tgeneral\tsolution\tnone";
  await page.fill("#im1-evidence", undated);
  await page.locator('#im1-review button[type="submit"]').click();
  assert.doesNotMatch(await page.locator("#im1-list [data-step]").innerText(), /Optional practice|Teach the earlier step/);
  await page.fill("#im1-evidence", undated + "\t" + [firstTry, secondTry] + "\t-");
  await page.locator('#im1-review button[type="submit"]').click();
  assert.match(await page.locator("#im1-list [data-step]").innerText(), /Optional practice.*Find the value inside the absolute value bars/s);
});

test("check all shared skills in three stages without credit for a narrower placement", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3000);
  const url = new URL("../../../outputs/hs-curriculum-review.html#shared-284", import.meta.url);
  await page.goto(url.href);
  assert.equal(await page.locator('nav [aria-pressed="true"]').innerText(), "Shared skills");
  assert.equal(await page.inputValue("#target"), "284");
  const rows = await page.evaluate(() => JSON.parse(document.querySelector("#data").textContent).skills);
  const shared = rows.filter((row) =>
    new Set(row["All lessons and evidence status"].split(" | ").map((lesson) => lesson.split(".")[0])).size > 1,
  );
  const ids = shared.map((r) => r["Review row"]);
  assert.equal(ids.length, 106);
  assert.deepEqual(await page.locator("#target option").evaluateAll((os) => os.map(o => o.value)), ids);
  const prompts = new Set();
  let placements = 0;
  for (const row of shared) {
    const id = row["Review row"];
    await page.selectOption("#target", id);
    assert.equal(await page.inputValue("#component"), "entry");
    const role = await page.innerText("#targetName");
    assert.equal(await page.innerText("#sheet h2"), "Shared skill · " + id);
    assert.ok(role.includes("Graph review"), id);
    assert.match(await page.innerText("#relation"), /without help/i);
    for (const placement of row["All lessons and evidence status"].split(" | ")) {
      placements++;
      assert.ok(role.includes(placement.replaceAll("_", " ")), placement);
    }
    assert.ok(role.includes(row.Skill));
    assert.ok(role.includes(row["Review status"]));
    assert.equal(await page.locator("#component option").count(), 3);
    const keys = new Set();
    for (const step of ["entry", "return", "confirm"]) {
      await page.selectOption("#component", step);
      assert.equal(await page.locator("#sheet article").count(), 1);
      assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
      const question = await page.innerText("#return > p");
      assert.ok(question.trim() && !question.includes("@") && !prompts.has(question), id);
      prompts.add(question);
      if (["37", "39", "40", "230", "284", "344", "850"].includes(id)) {
        const image = page.locator('#return svg[aria-label][role="img"]');
        assert.ok((await image.getAttribute("aria-label")).length > 28);
        assert.ok(await image.isVisible());
      }
      if (id === "413") assert.equal(await page.locator("#return table td").count(), 4);
      await page.locator("#showKey").click();
      const key = await page.locator(".key:visible p").innerText();
      assert.ok(key.trim() && !keys.has(key), id);
      keys.add(key);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      if (["344", "413", "850"].includes(id)) {
        await page.emulateMedia({ media: "print" });
        assert.equal(await page.locator(".key:visible, .tools:visible").count(), 0);
        assert.equal(await page.locator("#return:visible").count(), 1);
        await page.emulateMedia({ media: "screen" });
      }
    }
    assert.ok((await page.innerText("#next")).includes(row["Diagnostic check"]), id);
  }
  assert.equal(placements, 239);
  assert.equal(prompts.size, 318);
  await page.selectOption("#target", "780");
  assert.equal(await page.locator('#next a[href="#prerequisites-780"]').count(), 1);
  await page.selectOption("#target", "75");
  const parts = page.locator('#next a[href="#checks-75"]');
  const [component] = await Promise.all([page.waitForEvent("popup"), parts.click()]);
  await component.waitForLoadState();
  assert.equal(await component.inputValue("#target"), "75");
  assert.equal(await component.locator('nav [aria-pressed="true"]').innerText(), "Component checks");
  await component.close();
  await page.goto(url.href.replace("#shared-284", "?invalid#shared-1"));
  assert.equal(await page.locator('nav [aria-pressed="true"]').innerText(), "Overview");
});

test("guide rechecks after later decisions without converting a standard into a skill result", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  await page.click("#series-review summary");
  await page.fill("#series-key", "test");
  await page.fill("#series-first", "2025-05-30");
  await page.fill("#series-last", "2026-05-30");
  await page.fill("#series-scope", "F-IF.B.4");
  await page.fill("#series-IM1", "test,2025-05-29,F-IF.B.4,M");
  const run = async (records) => {
    await page.fill("#series-IM2", records);
    await page.getByRole("button", { name: "Compare course decisions" }).click();
    return page.locator("#series-summary [data-recheck]").innerText();
  };
  const later = "test,2026-04-03,F-IF.B.4,D";
  assert.match(await run(later), /later review.*developing/i);
  const target = page.locator('[data-shared-skill="39"] a[href="#shared-39"]');
  assert.equal(await target.getAttribute("rel"), "noopener noreferrer");
  const [copy] = await Promise.all([page.context().waitForEvent("page"), target.click()]);
  await copy.waitForLoadState();
  assert.equal(await copy.inputValue("#target"), "39");
  assert.equal(await copy.inputValue("#component"), "entry");
  assert.match(await copy.innerText("#targetName"), /IM2.8.2 partial operation/);
  assert.equal(await page.inputValue("#series-export"), "test\t2025-05-29\tF-IF.B.4\tM\ntest\t2026-04-03\tF-IF.B.4\tD");
  assert.match(await run("test,2026-04-04,F-IF.B.4,U\n" + later), /unknown/i);
  assert.match(await run("test,2026-04-04,F-IF.B.4,M\n" + later), /independent/i);
  assert.match(await run("test,2026-06-03,F-IF.B.4,D"), /no new decision/i);
  await page.fill("#series-IM2", "test,2025-05-29,F-IF.B.4,D");
  await page.getByRole("button", { name: "Compare course decisions" }).click();
  assert.match(await page.innerText("#series-message"), /conflicting/i);
  assert.equal(await page.inputValue("#series-export"), "");
  assert.equal(await page.locator("[data-recheck]").count(), 0);
});

test("show the decisions used and explain missing MAP pairs without reusing an old match", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3500);
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(url.href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Score comparison");
  await tab("Match dated records");
  await page.selectOption("#pick", "IM2 · Functions");
  const codes = (await page.inputValue("#scope")).trim().split(/\s+/);
  const [a, b] = codes;
  assert.ok(a && b);
  await page.fill("#scope", [a, b].join(" "));
  const scores = ["Case_A", "B", "C", "D"].map((key, i) =>
    [key, "2026-10-12", "IM2", "1.1", "Fall", "Functions", i === 2 ? "" : 201 + i].join(","),
  );
  const work = [
    "Case_A,2026-10-09," + a + ",D",
    "Case_A,2026-09-02," + a + ",M",
    "Case_A,2026-10-12," + a + ",M",
    "Case_A,2026-10-13," + b + ",D",
    "Case_A,2026-09-04," + b + ",M",
    "Case_A,2026-09-05,6.SP.B.5,M",
    "B,2026-09-04," + a + ",M",
    "B,2026-10-03," + a + ",U",
    "B,2026-10-05," + b + ",D",
    "C,2026-10-09," + a + ",D",
    "C,2026-10-09," + b + ",D",
    "d,2026-10-08," + a + ",M",
    "d,2026-10-08," + b + ",M",
  ];
  const calc = () => tab("Calculate correlation");
  await page.fill("#scores", scores.join("\n"));
  await page.fill("#work", work.join("\n"));
  await calc();
  assert.match(await page.locator("output").innerText(), /3 excluded tests.*1 pair\./);
  const list = page.locator("#matches");
  assert.equal(await list.count(), 1);
  const rows = list.locator("details");
  assert.equal(await rows.count(), 4);
  const first = rows.first();
  await first.locator("summary").focus();
  await page.keyboard.press("Enter");
  const text = await first.innerText();
  assert.match(text, /Included.*50%.*201 RIT/);
  assert.match(text, /1 of 2 mastered/);
  assert.match(text, /Developing.*2026-10-09/);
  assert.match(text, /Mastered.*2026-09-04/);
  assert.doesNotMatch(text, /2026-09-02|6\.SP\.B\.5/);
  assert.match(text, /2 .*on or after the test/);
  assert.match(text, /1 .*outside the scope/);
  assert.deepEqual(await first.locator("dt").allTextContents(), [a, b]);
  assert.match(await rows.nth(1).locator("summary").innerText(), /Excluded.*unknown/i);
  assert.match(await rows.nth(1).textContent(), /Unknown.*2026-10-03/);
  assert.match(await rows.nth(2).locator("summary").innerText(), /Excluded.*missing score/i);
  assert.match(await rows.nth(3).textContent(), /No earlier decision/);
  assert.match(await list.innerText(), /No matching test.*\bd\b.*2 rows/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(page.url(), url.href);
  await page.fill("#work", [...work, work[0]].join("\n"));
  assert.equal(await list.innerText(), "");
  await calc();
  assert.match(await page.locator("output").innerText(), /Duplicate decision/);
  assert.equal(await list.innerText(), "");
  await page.fill("#work", work.join("\n"));
  await calc();
  await page.fill("#scope", a);
  assert.equal(await list.innerText(), "");
  await calc();
  await tab("Clear");
  assert.equal(await list.innerText(), "");
  await tab("Use numeric pairs");
  await page.getByLabel("Matched numeric pairs").fill("0 190\n50 200\n100 210");
  await calc();
  assert.match(await page.locator("output").innerText(), /Pearson r = 1.000/);
  assert.equal(await list.innerText(), "");
});

test("keep a gap out of dated rows and clear exported work when dates change", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  await page.fill("#review-key", "key_1");
  await page.fill("#standard-results", "F-IF.B.6 M -\nA-REI.B.3 - D\nF-IF.B.4 M U");
  await page.click("#progress");
  const summary = await page.innerText("#standard-summary");
  assert.match(summary, /1 unknown.*1 gap.*Matched standards 0/);
  assert.match(summary, /Earlier scope of 2 · 2 mastered · 0 developing · 0 unknown/);
  assert.match(summary, /Matched standards 0 · No change can be measured/);
  assert.doesNotMatch(summary, /0 → 0 mastered|0 gained|0 to recheck/);
  await page.click("#manual-review summary");
  await page.fill("#manual-earlier", "2026-10-01");
  await page.fill("#manual-current", "2026-12-15");
  await page.click("#manual-prepare");
  const rows = await page.inputValue("#manual-export");
  assert.equal(rows.split("\n").length, 4);
  assert.match(rows, /key_1\t2026-10-01\tF-IF\.B\.6\tM/);
  assert.doesNotMatch(rows, /2026-12-15\tF-IF\.B\.6|2026-10-01\tA-REI\.B\.3/);
  assert.match(rows, /2026-12-15\tF-IF\.B\.4\tU/);
  await page.fill("#manual-current", "2026-10-10");
  assert.equal(await page.inputValue("#manual-export"), "");
  assert.equal(await page.inputValue("#manual-key"), "key_1");
});

test("keep the manual student key when a teacher enters or corrects a decision date", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  await page.fill("#standard-results", "F-IF.B.6 D M");
  await page.click("#progress");
  await page.click("#manual-review summary");
  await page.fill("#manual-key", "Case_A");
  await page.fill("#manual-earlier", "2026-09-01");
  await page.fill("#manual-current", "2026-10-15");
  assert.equal(await page.inputValue("#manual-key"), "Case_A");
  await page.click("#manual-prepare");
  const rows = page.locator("#manual-export");
  const original = "Case_A\t2026-09-01\tF-IF.B.6\tD\nCase_A\t2026-10-15\tF-IF.B.6\tM";
  assert.equal(await rows.inputValue(), original);

  await page.fill("#manual-current", "2026-10-16");
  assert.equal(await rows.inputValue(), "");
  assert.equal(await page.inputValue("#manual-key"), "Case_A");
  await page.click("#manual-prepare");
  assert.equal(await rows.inputValue(), original.replace("10-15", "10-16"));
  await page.fill("#manual-key", "Case_B");
  assert.equal(await rows.inputValue(), "");
  await page.fill("#manual-earlier", "2026-09-02");
  await page.click("#manual-prepare");
  assert.equal(await rows.inputValue(), "");
  assert.match(await page.innerText("#manual-key-message"), /Clear student work/);
  await page.click("#clear-student");
  assert.equal(await page.inputValue("#manual-key"), "");
  assert.equal(await rows.inputValue(), "");
});

test("match AP written checks to the actual high school skill and AP placement", async (t) => {
  const checks = ["change", "rates", "polynomials", "tangent", "rational", "transformations", "selection", "modeling", "graphs", "zeros", "tails", "sequences", "exponents", "fit", "composition", "logarithms", "logsolve", "semilog", "periodic", "circle", "waves", "inverse", "identities", "polar","motion","conics","vectors","matrices"].flatMap((file) =>
    Object.entries(
      JSON.parse(
        readFileSync(
          new URL("../../../apps/pre-calculus/curriculum/skill-checks/" + file + ".json", import.meta.url),
          "utf8",
        ),
      ),
    ),
  );
  assert.equal(checks.length, 112);
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Skills", exact: true }).click();
  await page.selectOption("#course", "APPC");
  const skills = await page.evaluate(() => db.skills);
  const links = page.locator("#list [data-ap-written]");
  const shared = [];
  for (const [node, item] of checks) {
    const { row, lesson } = item;
    const skill = skills[row - 1];
    assert.equal(skill["Skill ID"], "math.us-hs.skill." + node.split(".").at(-1));
    assert.ok(skill["All lessons and evidence status"].includes(lesson.replace("Topic ", "APPC.") + " "));
    if (!skill["First lesson"].startsWith("APPC.")) shared.push(row);
    await page.fill("#search", String(row));
    const guide = page.locator('[data-ap-written="' + row + '"]');
    assert.equal(await guide.count(), 1, node);
    await guide.locator("xpath=ancestor::details/summary").click();
    const text = await guide.innerText();
    assert.ok(text.includes(lesson + " · Skill row " + row));
    assert.match(text, /teacher dashboard.*Written skill checks/);
    assert.match(text, /Direct entry.*Return after help.*Independent confirmation/);
    assert.match(text, /no automatic credit/i);
    assert.ok(!text.includes(item.entry.solution));
    if(row===912) assert.match(text,/Topic 3\.13.*negative radii.*complex numbers/);
    if(row===932) assert.match(text,/equation.*964/);
    if(row===934) assert.match(text,/length.*966/);
    if(row===936) assert.match(text,/construct.*967/);
    if(row===941) assert.match(text,/predict.*past.*968/);
    if(row===918) assert.match(text,/construction.*919/);
    if(row===920) assert.match(text,/restricted.*921/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.deepEqual(shared.sort(), [271, 42, 640, 753, 760, 767, 776, 801, 803, 805, 818, 821, 843, 850, 852, 867, 868, 879, 880, 881, 888, 904, 911, 913, 915, 916, 917, 918, 920, 922, 942]);
  assert.deepEqual(checks.map(([,item])=>item.row).sort((a,b)=>a-b),
    skills.filter(s=>s["All lessons and evidence status"].includes("APPC.")).map(s=>Number(s["Review row"])));
  await page.fill("#search", "640");
  await page.selectOption("#course", "IM2");
  assert.equal(await links.count(), 0);
});

test("keep a manual draft with its original review key", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  await page.fill("#review-key", "A");
  await page.fill("#standard-results", "F-IF.B.6 D M");
  await page.fill("#review-key", "B");
  await page.click("#progress");
  assert.equal(await page.isVisible("#manual-review"), false);
  assert.match(await page.innerText("#standard-summary"), /review key/i);
  assert.equal(await page.inputValue("#standard-results"), "F-IF.B.6 D M");
  await page.fill("#review-key", "A");
  await page.click("#progress");
  assert.equal(await page.isVisible("#manual-review"), true);
  await page.click("#clear-student");
  await page.fill("#review-key", "B");
  await page.fill("#standard-results", "F-IF.B.6 M D");
  await page.click("#progress");
  assert.equal(await page.inputValue("#manual-key"), "B");
});

test("bind a manual draft to the first complete review key entered after the work", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const key = page.locator("#review-key");
  await page.fill("#standard-results", "F-IF.B.6 D M");
  await key.pressSequentially("Case_12");
  await key.press("Tab");
  await key.fill("case_12");
  await page.click("#progress");
  assert.equal(await page.isVisible("#manual-review"), false);
  assert.match(await page.innerText("#standard-summary"), /review key/i);
  assert.equal(await page.inputValue("#standard-results"), "F-IF.B.6 D M");
  await key.fill("Case_12");
  await page.click("#progress");
  assert.equal(await page.isVisible("#manual-review"), true);
  assert.equal(await page.inputValue("#manual-key"), "Case_12");
});

test("reject task and result selections under an invalid review key", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const key = page.locator("#review-key");
  await key.fill("invalid key");
  await page.click("#mp-review summary");
  await page.fill("#mp-earlier", "2026-12-01");
  await page.fill("#mp-current", "2026-12-15");
  const task = page.locator("#MP3-earlier");
  const result = page.locator("#MP3-earlier-result");
  await task.selectOption("IM1.12.3");
  await result.selectOption("help");
  assert.match(await page.innerText("#mp-message"), /review key/i);
  assert.equal(await task.inputValue(), "");
  assert.equal(await result.inputValue(), "");
  await key.fill("Case_2");
  await page.click('#mp-review button[type="submit"]');
  assert.equal(await page.innerText("#mp-list"), "");
  assert.match(await page.innerText("#mp-message"), /at least one/);
  await task.selectOption("IM1.12.3");
  assert.equal(await key.isEditable(), false);
  await result.selectOption("help");
  await page.click('#mp-review button[type="submit"]');
  assert.match(await page.innerText("#mp-list"), /IM1 12.3.*With help/);
});

test("use one key for dated decisions even when the source rows have no key", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const manual = async (key) => {
    await page.fill("#standard-results", "F-IF.B.6 D M");
    await page.click("#progress");
    await page.click("#manual-review summary");
    await page.fill("#manual-earlier", "2026-09-01");
    await page.fill("#manual-current", "2026-12-01");
    await page.fill("#manual-key", key);
    await page.click("#manual-prepare");
  };
  await manual("A");
  assert.match(await page.inputValue("#manual-export"), /^A\t/);
  await page.fill("#manual-key", "a");
  await page.click("#manual-prepare");
  assert.equal(await page.inputValue("#manual-export"), "");
  assert.match(await page.innerText("#manual-key-message"), /Clear student work/);
  const compare = async (key, code) => {
    await page.fill("#series-key", key);
    await page.fill("#series-first", "2026-09-01");
    await page.fill("#series-last", "2026-12-01");
    await page.fill("#series-scope", code);
    await page.fill("#series-IM1", key + ",2026-09-01,F-IF.B.6,D");
    await page.getByRole("button", { name: "Compare course decisions" }).click();
  };
  await page.click("#series-review summary");
  await compare("B", "F-IF.B.6");
  assert.equal(await page.inputValue("#series-export"), "");
  assert.match(await page.innerText("#series-message"), /Clear student work/);
  await compare("A", "F-IF.B.6");
  assert.match(await page.inputValue("#series-export"), /^A\t/);
  await page.click("#clear-student");
  await page.click("#series-review summary");
  await compare("A", "G-CO.D.13");
  assert.equal(await page.locator("#review-key").isEditable(), true);
  await compare("B", "F-IF.B.6");
  assert.match(await page.inputValue("#series-export"), /^B\t/);
  await manual("A");
  assert.equal(await page.inputValue("#manual-export"), "");
  assert.match(await page.innerText("#manual-key-message"), /Clear student work/);
});

test("check retained MAP evidence before matching a different term or year", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Score comparison" }).click();
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  const work = "A,2026-09-01,F-IF.B.6,M";
  await page.fill("#work", work);
  const check = async (date, term) => {
    await page.fill("#scores", ["A", date, "IM1", "1.1", term, "Functions", 210].join(","));
    await page.click("#calc");
    return page.innerText("output");
  };
  assert.match(await check("2026-10-02", "Fall"), /1 pair/);
  assert.match(await check("2026-10-03", "Fall"), /1 pair/);
  for (const [date, term] of [["2026-12-20", "Winter"], ["2027-10-02", "Fall"]]) {
    assert.match(await check(date, term), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.inputValue("#work"), work);
  }
  for (const other of ["", "A,2026-11-01,F-IF.B.6,D"]) {
    await page.fill("#work", other);
    assert.match(await check("2026-12-20", "Winter"), other ? /1 pair/ : /0 pair/);
    await page.fill("#work", work.replace(",M",",D"));
    assert.match(await check("2026-12-20", "Winter"), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.match(await check("2026-10-02", "Fall"), /1 pair/);
  }
  await page.fill("#work", "A,2027-09-01,F-IF.B.6,D");
  assert.match(await check("2027-10-02", "Fall"), /1 pair/);
  await page.click("#clear");
  await page.fill("#scope", "F-IF.B.6");
  await page.fill("#work", work);
  assert.match(await check("2026-10-02", "Fall"), /1 pair/);
});

test("print a fresh checkpoint confirmation for every IM1 and IM2 lesson without student records or a key", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  await page.getByRole("button", { name: "Lessons", exact: true }).click();
  await page.fill("#search", "IM2.12.5");
  const lesson = page.locator("#list details").first();
  await lesson.locator("summary").click();
  const open = lesson.locator('a[href="#confirm-IM2.12.5"]');
  assert.equal(await open.count(), 1);
  assert.equal(await open.getAttribute("rel"), "noopener noreferrer");
  const launched = page.waitForEvent("popup");
  await open.press("Enter");
  const sheet = await launched;
  await sheet.waitForLoadState();
  const picker = sheet.locator("#confirmLesson");
  assert.equal(await picker.inputValue(), "IM2.12.5");
  assert.equal(await picker.locator("option").count(), 189);
  assert.match(await sheet.locator(".tools").innerText(), /without help/);
  assert.match(await sheet.locator(".tools").innerText(), /mastery/);
  const data = JSON.parse(await sheet.locator("#data").textContent());
  const rowOf = new Map(data.skills.map((s) => [s["Skill ID"], s["Review row"]]));
  const seen = new Set();
  for (const c of [1, 2]) {
    const bank = (file) => JSON.parse(readFileSync(new URL(
      "../../../apps/integrated-math-" + c + "/curriculum/" + file + ".json", import.meta.url), "utf8"));
    const tasks = bank(c === 1 ? "lesson-practice" : "questions");
    const reviews = c === 1 ? null : bank("checkpoint-review");
    const paper = c === 1 ? null : bank("independent-paper");
    const confirmations = bank("checkpoint-confirmations");
    assert.deepEqual(Object.keys(confirmations), Object.keys(tasks));
    for (const [slug, task] of Object.entries(tasks)) {
      const id = "IM" + c + "." + slug.match(/\d+/g).join(".");
      const review = task.review ?? reviews[slug];
      await picker.selectOption(id);
      assert.equal(await sheet.locator("#sheet h2").innerText(), id.replace(".", " "));
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      const text = await sheet.locator("#sheet article > p").innerText();
      assert.ok(text.trim() && !seen.has(text), id);
      seen.add(text);
      const checks = [review, review.specific];
      if (review.equation) checks.push(review.equation);
      if (id === "IM2.7.6") checks.push(review.product);
      if (id === "IM2.12.9") checks.push(review.outer);
      if (review.root) checks.push(review.root);
      for (const other of [task.checkpoint ?? task, review.step, ...checks.slice(1), review.retry,
        task.paper ?? paper[slug]]) assert.notEqual(text, other.prompt, id);
      await sheet.locator("#showKey").press("Enter");
      const answer = await sheet.locator(".key:visible > p").first().innerText();
      assert.deepEqual(confirmations[slug], { prompt: text, solution: answer }, id);
      const steps = sheet.locator(".key li");
      assert.equal(await steps.count(), checks.length, id);
      assert.equal(new URL(sheet.url()).hash, "#confirm-" + id);
      for (const [i, check] of checks.entries()) {
        const item = steps.nth(i);
        assert.ok((await item.innerText()).includes(check.title), id);
        const expected = check.skillId ? ["#skills-" + rowOf.get(check.skillId)] : [];
        assert.deepEqual(await item.locator('a[href^="#skills-"]').evaluateAll((links) =>
          links.map((a) => a.hash)), expected, id);
      }
      assert.ok(answer.trim() && answer !== text, id);
      assert.ok(await sheet.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      if (["IM1.1.1", "IM2.12.5"].includes(id)) {
        await sheet.emulateMedia({ media: "print" });
        assert.equal(await sheet.locator(".key:visible, .tools:visible, header:visible, footer:visible").count(), 0);
        assert.equal(await sheet.locator("#sheet article:visible").count(), 1);
        assert.ok(!(await sheet.locator("body").innerText()).includes(answer));
        await sheet.emulateMedia({ media: "screen" });
      }
    }
  }
  assert.equal(seen.size, 189);
  await sheet.reload();
  assert.equal(await picker.inputValue(), "IM2.13.5");
  assert.equal(await sheet.locator(".key:visible").count(), 0);
  await sheet.goto(url + "#confirm-IM3.1.1");
  await sheet.reload();
  assert.equal(await sheet.locator("#sheet").count(), 0);
});

test("offer checkpoint confirmation after help or a correct answer without exporting student details", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.fill("#review-key", "example");
  for (const c of [1, 2]) {
    const prefix = "#im" + c + "-";
    const panel = page.locator(prefix + "review");
    await panel.locator("summary").click();
    await page.fill(prefix + "earlier", "2026-12-01");
    await page.fill(prefix + "current", "2026-12-15");
    const bank = JSON.parse(readFileSync(new URL("../../../apps/integrated-math-" + c +
      "/curriculum/" + (c === 1 ? "lesson-practice" : "questions") + ".json", import.meta.url), "utf8"));
    const slugs = Object.keys(bank);
    const row = (slug, correct) => ["@example", "IM" + c, "2026-12-02T00:00:00.000Z", slug,
      ...(correct ? (c === 1 ? ["2", "correct", "none", "none"] : ["2", "1"])
        : ["1", ...(c === 2 ? ["0"] : []), "specific", "assisted", "solution"])].join("\t");
    for (const corrected of [false, true]) {
      await page.fill(prefix + "evidence", slugs.flatMap((s) =>
        corrected ? [row(s, true), row(s, false)] : [row(s, false)]).join("\n"));
      await panel.locator('button[type="submit"]').click();
      const list = page.locator(prefix + "list");
      assert.deepEqual(await list.locator('a[target="_blank"][rel="noopener noreferrer"][href^="#confirm-"]')
        .evaluateAll((links) => links.map((a) => a.hash)),
        slugs.map((s) => "#confirm-IM" + c + "." + s.match(/\d+/g).join(".")));
      assert.equal(await list.locator("[data-step]").count(), corrected ? 0 : slugs.length);
      assert.equal(await page.locator("#standard-results").inputValue(), "");
      assert.equal(await page.locator("#standard-summary").innerText(), "");
    }
  }
});

test("connect current AP misses only when the same earlier operation needs a check", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").click();
  await page.fill("#transfer-earlier", "2026-12-01");
  await page.fill("#transfer-current", "2026-12-15");
  const report = page.locator("#transfer-list");
  const run = async (...rows) => {
    await page.fill("#transfer-evidence", rows.join("\n"));
    await panel.locator('button[type="submit"]').click();
    assert.ok(await report.locator("article").count(), await page.innerText("#transfer-message"));
  };
  const row = (id, n, day, errors) => {
    const max = Object.keys(practice[id].parts).length;
    return ["APPC", "transfer.v1", "2026-12-" + day + "T12:00:00.000Z", id, n,
      max - errors.length, max, errors.join(",") || "-"].join("\t");
  };
  const practice = JSON.parse(await page.textContent("#data")).apPractice;
  const line = row(888, 1, "02", ["prediction"]);
  const table = row(889, 1, "03", ["residual"]);
  const model = row(890, 1, "04", ["prediction", "residual"]);
  const again = row(890, 2, "05", ["residual"]);
  const note = (id) => report.locator('[data-practice-row="' + id + '"] [data-repeat]');
  // A wrong input can explain a later miss. Do not count it as a second independent miss.
  const ranking = row(862, 1, "03", ["least"]);
  await run(row(859, 1, "02", ["rate3", "order"]), ranking);
  assert.match(await report.innerText(), /Check part 3 first\. An error there can affect part 4\./);
  assert.equal(await note(859).count(), 0);
  assert.equal(await note(862).count(), 0);
  await run(row(859, 1, "02", ["order"]), ranking);
  assert.match(await note(859).innerText(), /skill 862/i);
  assert.match(await note(862).innerText(), /skill 859/i);
  await run(row(857, 1, "02", ["upperRate", "joinTime", "fillTime", "graph"]));
  assert.match(await report.innerText(), /Check parts 2, 3 first\. An error there can affect part 4\./);
  assert.match(await report.innerText(), /Check parts 3, 4 first\. An error there can affect part 5\./);
  await run(row(864, 1, "02", ["prediction", "rate4", "model"]));
  assert.match(await report.innerText(), /Check part 5 first\. An error there can affect part 6\./);
  assert.doesNotMatch(await report.innerText(), /affect part 4\./);
  await run(model, table, line, model);
  assert.equal(await note(890).count(), 2);
  assert.match(await note(890).first().innerText(), /skill 888/i);
  assert.match(await note(890).last().innerText(), /skill 889/i);
  assert.match(await note(889).innerText(), /skill 890/i);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await run(again, table, line, model);
  assert.equal(await note(888).count(), 0);
  assert.match(await note(890).innerText(), /attempt 1.*skill 889/is);
  await run(model, again, row(890, 3, "06", []), table);
  assert.equal(await report.locator("[data-repeat]").count(), 0);
  for (const other of [
    table, row(890, 1, "01", ["residual"]), row(890, 1, "16", ["residual"]),
    row(890, 1, "04", ["reliability"]), row(889, 3, "05", ["residual"]),
  ]) {
    await run(table, other);
    assert.equal(await report.locator("[data-repeat]").count(), 0);
  }
  await run(table, model, row(890, 3, "16", []));
  assert.equal(await report.locator("[data-repeat]").count(), 0);
  // Two wrong parts on a single attempt can point to the same earlier check.
  await run(row(821, 1, "02", ["constant", "inverse"]));
  assert.equal(await report.locator("[data-repeat]").count(), 0);
  await run(row(821, 1, "02", ["constant"]), row(821, 2, "03", ["inverse"]));
  assert.match(await note(821).innerText(), /attempt 1/i);
  // An incorrect velocity can explain a speed error, even with correct arithmetic.
  const speed = row(967, 1, "02", ["speed"]);
  const cart = row(967, 1, "02", ["horizontal","vertical","speed"]);
  const radius = row(911, 1, "04", ["radius"]);
  const next = row(967, 2, "03", ["speed"]);
  const operation = (id,part) => report.locator('[data-practice-row="'+id+'"] [data-operation="'+practice[id].parts[part]+'"]');
  // A wrong fit can explain a wrong prediction. A residual at week zero uses only the intercept.
  await run(line, table, row(890,1,"04",["slope","intercept","prediction","residual"]));
  assert.equal(await report.locator("[data-repeat]").count(),0);
  assert.match(await operation(890,"prediction").innerText(),/Check parts 1, 2 first/);
  assert.match(await operation(890,"residual").innerText(),/Check parts 1, 2 first/);
  await run(table, row(890,1,"02",[]), row(890,2,"03",[]), row(890,3,"04",["slope","residual"]));
  assert.match(await operation(890,"residual").innerText(),/skill 889/);
  assert.doesNotMatch(await operation(890,"residual").innerText(),/Check part 1 first/);
  const length = operation(967,"speed");
  await run(cart,next);
  assert.equal(await note(967).count(),0,"Check the inputs to the previous speed");
  await run(speed,row(967,2,"03",["vertical","speed"]),radius);
  assert.equal(await report.locator("[data-repeat]").count(),0,"Check the inputs on the current attempt");
  assert.match(await length.innerText(), /Check part 3 first/);
  await run(cart,radius);
  assert.equal(await note(911).count(),0);
  assert.match(await length.innerText(), /Check parts 2, 3 first/);
  assert.equal(await length.locator("[data-step-check]").count(),1,"Keep optional help");
  assert.match(await report.innerText(), /Partly correct.*Missed parts in question order · 2, 3, 5/);
  await run(speed,next,radius);
  assert.match(await note(967).innerText(), /attempt 1.*skill 911/);
  assert.match(await note(911).innerText(), /skill 967/);
  assert.doesNotMatch(await length.innerText(), /Check parts? [0-9, ]+ first/);
  await run(cart,row(967,2,"03",["initial","horizontal","speed","travel"]));
  assert.equal(await note(967).count(),1,"The shared signed rate still needs a check");
  assert.match(await operation(967,"horizontal").innerText(),/attempt 1/);
  assert.match(await operation(967,"initial").innerText(),/Check part 2 first/);
  assert.match(await operation(967,"travel").innerText(),/Check part 5 first/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const [id,part,input,position] of [
    [867,"left","coefficient",1], [867,"right","coefficient",1],
    ...[874,877].flatMap((id) => [[id,"left","degree",1],[id,"left","coefficient",2],[id,"right","coefficient",2]]),
    [911,"sine","radius",1], [911,"cosine","radius",1],
    [913,"tangent","cosine",4], [913,"tangent","sine",3], [913,"tangent","reference",1],
    [929,"slope","vertical",2], [893,"unitRate","change",2], [931,"slope","upper",2],
    [966,"length","y",4], [936,"velocity","change",3],
    ...["magnitude","direction","sum","scale","dot"].map((part) => [935,part,"components",1]),
    [967,"final","end",4], [967,"end","initial",1], [860,"velocity","displacement",1],
    [913,"sine","leg",2], [913,"cosine","reference",1], [893,"unitFactor","factor",3],
    [890,"prediction","slope",1], [890,"prediction","intercept",2],
    [890,"reliability","prediction",3],
    [891,"initialA","difference",1], [891,"initialG","ratio",3],
    [892,"kind","sameDiff",3], [892,"kind","sameRatio",4],
    [894,"intercept","slope",1], [894,"multiplier","base",3],
    [907,"output","rate",1], [907,"output","initial",2],
    [907,"input","rate",1], [907,"input","initial",2],
    [915,"frequency","period",3], [917,"b","period",3],
    [938,"area","det",1], [938,"upperLeft","det",1], [938,"second","det",1], [938,"third","det",1], [938,"last","det",1],
    [939,"linear","origin",7],
  ]) {
    await run(row(id,1,"02",[part]),row(id,2,"03",[input,part]));
    const card = operation(id,part);
    assert.equal(await card.locator("[data-repeat]").count(),0,id+"."+part);
    assert.ok((await card.innerText()).includes("Check part "+position+" first"),id+"."+part);
  }
  // Parts can use the same method. Keep a distinct miss on that method visible.
  await run(row(968,1,"02",["first"]),row(968,2,"03",["first","next"]));
  const tank = operation(968,"next");
  assert.match(await tank.innerText(), /Check part 1 first.*part 2/i);
  assert.match(await tank.innerText(), /attempt 1/);
  await run(row(938,1,"02",["first"]),row(938,2,"03",["det","first","last","singular"]));
  // The earlier zero entry used the same operation as the current upper left entry.
  assert.match(await operation(938,"upperLeft").innerText(), /Check part 1 first.*part 6/i);
  assert.match(await operation(938,"upperLeft").innerText(), /attempt 1/);
  assert.doesNotMatch(await operation(938,"singular").innerText(), /Check part 1 first/);
  await run("APPC\ttransfer.v1\t2026-12-02T12:00:00.000Z\t939\t1\t4\t5\tbasis",row(939,2,"03",["secondY"]));
  const images = await report.locator("[data-practice-row] > ul > li").allInnerTexts();
  assert.equal(images.length, 2);
  assert.ok(images[0].endsWith("Missed parts in question order · 1"));
  assert.ok(images[1].endsWith("Missed parts in question order · 4"));
  assert.equal(await report.locator("[data-repeat], [data-comparison]").count(),0);
  await run(row(968,1,"02",["first"]),row(968,2,"03",["next"]));
  assert.doesNotMatch(await tank.innerText(), /Check part 1 first/);
  assert.match(await tank.innerText(), /attempt 1/);
  for (const [id,part,other] of [[874,"right","degree"],[877,"right","degree"],[877,"notation","coefficient"],[890,"reliability","residual"],[911,"tangent","radius"],[931,"slope","lower"],[860,"speed","displacement"]]) {
    await run(row(id,1,"02",[part]),row(id,2,"03",[other,part]));
    assert.match(await operation(id,part).innerText(), /attempt 1/);
  }
  await run(row(911,1,"02",["axis"]),row(911,2,"03",["radius","axis"]));
  assert.equal(await note(911).count(), 0, "The next question asks about the other ray");
  assert.doesNotMatch(await operation(911,"axis").innerText(), /Check part 1 first/);
  await run(row(931,2,"03",["slope"]),row(931,3,"04",["lower","slope"]));
  assert.equal(await note(931).count(),0);
  await run(row(931,2,"03",["slope"]),row(931,3,"04",["upper","slope"]));
  assert.match(await note(931).innerText(),/attempt 2/);
  assert.equal(await page.inputValue("#standard-results"), "");
  assert.equal(await page.inputValue("#appc-evidence"), "");
});

test("AP practice history separates the latest missed operations from written work and credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#transfer-review");
  assert.equal(await panel.count(), 1);
  await panel.locator("summary").click();
  assert.match(await panel.innerText(), /Review your steps/);
  assert.match(await panel.innerText(), /Share these steps/);
  assert.match(await panel.innerText(), /Unshared answers stay private/);
  assert.match(await panel.innerText(), /export excludes step answers/);
  assert.doesNotMatch(await panel.innerText(), /Only the student screen shows/);
  const box = page.locator("#transfer-evidence");
  const message = page.locator("#transfer-message");
  const list = page.locator("#transfer-list");
  const run = async (...rows) => {
    await box.fill(rows.join("\n"));
    await panel.locator('button[type="submit"]').click();
  };
  const earlier = "2026-12-01T23:59:59.999Z";
  const current = "2026-12-02T00:00:00.000Z";
  const late = "2026-12-16T00:00:00.000Z";
  const row = (time, id, n, score, max, missed) =>
    ["APPC","transfer.v1",time,id,n,score,max,missed].join("\t");
  const prior = row(earlier,870,1,4,5,"constant");
  const miss = row(current,870,2,3,5,"imaginary,degree");
  const success = row(late,870,3,5,5,"-");
  await page.fill("#transfer-earlier","2026-12-01");
  await page.fill("#transfer-current","2026-12-01");
  await run(prior);
  assert.match(await message.innerText(), /earlier date/i);
  await page.fill("#transfer-current","2026-12-15");
  const vertex = "Find the vertex height after completing the square";
  const center = "Recover a translated coordinate by completing a square";
  const operationsForAttempt = () => list.locator("[data-operation]").evaluateAll(nodes => nodes.map(n => n.dataset.operation));
  await run(row(current,753,1,3,4,"total"),row(current,760,1,3,4,"lower"));
  assert.equal(await list.locator("[data-repeat]").count(),0,"Counting is different from solving a factor");
  assert.equal(await list.locator('[data-practice-row="760"] a[href="#prerequisites-760-753"]').count(),1);
  assert.match(await list.locator('[data-practice-row="753"]').innerText(),/Count each distinct real zero once/);
  for (const [skill,misses,dependent,inputs] of [
    [753,"first,total","total","Check part 1 first"],
    [753,"second,total","total","Check part 2 first"],
    [753,"quadratic,total","total","Check part 3 first"],
    [760,"lower,signs","signs","Check part 1 first"],
    [760,"upper,solution","solution","Check part 2 first"],
    [760,"signs,solution","solution","Check part 3 first"],
  ]) {
    await run(row(earlier,skill,1,3,4,dependent),row(current,skill,2,2,4,misses));
    assert.equal(await list.locator("[data-repeat]").count(),0);
    assert.ok((await list.innerText()).includes(inputs));
    await run(row(earlier,skill,1,3,4,dependent),row(current,skill,2,3,4,dependent));
    assert.equal(await list.locator("[data-repeat]").count(),1);
  }
  for (const [target,max,missed,source] of [
    [860,3,"velocity",745],[870,5,"imaginary",776],[873,3,"right",40],
    [878,3,"a",868],[883,4,"denominator",818],[891,5,"difference",70],
    [898,5,"linear",141],[963,5,"base",290],[899,5,"reverse",780],
    [902,5,"reflection",157],[919,6,"axes",942],[929,6,"slope",52],
    [860,3,"displacement,velocity",null],
    // A missed coordinate rate can explain the slope error. Teach only the rate.
    [929,6,"horizontal",860],[929,6,"horizontal,slope",860],[929,6,"vertical,slope",860],
    [899,5,"constant",null],[873,3,"intercept",null],
  ]) {
    await run(row(current,target,1,max-missed.split(",").length,max,missed));
    assert.equal(await list.locator("article").count(),1,target+" "+missed);
    const links = await list.locator('[data-operation] a[href^="#teach-"]').evaluateAll(nodes => nodes.map(a => a.hash));
    assert.deepEqual(links,source ? ["#teach-"+target+"-"+source] : [],target+" "+missed);
  }
  await run(row(earlier,880,1,4,5,"first"),row(current,880,2,4,5,"solution"));
  assert.equal(await list.locator("[data-repeat]").count(),0);
  assert.match(await list.innerText(),/Part 5.*Lesson 7\.6/s);
  assert.doesNotMatch(await list.innerText(),/Lesson 7\.4/);
  await run(row(earlier,880,1,4,5,"solution"),row(current,880,2,3,5,"middle,solution"));
  assert.equal(await list.locator("[data-repeat]").count(),0);
  assert.match(await list.innerText(),/Check part 2 first.*affect part 5/);
  for(const fields of ["enter","leave","enter,leave"]) {
    const wrong = fields.split(",").length;
    await run(row(earlier,941,1,4,5,"steady"),row(current,941,2,4-wrong,5,fields+",steady"));
    assert.equal(await list.locator("[data-repeat]").count(),0);
    assert.match(await list.innerText(),/Check parts? (2|3|2, 3) first.*affect part 5/);
    await run(row(earlier,941,1,4,5,"steady"),row(current,941,2,5-wrong,5,fields));
    assert.match(await list.innerText(),/different total volume/);
  }
  const opposite = "Locate a negative radius on the opposite ray";
  const positive = "Keep a positive radius on the input ray";
  // Earlier tangent questions supplied the point. Earlier polar questions omitted three radii.
  for (const [id, n, oldMiss, added, max, newMisses, oldPart, newParts] of [
    [919,1,"slope","x",8,"x,slope",1,"1, 3"],
    [925,8,"ray","r1",9,"r1,ray",3,"3, 6"],
  ]) {
    await run(row(earlier,id,n,5,6,added));
    assert.match(await message.innerText(), /row 1/);
    assert.equal(await list.innerText(), "");
    await run(row(earlier,id,n,5,6,oldMiss), row(current,id,n+1,max-2,max,newMisses));
    const attempts = await list.locator("[data-practice-row] > ul > li").allInnerTexts();
    assert.equal(attempts.length, 2, id);
    assert.ok(attempts[0].endsWith("Missed parts in question order · " + oldPart));
    assert.ok(attempts[1].endsWith("Missed parts in question order · " + newParts));
    assert.equal(await list.locator("[data-comparison], [data-repeat]").count(), 0);
    assert.match(await list.innerText(), id === 919 ? /Check part 1 first.*part 3/ : /Part 6 · Keep a positive radius/);
  }
  await run(row(earlier,919,1,7,8,"axes"), row(current,919,2,6,8,"slope,axes"));
  assert.match(await list.innerText(), /Newly missed · 3.*Missed both times · 4/s);
  await run(row(earlier,925,8,7,9,"ray,pole"),row(current,925,9,6,9,"r1,ray,pole"));
  assert.match(await list.innerText(), /Part 6.*different.*sign/);
  assert.match(await list.innerText(), /Newly missed · 3.*Missed both times · 7/s);
  const ray = (time,n) => row(time,925,n,5,6,"ray");
  for (const n of [9,10,11,12,1,2,3,4,5,6,7,8,13,21]) {
    await run(ray(current,n));
    assert.deepEqual(await operationsForAttempt(), [(n-1)%12 < 8 ? opposite : positive], "attempt " + n);
  }
  await run(row(earlier,925,8,4,6,"ray,pole"),row(current,925,9,4,6,"ray,pole"));
  assert.match(await list.innerText(),/Part 3.*different.*sign/);
  assert.match(await list.innerText(),/Missed both times · 4/);
  assert.equal(await list.locator("[data-repeat]").count(),1);
  assert.match(await list.innerText(), /Which ray contains it/);
  await run(ray(earlier,9),ray(current,10));
  assert.equal(await list.locator("[data-repeat]").count(),1);
  await run(ray(earlier,9),row(current,925,10,3,6,"radius,ray,quadrant"));
  assert.equal(await list.locator("[data-repeat]").count(),0);
  assert.match(await list.innerText(),/Check part 2 first/);
  assert.match(await list.innerText(),/Check parts 2, 3 first/);
  await run(row(earlier,932,2,4,5,"k"),row(current,932,3,4,5,"k"));
  assert.deepEqual(await operationsForAttempt(),[vertex]);
  assert.equal(await list.locator("[data-comparison]").count(),0);
  assert.equal(await list.locator("[data-repeat]").count(),0);
  assert.match(await list.innerText(),/x² \+ 6x \+ 14/);
  await run(row(current,932,7,2,5,"h,k,constant"));
  assert.deepEqual(await operationsForAttempt(),[center,"Match the middle and constant terms of a perfect square",vertex]);
  await run(row(current,932,15,4,5,"k"));
  assert.deepEqual(await operationsForAttempt(),[vertex]);
  await run(row(current,932,4,4,5,"k"));
  assert.deepEqual(await operationsForAttempt(),[center]);
  const oneZero = row(earlier,776,1,3,4,"real");
  const listZeros = row(current,776,2,1,3,"unmatched,partnerReal");
  await run(oneZero,listZeros);
  assert.match(await list.innerText(),/different questions.*part numbers/i);
  assert.equal(await list.locator("[data-comparison]").count(),0);
  assert.equal(await list.locator("[data-operation]").count(),2);
  assert.match(await list.innerText(),/Part 1 · Find the zero without a partner/);
  assert.match(await list.innerText(),/Part 2 · Keep the real part/);
  assert.match(await list.innerText(), /Check part 1 first.*part 2/);
  assert.equal(await list.locator("[data-repeat]").count(),0);
  const both = row(earlier,776,1,2,4,"real,imaginary");
  await run(both,row(current,776,2,0,3,"unmatched,partnerReal,partnerImaginary"));
  assert.equal(await list.locator("[data-repeat]").count(),0);
  for (const position of [2,3]) assert.match(await list.innerText(), new RegExp("Check part 1 first.*part " + position));
  await run(both,row(current,776,2,1,3,"partnerReal,partnerImaginary"));
  assert.equal(await list.locator("[data-repeat]").count(),2);
  await run(oneZero,row(current,776,2,3,4,"imaginary"));
  assert.equal(await list.locator("[data-comparison]").count(),1);
  assert.match(await list.innerText(),/Part 2 · Reverse the sign/);
  for (const bad of [row(current,776,2,2,3,"real"),row(current,776,1,2,3,"partnerReal"),row(current,776,2,3,4,"unmatched")]) {
    await run(bad);
    assert.match(await message.innerText(),/row 1/);
    assert.equal(await list.innerText(),"");
  }
  const firstMiss = row(current,870,1,4,5,"constant");
  await run(success,firstMiss);
  assert.match(await list.innerText(), /missing attempt.*date/i);
  assert.equal(await list.locator("[data-operation]").count(),0);
  assert.match(await list.innerText(),/Attempt 1.*Partly correct/);
  await run(firstMiss,success,row("2026-12-10T00:00:00.000Z",870,2,5,5,"-"));
  assert.equal(await list.locator("[data-operation]").count(),0);
  assert.doesNotMatch(await list.innerText(), /missing attempt/i);
  await run(success, miss, prior, miss);
  assert.match(await message.innerText(),/2 attempts.*1 duplicate.*1 after/);
  assert.match(await list.innerText(),/Earlier.*Attempt 1.*Partly correct.*Current.*Attempt 2.*Partly correct/s);
  assert.equal(await list.locator("[data-operation]").count(),2);
  assert.match(await list.innerText(),/Least polynomial degree/);
  assert.match(await list.innerText(),/Count the degree contributed/);
  assert.doesNotMatch(await list.innerText(),/Find the constant from a conjugate product|Attempt 3/);
  assert.equal(await list.locator('a[href="#skills-870"]').count(),1);
  assert.match(await list.innerText(), /Topic 1\.5.*Skill row 870.*Independent confirmation/s);
  await page.fill("#transfer-current","2026-12-16");
  assert.equal(await list.innerText(),"");
  await run(success, prior, miss);
  assert.equal(await list.locator("[data-operation]").count(),0);
  assert.match(await list.innerText(),/Attempt 2.*Partly correct.*Attempt 3.*Correct/s);
  await run(prior);
  assert.equal(await list.locator("[data-operation]").count(),0);
  await run(prior,success);
  assert.match(await list.innerText(), /missing attempts/i);
  await run(miss, row(current,870,3,4,5,"linear"));
  assert.equal(await list.locator("[data-operation]").count(),1);
  assert.match(await list.innerText(),/middle coefficient/);
  for (const bad of [
    miss.replace("transfer.v1","transfer.v2"), miss.replace("APPC","IM3"),
    miss.replace("02T","32T"), miss.replace("870","869"), miss.replace("870","__proto__"),
    miss.replace("imaginary,degree","imaginary,imaginary"),miss.replace("imaginary,degree","degree,imaginary"),
    miss.replace("imaginary","toString"), miss.replace("degree","velocity1"), miss.replace("degree","<svg>"),
    miss.replace("3\t5","2\t5"), miss.replace("3\t5","4\t6"), miss.replace("2\t3","0\t3"),
    miss.replace("2\t3","02\t3"), miss.replace("imaginary,degree","-"), miss+"\tname",
    miss.replace("imaginary,degree","constant,degree"),miss.replace(current,late),
    row(earlier,870,3,5,5,"-")
  ]) {
    await run(miss,bad);
    assert.match(await message.innerText(),/row 2|conflict/i,bad);
    assert.equal(await list.innerText(),"");
  }
  const tasks = await page.evaluate(() => db.apPractice);
  assert.equal(Object.keys(tasks).length,112);
  const all = Object.entries(tasks).map(([id,task]) => {
    const ids = Object.keys(task.parts);
    return row(current,id,1,0,ids.length,ids.join(","));
  });
  await run(...all);
  assert.equal(await list.locator("article").count(),112);
  assert.equal(await list.locator("[data-operation]").count(),451);
  assert.equal(await list.locator("[data-ap-written]").count(),112);
  assert.equal(await list.locator(".key:visible").count(),0);
  for(const [id,topic] of [[860,"1.2"],[843,"3.1"],[942,"3.2"],[912,"3.3"],[915,"3.5"],[850,"3.6"],[917,"3.7"]]) {
    const label=await list.locator('[data-ap-written="'+id+'"]').innerText();
    assert.ok(label.includes("Select Topic "+topic+" · Skill row "+id),label);
  }
  const model = list.locator('[data-practice-row="271"]');
  assert.equal(await model.locator('a[href="#shared-271"]').count(),1);
  assert.match(await model.locator("[data-ap-written]").innerText(), /Topic 2\.5/);
  assert.equal(await list.locator('[data-practice-row="963"] a[href="#shared-963"]').count(),0);
  const operations = await page.evaluate(() => db.apOperations);
  for (const [id, part, skill, prompt] of [
    [891, "difference", 70, /consecutive terms/],
    [902, "asymptote", 157, /line y = 4/],
    [904, "inverseF", 800, /y = 3\^u/],
    [904, "inverseG", 800, /log₃\(u − 4\) = v/],
  ]) {
    const operation = operations[tasks[id].parts[part]];
    assert.equal(operation.skill, skill);
    assert.match(operation.step.prompt, prompt);
  }
  assert.equal(Object.keys(operations).length, 356);
  const routes = await list.evaluate((node) => {
    let matched = 0;
    const links = node.querySelectorAll("[data-operation] [data-step-check]");
    for (const link of links) {
      const id = link.closest("[data-practice-row]").dataset.practiceRow;
      const title = link.closest("[data-operation]").dataset.operation;
      const from = db.apOperations[title].skill;
      const pair = checkLinks.some(([a,b]) => a === from && b === Number(id));
      if (pair) matched++;
      const expected = pair ? "#prerequisites-" + id + "-" + from : "#entry-" + from;
      if (link.hash !== expected || !entryWorksheet(String(from))) throw Error(expected);
      if (!node.querySelector('[data-practice-row="' + id + '"] a[href="#return-' + id + '"]'))
        throw Error("Missing return " + id);
    }
    return [links.length,matched];
  });
  assert.equal(routes[0], 451);
  assert.ok(routes[1] > 0);
  for (const [id, task] of Object.entries(tasks)) {
    const article = list.locator('[data-practice-row="'+id+'"]');
    const labels = [...new Set(Object.values(task.parts))];
    const ops = article.locator("[data-operation]");
    assert.deepEqual(await ops.evaluateAll(nodes=>nodes.map(n=>n.dataset.operation)),labels);
    for (const [i,label] of labels.entries()) {
      const {earlierLesson,step,skill} = operations[label];
      const detail = ops.nth(i);
      assert.ok((await detail.innerText()).includes(earlierLesson),label);
      assert.ok((await detail.innerText()).includes(step.prompt),label);
      assert.ok(!(await detail.innerText()).includes(step.explanation),label);
      assert.ok(Number.isSafeInteger(skill) && skill > 0,label);
      if (skill !== Number(id)) assert.equal(await detail.locator('a[href="#skills-'+skill+'"]').count(),1);
      if (skill === Number(id)) assert.match(await detail.innerText(),/same skill/i);
      await detail.locator("summary").press("Enter");
      assert.ok((await detail.innerText()).includes(step.explanation),label);
    }
  }
  assert.equal(await page.locator("#standard-results").inputValue(),"");
  assert.equal(await page.locator("#standard-summary").innerText(),"");
  assert.equal(await page.locator("#appc-evidence").inputValue(),"");
  assert.equal(await page.locator("#im3-export").inputValue(),"");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await panel.locator('button[type="reset"]').click();
  assert.equal(await list.innerText(),"");
  assert.equal(await box.inputValue(),"");
});

test("show IM3 written checks on the matching skills and lessons without cross-course credit", async (t) => {
  const bank = JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/independent-skill-checks.json", import.meta.url,
  ), "utf8"));
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = (name) => page.getByRole("button", { name, exact: true }).click();
  await tab("Skills");
  await page.selectOption("#course", "IM3");
  const guides = page.locator("#list [data-im3-written]");
  const lessons = new Map();
  for (const [code, item] of Object.entries(bank)) {
    const { row, lesson } = item;
    const ref = lesson.replace(" ", ".");
    if (!lessons.has(ref)) lessons.set(ref, []);
    lessons.get(ref).push(row);
    await page.fill("#search", String(row));
    assert.equal(await guides.count(), 1, code);
    await page.locator("#list summary").click();
    const text = await guides.innerText();
    assert.ok(text.includes(lesson + " · " + code));
    assert.match(text, /Common Core checks.*Go to independent skill checks/);
    assert.match(text, /Direct entry.*Check one step.*Return after help.*Independent confirmation/);
    assert.match(text, /no automatic credit/i);
    assert.ok(!text.includes(item.entry.solution));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const [row, course] of [[780, "IM3"], [589, "IM2"], [821, "APPC"]]) {
    await page.selectOption("#course", course);
    await page.fill("#search", String(row));
    assert.equal(await page.locator("#list summary").count(), 1);
    assert.equal(await guides.count(), 0);
  }
  await tab("Lessons");
  for (const [ref, expected] of lessons) {
    await page.fill("#search", ref);
    const lesson = page.locator("#list details").filter({ hasText: ref + " · " });
    const ids = await lesson.locator("[data-im3-written]").evaluateAll((els) =>
      els.map((el) => Number(el.dataset.im3Written)));
    assert.deepEqual(ids.sort(), expected.sort(), ref);
  }
  await page.fill("#search", "IM2.5.2");
  assert.equal(await guides.count(), 0);
});

test("use IM3 written checks only for the selected step and keep them off student copies", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-904", import.meta.url).href);
  const guide = page.locator('[data-im3-written="800"]');
  assert.equal(await guide.count(), 1);
  assert.match(await guide.innerText(), /IM3 6\.1 · 6a/);
  await page.selectOption("#component", "800");
  assert.equal(await guide.count(), 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.emulateMedia({ media: "print" });
  assert.ok(!(await guide.isVisible()));
  await page.emulateMedia({ media: "screen" });
  await page.selectOption("#component", "return");
  assert.equal(await guide.count(), 0);
  await page.selectOption("#target", "779");
  assert.equal(await page.locator('[data-im3-written="779"]').count(), 1);
  assert.equal(await guide.count(), 0);
});

test("keep the shared arc question independent of the scheduled test and written check", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#shared-589", import.meta.url).href);
  const prompt = await page.innerText("#return > p");
  assert.doesNotMatch(prompt, /140°|112\.5°/);
  assert.match(prompt, /28 meters.*67\.5°/);
  await page.click("#showKey");
  assert.match(await page.innerText("#return .key"), /3π\/8.*21π\/2 meters/);
  assert.match(await page.innerText("#next"), /IM3 9\.1 · 9b/);
  await page.selectOption("#target", "821");
  assert.match(await page.innerText("#next"), /IM3 7\.5 · 7j/);
  assert.equal(await page.locator('[data-im3-written="589"]').count(), 0);
});

test("check composition domains at entry, return and confirmation for both courses", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  for (const view of ["shared", "prerequisites"]) {
    await page.goto(new URL("../../../outputs/hs-curriculum-review.html?" + view + "#" + view + "-780", import.meta.url).href);
    for (const [stage, prompt, key] of [
      ["entry", /2x − 3.*x ≥ 0.*x \+ 4/, /x ≥ −4.*x ≥ 0.*−2.*undefined/],
      ["return", /p.*q.*domain.*order/, /\{1, 3\}.*\{2, 4\}/],
      ["confirm", /3t \+ 2.*√\(1 − t\)/, /t ≤ 1.*t ≤ −1\/3.*3√2 \+ 2.*√2.*undefined/],
    ]) {
      await page.selectOption("#component", stage);
      const question = await page.innerText("#return > p");
      assert.match(question, prompt, stage);
      assert.equal(await page.locator(".key:visible").count(), 0);
      await page.click("#showKey");
      assert.match(await page.innerText("#return .key"), key, stage);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
});

test("follow an IM3 inverse error to the log conversion check and retire the suggestion after a correction", async (t) => {
  const credit = JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json", import.meta.url,
  ), "utf8"));
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click();
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  const lines = (attempt, score) => credit.standards[credit.assigned["6.1-4"]].map(({code, scope, plus}) =>
    ["2026-12-0" + (attempt + 1) + "T10:30:00.000Z", "6.1", "4", attempt, score, 5, code, scope, plus ? 1 : 0].join("\t"));
  const review = page.getByRole("button", { name: "Review pasted evidence", exact: true });
  const list = page.locator("#im3-review-list");
  const worksheet = list.locator('a[href="#prerequisites-904"]');
  await page.fill("#im3-evidence", lines(1, 2).join("\n"));
  await review.click();
  assert.equal(await worksheet.count(), 1);
  assert.match(await list.innerText(), /score alone cannot identify/i);
  assert.equal(await list.locator("[data-im3-written]").count(), 0);
  const [sheet] = await Promise.all([page.waitForEvent("popup"), worksheet.click()]);
  await sheet.waitForLoadState();
  assert.match(await sheet.innerText("#relation"), /800 → 904 · Draft/);
  assert.match(await sheet.innerText("#next"), /IM3 6\.1 · 6a/);
  await sheet.close();
  await page.fill("#im3-evidence", [...lines(2, 5), ...lines(1, 2)].join("\n"));
  await review.click();
  assert.equal(await worksheet.count(), 0);
  assert.equal(await list.locator('option[value="M"]').count(), 0);
  assert.match(await list.innerText(), /Attempt 2/);
});

test("check the allowed input of a composition and reflect exponentials with initial value one", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(
    new URL("../../../outputs/hs-curriculum-review.html#prerequisites-899", import.meta.url).href,
  );
  const question = page.locator("#return > p");
  const key = page.locator("#return .key");
  for (const [stage, prompt, answer] of [
    ["entry", /43 − 3t/, /0 ≤ t ≤ 43\/3.*4 cm/],
    ["return", /20 − 4t/, /0 ≤ t ≤ 5.*2 m/],
    ["confirm", /6\/√\(u − 4\)/, /0 ≤ t < 7.*zero.*negative.*6\/√21.*t = 4/],
  ]) {
    await page.selectOption("#component", stage);
    assert.match(await question.innerText(), prompt);
    assert.equal(await key.isVisible(), false);
    await page.click("#showKey");
    assert.match(await key.innerText(), answer);
  }
  await page.selectOption("#target", "902");
  for (const [stage, base, exponent] of [
    ["entry", 6, 1],
    ["return", 7, 1],
    ["confirm", 3, -1],
  ]) {
    await page.selectOption("#component", stage);
    const factor = exponent === 1 ? base : "(1/" + base + ")";
    assert.ok((await question.innerText()).includes("y = " + factor + "ˣ."));
    assert.equal(await key.isVisible(), false);
    await page.click("#showKey");
    const answer = await key.innerText();
    for (const x of [-1, 0, 1, 2]) {
      const input = x === -1 ? "1/" + base : base ** x;
      const output = String(exponent * x).replace("-", "−");
      const pair = "(" + input + ", " + output + ")";
      assert.ok(answer.includes(pair), stage + " " + pair);
    }
    assert.match(answer, /x = 0/);
    assert.match(answer, /x > 0/);
    assert.match(answer, exponent === 1 ? /increasing.*concave down/ : /decreasing.*concave up/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});


test("construct three fresh tangent branches from unit circle slopes", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-919", import.meta.url).href);
  for (const [stage, bounds, labels, values] of [
    ["entry", "−5π/2 < θ < −3π/2", "−13π/6, −2π, −11π/6", "−√3/3, 0, √3/3"],
    ["return", "3π/2 < θ < 5π/2", "5π/3, 2π, 9π/4", "−√3, 0, 1"],
    ["confirm", "5π/2 < θ < 7π/2", "17π/6, 3π, 10π/3", "−√3/3, 0, √3"],
  ]) {
    await page.selectOption("#component", stage);
    assert.equal(await page.locator("#sheet [data-check], #sheet .key:visible").count(), 0);
    const prompt = await page.innerText("#return > p");
    assert.ok(prompt.includes(bounds) && prompt.includes(labels), stage);
    assert.match(prompt, /unit circle/i);
    assert.match(prompt, /asymptotes/);
    await page.click("#showKey");
    const key = await page.innerText("#return .key");
    assert.ok(key.includes(values), stage);
    assert.match(key, /y\/x/);
    assert.match(key, /−∞.*\+∞/);
    assert.match(key, /half turn/i);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});


test("separate direction, inverse maps and feasible recovery in Unit 4 placement", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-929", import.meta.url).href);
  async function problem(id, stage) {
    await page.selectOption("#target", id);
    await page.selectOption("#component", stage);
    assert.equal(await page.locator(".key:visible, [data-check]").count(), 0);
    const question = await page.innerText("#return > p");
    await page.click("#showKey");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return [question, await page.innerText("#return .key p")];
  }
  const [motion, rates] = await problem("929", "confirm");
  assert.match(motion, /2s².*3s\(s² − 1\).*\[1, 3\]/);
  assert.match(rates, /0 and 9.*vertical.*undefined.*same point.*no unique secant.*horizontal.*slope 0.*6 and 18.*slope (?:is )?(?:18\/6 = )?3/i);
  for (const [stage, inverse, input] of [
    ["entry", "(0, 1/2) and (1, 0)", "(2, 6)"],
    ["return", "(0, 1) and (−1, 2)", "(−3, −10)"],
    ["confirm", "(1, −1/2) and (0, 1/2)", "(−2, 5)"],
  ]) {
    const [question, key] = await problem("940", stage);
    assert.match(question, /reverse order.*inverse.*both products/i);
    assert.ok(key.includes(inverse) && key.includes(input), stage);
    assert.match(key, /MN = NM = I/);
  }
  for (const [stage, observed, recovered] of [
    ["entry", "(44, 76)", "(65, 55)"],
    ["return", "(35, 65)", "(20, 80)"],
    ["confirm", "(64, 76)", "(85, 55)"],
  ]) {
    const [question, key] = await problem("968", stage);
    assert.ok(question.includes(observed) && !question.includes(recovered), stage);
    assert.ok(key.includes(recovered), stage);
    assert.match(key, /forward/i);
    if (stage === "confirm") assert.match(key, /−0\.4.*\(90, 50\).*\(−15, 155\)/);
  }
  await page.getByRole("button", { name: "Component checks" }).click();
  const [, inverse] = await problem("940", "return");
  assert.match(inverse, /MN = NM = I.*\(1, 2\)/);
});
test("separate double zeros, holes and repeated denominator factors on rational sign charts", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(
    new URL("../../../outputs/hs-curriculum-review.html#prerequisites-880", import.meta.url).href,
  );
  for (const [stage, factor, exclusions, result] of [
    ["entry", "(x − 4)²", "Exclude −6 and −3", "(−∞, −6) ∪ (−6, −3) ∪ {4}"],
    ["return", "(x + 2)²", "Exclude −2 and 1", "[−3, −2) ∪ (−2, 1) ∪ (1, ∞)"],
    ["confirm", "(x + 1)²", "Exclude −5 and 2", "(−5, −1) ∪ (−1, 2) ∪ (2, ∞)"],
  ]) {
    await page.selectOption("#component", stage);
    assert.ok((await page.innerText("#return > p")).includes(factor));
    assert.equal(await page.locator(".key:visible").count(), 0);
    await page.click("#showKey");
    const text = await page.innerText("#return .key");
    assert.ok(text.includes(exclusions));
    assert.ok(text.includes(result));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("count the new Unit 3 worked examples without granting polar graphing a Common Core skill", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html",import.meta.url),"utf8")
      .split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  const circle = data.standards.find(row=>row["Common Core"]==="G-GPE.A.1");
  assert.equal(circle["APPC status"],"Worked only");
  assert.equal(circle["APPC direct rows"]+circle["APPC component rows"],"");
  for(const [topic,number,objectives] of [["3.8",6,["B","C"]],["3.12",6,["B"]],["3.14",5,["A"]]]){
    const lesson = data.lessons.find(x=>x.Lesson==="APPC."+topic);
    assert.equal(Number(lesson["Worked example count"]),number);
    const id = "math.us-hs.example.ap-precalc."+topic+".00"+number;
    const matches = data.objectives.filter(x=>x["Direct Worked examples"].split(" | ").includes(id));
    assert.deepEqual(matches.map(x=>x.Objective),objectives.map(x=>"APPC-"+topic+"."+x));
    if(topic==="3.14"){
      assert.equal(lesson["Direct high school codes"],"");
      assert.equal(lesson["Component high school codes"],"");
    }
  }
});

test("place AP worked examples by objective and distinguish partial operations", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  for (const [topic, count] of [
    ["1.1", 15], ["1.2", 10], ["1.3", 3], ["1.6", 8], ["1.14", 6],
    ["2.1", 3], ["2.6", 4], ["4.4", 3], ["4.9", 2],
  ]) {
    const row = data.lessons.find(item => item.Lesson === "APPC." + topic);
    assert.equal(Number(row["Worked example count"]), count, topic);
  }
  for (const [suffix, direct, other] of [
    ["1.1.A", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15]],
    ["1.2.A", [1, 2, 10]],
    ["1.2.B", [3, 4, 5, 6, 7, 8, 9]],
    ["1.3.A", [1, 3]],
    ["1.3.B", [1, 2, 3]],
    ["1.6.A", [1, 3, 4, 5, 6, 7, 8]],
    ["1.14.A", [2, 3, 5]],
    ["1.14.C", [1, 2, 3, 6]],
    ["2.1.A", [1, 3]],
    ["2.1.B", [2, 3]],
    ["2.6.A", [3], [1]],
    ["2.6.B", [4], [2]],
    ["4.4.A", [3], [1, 2]],
    ["4.8.B", [1], [3]],
    ["4.9.A", [2], [1]],
    ["4.11.B", [1, 2], []],
  ]) {
    const row = data.objectives.find(item => item.Objective === "APPC-" + suffix);
    const prefix = "math.us-hs.example.ap-precalc." + suffix.slice(0, -1);
    const ids = numbers => numbers.map(n => prefix + String(n).padStart(3, "0")).join(" | ");
    assert.equal(row["Direct Worked examples"], ids(direct), suffix);
    if (other) assert.equal(row["Other Worked examples"], ids(other), suffix);
  }
});

test("separate inverse values, rational models and inequality evidence in AP tasks", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const check = id => data.objectives.find(row => row.Objective === "APPC-" + id)["Teacher check"];
  assert.match(check("1.14.B"), /concentration.*inverse variation/);
  assert.match(check("1.14.C"), /20.*interpolation.*33.*residual/);
  assert.match(check("2.13.A"), /1\(a.*1\(d\).*5.*create/);
  const pairs = data.objectives.find(row => row.Objective === "APPC-2.8.A");
  assert.equal(pairs["Direct Worked examples"], "math.us-hs.example.ap-precalc.2.8.004");
  assert.equal(pairs["Independent problem"], "Problem 5");
  assert.match(pairs["Teacher check"], /F-BF\.B\.4c.*F-BF\.B\.4a/);
  for (const [code, count] of [["F-BF.B.4a", "10"], ["F-BF.B.4c", "6"]]) {
    const standard = data.standards.find(row => row["Common Core"] === code);
    assert.equal(standard["Worked links"], count, code);
  }
});

test("count AP worked links without granting a matrix skill for an example", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  for (const [code, count] of [
    ["F-BF.A.1a", 22], ["F-BF.A.2", 21], ["F-IF.A.2", 29], ["F-IF.B.4", 80],
    ["F-IF.B.6", 39], ["F-IF.C.7c", 15], ["F-LE.A.2", 35], ["N-VM.B.4", 3],
    ["N-VM.C.8", 3], ["N-VM.C.9", 1], ["N-VM.C.11", 3],
  ]) {
    const row = data.standards.find(item => item["Common Core"] === code);
    assert.equal(Number(row["Worked links"]), count, code);
    if (code === "N-VM.C.9") {
      assert.equal(row["APPC status"], "Worked only");
      assert.equal(row["APPC direct rows"] + row["APPC component rows"], "");
    }
  }
});

test("check the missed method and return to that part of the combined objective", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 360, height: 820 } });
  const page = await context.newPage();
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  for (const [id, index, skill, prompt] of [
    ["IM1-M05-O10", 0, 141, /37.*42|42.*37/],
    ["IM2-M09-A4", 2, 195, /number lines/i],
    ["IM2-M09-A6", 0, 56, /graph|plot/i],
    ["IM3-M08-O05", 0, 998, /crossing/i],
    ["IM3-M07-O08", 3, 973, /above|below/],
    ["APPC-2.13.A", 0, 804, /common logarithms/],
  ]) {
    await page.goto(report.href + "#objective-" + id);
    await page.reload();
    const article = page.locator("#sheet article").nth(index);
    const original = await article.locator(":scope > p").innerText();
    await page.click("#showKey");
    const link = article.locator('[data-part-check="' + skill + '"]');
    assert.equal(await link.count(), 1, id);
    const [practice] = await Promise.all([page.waitForEvent("popup"), link.click()]);
    await practice.waitForLoadState();
    assert.equal(await practice.inputValue("#target"), String(skill));
    assert.equal(await practice.inputValue("#component"), "entry");
    assert.match(await practice.innerText("#return > p"), prompt);
    assert.equal(await practice.locator(".key:visible").count(), 0);
    await practice.close();
    const retry = article.getByRole("button", { name: "Return after help to part " + (index + 1) });
    await retry.click();
    assert.equal(new URL(page.url()).hash, "#objective-" + id + "-return");
    assert.equal(await page.inputValue("#stage"), "Return after help");
    assert.notEqual(await article.locator(":scope > p").innerText(), original);
    assert.equal(await page.locator("#sheet h3:focus").innerText(), "Part " + (index + 1));
    assert.equal(await page.locator(".key:visible").count(), 0);
    assert.equal(await page.locator("#showKey").getAttribute("aria-pressed"), "false");
    await page.click("#showKey");
    assert.equal(await page.locator("#sheet button").count(), 0);
    if (id === "APPC-2.13.A") {
      assert.equal(await article.locator('[data-part-check="684"]').count(), 1);
      assert.equal(await article.locator('[data-part-check="804"]').count(), 0);
    }
  }
});

test("check each method for all eleven combined objectives on separate student copies", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport: { width: 390, height: 850 } });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(report.href);
  await page.getByRole("button", { name: "Objectives", exact: true }).click();
  await page.selectOption("#filter", { label: "Verify the combined evidence before credit" });
  const list = page.locator("#list details");
  assert.equal(await list.count(), 11);
  const checks = list.getByRole("link", { name: "Check all methods", includeHidden: true });
  assert.equal(await checks.count(), 11);
  const expected = await page.evaluate(() => db.objectives
    .filter(o => o["Review decision"] === "Verify the combined evidence before credit")
    .map(o => [o.Objective, o["Separate evidence"].split(" | ").filter(n => /^\d+$/.test(n))]));
  let count = 0;
  for (const [i, [id, rows]] of expected.entries()) {
    const link = checks.nth(i);
    assert.equal(await link.getAttribute("href"), "#objective-" + id);
    assert.equal(await link.getAttribute("target"), "_blank");
    await list.nth(i).locator("summary").click();
    const open = page.waitForEvent("popup");
    await link.click();
    const sheet = await open;
    sheet.setDefaultTimeout(6000);
    await sheet.waitForSelector("#sheet article");
    assert.equal(await sheet.locator("#stage option").count(), 3);
    const copies = new Set();
    for (const [index, label] of ["Direct entry", "Return after help", "Independent confirmation"].entries()) {
      await sheet.selectOption("#stage", { label });
      const student = await sheet.innerText("#sheet");
      assert.ok(student.includes(id) && student.includes(label), student);
      assert.equal(await sheet.locator("#showKey").getAttribute("aria-pressed"), "false");
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      copies.add(await sheet.innerText("#scenario"));
      await sheet.click("#showKey");
      const parts = await sheet.locator("#sheet article").evaluateAll(articles => articles.map(a => [
        a.querySelector("p").textContent,
        a.querySelector(".key p").textContent,
        a.querySelector(".key a").hash,
        a.querySelector(".key p:nth-of-type(2)").textContent,
      ]));
      assert.equal(await sheet.locator(".key:visible").count(), parts.length);
      const methods = await sheet.locator("#sheet article").evaluateAll(articles =>
        articles.map(a => [...a.querySelectorAll("[data-part-check]")].map(link => {
          const row = link.dataset.partCheck;
          if (!entryWorksheet(row) || link.hash !== (sharedIds.includes(row) ? "#shared-" : "#entry-") + row ||
              link.target !== "_blank" || link.rel !== "noopener noreferrer" || !link.closest(".key"))
            throw Error("Invalid method link for " + row);
          return Number(row);
        })));
      const required = parts.map(([, , hash]) => [Number(hash.slice(8))]);
      if (id === "IM1-M05-O10") required[0] = [141, 143];
      if (id === "IM2-M09-A4") required[1] = required[2] = [203, 195];
      if (id === "IM2-M09-A6") required[0] = [56, 230];
      if (id === "IM3-M08-O05") required[0] = [998];
      if (id === "APPC-2.13.A") {
        required[0] = [index === 1 ? 684 : 804];
        required[1] = [802];
        assert.match(await sheet.locator("article").nth(2).locator("[data-part-check]").innerText(), /exponential inequality/);
        assert.match(await sheet.locator("article").nth(3).locator("[data-part-check]").innerText(), /logarithmic inequality/);
      }
      assert.deepEqual(methods, required, id + " " + label);
      assert.equal(await sheet.locator("#sheet button").count(), index ? 0 : parts.length);
      count += parts.length;
      if (id === "IM3-M08-O05") {
        assert.deepEqual(parts.map(p => p[2]), ["#skills-832", "#skills-832", "#skills-628"]);
        assert.ok(parts[2][1].includes(["2.95", "3.64", "2.6"][index]));
        const review = sheet.locator(".key").last();
        assert.match(await review.innerText(), /IM2 7.6 .+no school objective.*IM3 8.4 .+partial operation/i);
        assert.equal(await review.locator('a[href="#shared-628"]').count(), 1);
      }
      if (id === "IM3-M07-O08") {
        assert.deepEqual(parts.map(p => p[2]), ["#skills-822", "#skills-823", "#skills-824", "#skills-973"]);
        if (index === 2) assert.match(parts[0][1], /no real solution/);
      }
      if (id === "IM1-M07-O05")
        assert.equal(await sheet.locator('.key a[href="#checks-482"]').count(), 1);
      if (id === "IM2-M05-A9" && index === 1) assert.match(parts[1][1], /exterior/);
      if (id === "APPC-2.13.A") {
        assert.deepEqual(parts.map(p => p[2]), ["#skills-905", "#skills-905", "#skills-906", "#skills-906"]);
        if (index === 2) assert.match(parts[3][1], /\[1, 10\)/);
      }
      assert.deepEqual(new Set(parts.map(([, , ref]) => ref)), new Set(rows.map(n => "#skills-" + n)), id);
      for (const [prompt, answer, , guidance] of parts) {
        assert.ok(prompt.trim() && answer.trim() && guidance.trim());
        assert.ok(student.includes(prompt) && !student.includes(answer) && !student.includes(guidance), id);
      }
      assert.ok(await sheet.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      await sheet.emulateMedia({ media: "print" });
      assert.equal(await sheet.locator(".tools:visible,.key:visible").count(), 0);
      assert.equal(await sheet.innerText("#sheet"), student, id + " " + index);
      await sheet.emulateMedia({ media: "screen" });
      if (index) {
        const url = sheet.url();
        await sheet.reload();
        const copy = await context.newPage();
        await copy.goto(url);
        for (const reopened of [sheet, copy]) {
          assert.equal(await reopened.inputValue("#stage"), label, id);
          assert.equal(await reopened.innerText("#sheet"), student, id);
          assert.equal(await reopened.locator("#showKey").getAttribute("aria-pressed"), "false");
          assert.equal(await reopened.locator(".key:visible").count(), 0);
          await reopened.emulateMedia({ media: "print" });
          assert.equal(await reopened.innerText("#sheet"), student, id);
          assert.equal(await reopened.locator(".tools:visible,.key:visible").count(), 0);
          await reopened.emulateMedia({ media: "screen" });
        }
        await copy.close();
      }
    }
    assert.equal(copies.size, 3, id);
    await sheet.selectOption("#stage", { label: "Direct entry" });
    assert.equal(new URL(sheet.url()).hash, "#objective-" + id);
    await sheet.close();
  }
  assert.equal(count, 90);
  for (const invalid of ["APPC-4.8.D", "IM3-M08-O05-key", "IM3-M08-O05-return-confirm"]) {
    await page.goto(report.href + "#objective-" + invalid);
    await page.reload();
    assert.equal(await page.locator("#sheet").count(), 0);
    assert.match(await page.innerText("h2"), /Course coverage/);
  }
});

async function comparisonPage(t) {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Score comparison" }).click();
  return page;
}

test("keep MAP matches and student reviews in separate private tabs", async (t) => {
  const student = await comparisonPage(t);
  await student.getByRole("button", { name: "Student progress", exact: true }).click();
  const prepare = async (key, status) => {
    await student.fill("#review-key", key);
    await student.fill("#standard-results", "F-BF.B.3 - " + status);
    await student.click("#progress");
    await student.click("#manual-review summary");
    await student.fill("#manual-earlier", "2026-09-01");
    await student.fill("#manual-current", "2026-10-01");
    await student.click("#manual-prepare");
    const row = await student.inputValue("#manual-export");
    assert.equal(row, [key, "2026-10-01", "F-BF.B.3", status].join("\t"));
    return row;
  };
  async function separateTab(source, name, hash) {
    const link = source.getByRole("link", { name, exact: true });
    assert.equal(await link.count(), 1, name);
    assert.equal(await link.getAttribute("href"), hash);
    assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
    const opened = source.waitForEvent("popup");
    await link.press("Enter");
    const tab = await opened;
    await tab.waitForLoadState();
    assert.equal(tab.url(), new URL(hash, source.url()).href);
    assert.equal(await tab.evaluate(() => window.opener), null);
    assert.ok(await tab.locator("body.private-review").count());
    assert.ok(await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return tab;
  }
  const row = await prepare("test_a", "D");
  const group = await separateTab(student, "Open score comparison in a new tab", "#match-dated");
  assert.equal(await group.getAttribute("#match", "aria-pressed"), "true");
  assert.equal(await group.inputValue("#scores"), "");
  assert.equal(await group.inputValue("#work"), "");
  assert.equal(await student.inputValue("#manual-export"), row);
  const keys = ["test_a", "test_b", "test_c"];
  const testRows = keys.map((key, i) =>
    [key, "2026-10-12", "IM2", "1.1", "Fall", "Functions", i === 0 ? 180 : 210].join(","),
  ).join("\n");
  await group.selectOption("#pick", "IM2 · Functions");
  await group.fill("#scope", "F-BF.B.3");
  await group.fill("#scores", testRows);
  await group.fill("#work", row);
  for (const key of keys.slice(1)) {
    await student.click("#clear-student");
    assert.equal(await student.inputValue("#review-key"), "");
    assert.equal(await group.inputValue("#scores"), testRows);
    const next = await prepare(key, "M");
    await group.fill("#work", (await group.inputValue("#work")) + "\n" + next);
  }
  await group.click("#calc");
  assert.match(await group.innerText("output"), /IM2 · Functions.*3 pairs · Pearson r = 1\.000/);
  const fresh = await separateTab(group, "Open student progress in a new tab", "#student-progress");
  assert.equal(await fresh.inputValue("#review-key"), "");
  assert.equal(await fresh.inputValue("#standard-results"), "");
  await fresh.close();
  assert.equal(await group.inputValue("#scores"), testRows);
  await group.click("#clear");
  assert.equal(await group.inputValue("#work"), "");
  assert.equal(await student.inputValue("#review-key"), "test_c");
});

test("reject empty MAP columns and retained evidence after a term change", async (t) => {
  const page = await comparisonPage(t);
  for (const line of ["50\t\t210", "50\t210\t", "\t50\t210"]) {
    await page.fill("textarea", line + "\n0,180\n100,240");
    await page.click("#calc");
    assert.match(await page.innerText("output"), /Check row 1/);
  }
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  const work = "A,2026-09-01,F-IF.B.6,M";
  await page.fill("#work", work);
  await page.fill("#scores", "A,2026-10-02,IM1,1.1,Fall,Functions,210");
  await page.click("#calc");
  assert.match(await page.innerText("output"), /1 pair/);
  await page.fill("#scores", "A,2026-12-02,IM1,1.1,Winter,Functions,210");
  for (const amended of [
    work + " ",
    work + "\nB,2026-09-02,F-IF.B.6,M",
    work.replaceAll(",", "\t"),
  ]) {
    await page.fill("#work", amended);
    await page.click("#calc");
    assert.match(await page.innerText("output"), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
  }
});

test("keep MAP evidence in its term after an invalid scope or review date", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  const keys = ["A", "B", "C"];
  const work = keys.map((key, i) => [key, "2026-09-01", "F-IF.B.6", i === 1 ? "D" : "M"].join(",")).join("\n");
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    const overall = kind === "overall";
    await page.selectOption("#pick", overall ? "IM1 · Overall" : "IM1 · Functions");
    const calculate = async (season, invalid = false) => {
      const date = season === "Fall" ? "2026-10-02" : "2026-12-02";
      const scores = kind === "range" ? ["205-215","175-185","205-215"] : [210,180,210];
      if (invalid) scores[2] = String(scores[2]) + "?";
      await page.fill("#scores", keys.map((key, i) =>
        [key, date, "IM1", "1.1", season, overall ? "RIT Score" : "Functions", scores[i]].join(",")).join("\n"));
      await page.click("#calc");
      return page.innerText("output");
    };
    for (const [scope, baseline, error, invalid] of [
      ["F-IF.B.6","",/Check test row 3/,true],
      ["F-IF.B.6 HSF-IF.B.6","",/Check the scope/],
      ["F-IF.B.6","2026-10-02",/earlier review date before each test/],
    ]) {
      await page.click("#clear");
      await page.fill("#work", work);
      await page.fill("#scope", scope);
      await page.fill("#baseline", baseline);
      assert.match(await calculate("Fall", invalid), error);
      await page.fill("#scope", "F-IF.B.6");
      await page.fill("#baseline", "");
      assert.match(await calculate("Winter"), /term or year/i, kind);
      assert.equal(await page.innerText("#matches"), "");
      assert.equal(await page.innerText("#cohort"), "");
      const valid = kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1\.000/;
      assert.match(await calculate("Fall"), valid);
      await page.click("#clear");
      await page.fill("#scope", "F-IF.B.6");
      await page.fill("#work", work);
      assert.match(await calculate("Winter"), valid);
    }
  }
});

test("keep MAP decisions in their term after a missing or extra score column", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  const keys = ["A", "B", "C"];
  const start = async () => {
    await page.click("#clear");
    await page.fill("#scope", "F-IF.B.6");
    await page.fill("#work", keys.map((key, i) =>
      [key, "2026-09-01", "F-IF.B.6", i === 1 ? "D" : "M"].join(",")).join("\n"));
  };
  const calculate = async (rows) => {
    await page.fill("#scores", rows.map(row => row.join("\t")).join("\n"));
    await page.click("#calc");
    return page.innerText("output");
  };
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    const overall = kind === "overall";
    await page.selectOption("#pick", overall ? "IM1 · Overall" : "IM1 · Functions");
    const results = kind === "range" ? ["205-215", "175-185", "205-215"] : [210, 180, 210];
    const scores = (date, term) => keys.map((key, i) =>
      [key, date, "IM1", "1.1", term, overall ? "RIT Score" : "Functions", results[i]]);
    const fall = scores("2026-10-02", "Fall");
    const winter = scores("2026-12-02", "Winter");
    const valid = kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1\.000/;
    for (const row of [fall[2].slice(0, 6), [...fall[2], ""], [...fall[2], results[0]]]) {
      await start();
      assert.match(await calculate([fall[0], fall[1], row]), /test row 3.*seven fields/i);
      assert.match(await calculate(winter), /term or year/i);
      assert.equal(await page.innerText("#matches"), "");
      assert.equal(await page.innerText("#cohort"), "");
      assert.match(await calculate(fall), valid);
      await start();
      assert.match(await calculate(winter), valid);
    }
    // Neither a mixed roster nor an incomplete test identity can establish a term.
    for (const rows of [[fall[0].slice(0, 6), winter[1]], [fall[0], fall[1].slice(0, 5)]]) {
      await start();
      assert.match(await calculate(rows), /test row 2/i);
      assert.match(await calculate(winter), valid);
    }
  }
});

test("keep MAP decisions in their term after a duplicate test key", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  const keys = ["A", "B", "C"];
  const work = keys.map((key, i) => [key, "2026-09-01", "F-BF.B.3", i === 1 ? "D" : "M"].join(",")).join("\n");
  const start = async () => {
    await page.click("#clear");
    await page.fill("#scope", "F-BF.B.3");
    await page.fill("#work", work);
  };
  const calculate = async (rows) => {
    await page.fill("#scores", rows.join("\n"));
    await page.click("#calc");
    return page.innerText("output");
  };
  for (const [course, kind] of [["IM1", "area"], ["IM2", "range"], ["IM3", "overall"]]) {
    await page.selectOption("#score-kind", kind);
    const area = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#pick", course + " · " + area);
    const scores = (term, date) => keys.map((key, i) =>
      [key, date, course, "1.1", term, area, kind === "range" ? "200-210" : i === 1 ? 180 : 210].join(","));
    const fall = scores("Fall", "2026-10-02");
    const winter = scores("Winter", "2026-12-02");
    const valid = kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1\.000/;
    await start();
    assert.match(await calculate([...fall, fall[0]]), /Duplicate test key on test row 4/);
    assert.match(await calculate(winter), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.innerText("#cohort"), "");
    assert.match(await calculate(fall), valid);
    await start();
    assert.match(await calculate(winter), valid);
    // A duplicate must not establish a period when a later row belongs to another term.
    await start();
    assert.match(await calculate([fall[0], fall[0], winter[1]]), /test row/);
    assert.match(await calculate(winter), valid);
  }
});

test("keep MAP evidence in its original term when every decision needs correction", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const [course, kind, code, invalid] of [
    ["IM1", "area", "F-IF.B.6", ",?"],
    ["IM2", "range", "F-BF.B.3", ""],
    ["IM3", "overall", "F-BF.B.3", ",M,D"],
  ]) {
    const area = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#score-kind", kind);
    await page.selectOption("#pick", course + " · " + area);
    await page.fill("#scope", code);
    const keys = ["A", "B", "C"];
    const scores = (date, term) => keys.map((key) =>
      [key, date, course, "1.1", term, area, kind === "range" ? "200-210" : key === "B" ? 180 : 210].join(","),
    ).join("\n");
    const fall = scores("2026-10-02", "Fall");
    const winter = scores("2026-12-02", "Winter");
    const corrected = keys.map((key) =>
      [key, "2026-09-01", code, key === "B" ? "D" : "M"].join("\t"),
    ).join("\n");
    const calculate = async (tests, work) => {
      await page.fill("#scores", tests);
      await page.fill("#work", work);
      await page.click("#calc");
      return page.innerText("output");
    };
    const broken = keys.map((key) => key + ",2026-09-01,HS" + code + invalid).join("\n");
    assert.match(await calculate(fall, broken), /Check evidence row 1/);
    assert.match(await calculate(winter, corrected), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.innerText("#cohort"), "");
    const valid = kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1\.000/;
    assert.match(await calculate(fall, corrected), valid);
    await page.click("#clear");
    await page.fill("#scope", code);
    assert.match(await calculate(winter, corrected), valid);
  }
});

test("keep valid MAP decisions in their term after an evidence error", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  const fall = "A,2026-10-02,IM1,1.1,Fall,Functions,210";
  const winter = "A,2026-12-02,IM1,1.1,Winter,Functions,210";
  const work = "A,2026-09-01,F-IF.B.6,M";
  const changed = "A,2026-11-01,F-IF.B.6,D";
  const calculate = async (scores, decisions) => {
    await page.fill("#scores", scores);
    await page.fill("#work", decisions);
    await page.click("#calc");
    return page.innerText("output");
  };
  for (const [rows, error] of [
    [work + "\n" + work, /Duplicate decision on evidence row 2/],
    ["B,2026-09-01,F-IF.B.6,?\n" + work, /Check evidence row 1/],
  ]) {
    await page.click("#clear");
    await page.fill("#scope", "F-IF.B.6");
    assert.match(await calculate(fall, rows), error);
    assert.match(await calculate(winter, work), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.innerText("#cohort"), "");
    assert.match(await calculate(fall, work.replace(",M", ",D")), /1 pair/);
    assert.match(await calculate(winter, changed), /1 pair/);
    assert.match(await calculate(winter, work), /term or year/i);
    await page.click("#clear");
    await page.fill("#scope", "F-IF.B.6");
    assert.match(await calculate(winter, work), /1 pair/);
  }
  // A duplicate must not let another term produce a correlation for the same three keys.
  await page.click("#clear");
  await page.fill("#scope", "F-IF.B.6");
  const cohort = row => [row, row.replace(/^A/, "B").replace(/210$/, "180").replace(/,M$/, ",D"), row.replace(/^A/, "C")].join("\n");
  const repeated = cohort(work) + "\nB,2026-09-01,F-IF.B.6,D";
  assert.match(await calculate(cohort(fall), repeated), /Duplicate decision on evidence row 4/);
  assert.match(await calculate(cohort(winter), cohort(work)), /term or year/i);
  assert.equal(await page.innerText("#matches"), "");
  assert.equal(await page.innerText("#cohort"), "");
  assert.match(await calculate(cohort(fall), cohort(work)), /3 pairs · Pearson r = 1.000/);
  // A term conflict for A must not release the separate Winter decisions for B, C and D.
  await page.click("#clear");
  await page.fill("#scope", "F-IF.B.6");
  const others = row => cohort(row).replace(/^A/, "D");
  assert.match(await calculate(fall, work), /1 pair/);
  assert.match(await calculate(winter + "\n" + others(winter), work + "\n" + others(work)), /term or year/i);
  assert.match(await calculate(others(fall), others(work)), /term or year/i);
  assert.equal(await page.innerText("#matches"), "");
  assert.equal(await page.innerText("#cohort"), "");
  assert.match(await calculate(others(winter), others(work)), /3 pairs · Pearson r = 1.000/);
  assert.match(await calculate(fall, work), /1 pair/);
  await page.click("#clear");
  await page.fill("#scope", "F-IF.B.6");
  assert.match(await calculate(others(fall), others(work)), /3 pairs · Pearson r = 1.000/);
  // An invalid roster or a term conflict must leave all previous decisions intact.
  await page.click("#clear");
  await page.fill("#scope", "F-IF.B.6");
  const other = "A,2026-09-02,F-IF.B.6,D";
  assert.match(await calculate(fall, work), /1 pair/);
  assert.match(await calculate(winter + "\nB,2026-12-03", other + "\n" + work), /test row 2/);
  assert.match(await calculate(winter, other + "\n" + work), /term or year/i);
  assert.match(await calculate(fall, other + "\n" + work), /1 pair/);
  assert.match(await page.innerText("#matches"), /0%/);
});

test("review MAP area ranges separately for all school course fields", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  assert.equal(await page.locator("#score-kind").count(), 1);
  await page.selectOption("#score-kind", "range");
  assert.equal(await page.innerText("#calc"), "Review ranges");
  const kind = await page.locator("#score-kind").boundingBox();
  const scopeLabel = await page.locator("label:has(#pick)").boundingBox();
  assert.ok(scopeLabel.y >= kind.y + kind.height);
  const fields = [
    "Algebra and Quantities",
    "Functions",
    "Geometry",
    "Descriptive Statistics",
    "Algebra and Number",
    "Functions",
    "Geometry",
    "Applications of Probability",
    "Algebra and Number",
    "Functions",
    "Geometry",
    "Descriptive Statistics",
  ];
  const labels = await page.locator("#pick option").allTextContents();
  assert.equal(labels.length, 12);
  for (const [i, label] of labels.entries()) {
    await page.selectOption("#pick", label);
    const c = "Integrated Math " + label[2];
    const testName = "Growth: High School " + c + " CCSS Intl 2010 1.1";
    const field = "Mathematics: " + fields[i];
    assert.ok((await page.innerText("#format")).includes(field));
    assert.ok((await page.innerText("#format")).includes(testName));
    const codes = (await page.inputValue("#scope")).split(/\s+/);
    assert.equal(codes.length, [16, 19, 13, 10, 19, 14, 22, 7, 15, 15, 4, 1][i]);
    await page.fill("#scope", codes[0]);
    const row = ["A", "2026-05-01", c, testName, "Spring 2025-2026", field, "180-192"];
    const rows = ["180-192", "200-212", "220-232", "", "210-222"].map((v, j) =>
      [String.fromCharCode(65 + j), ...row.slice(1, -1), v].join("\t"),
    );
    await page.fill("#scores", rows.join("\n"));
    await page.fill(
      "#work",
      ["A", "B", "C", "D", "E"]
        .map((k) => [k, "2026-04-25", codes[0], k === "A" ? "D" : "M"].join(","))
        .concat("A,2026-05-01," + codes[0] + ",M", "E,2026-04-26," + codes[0] + ",U")
        .join("\n"),
    );
    await page.click("#calc");
    const output = await page.innerText("output");
    assert.match(output, /2 excluded tests .*3 ranges/);
    assert.deepEqual(new Set(await page.locator("#cohort dt").allTextContents()),
      new Set(codes.slice(0,1)));
    for (const row of await page.locator("#cohort dd").allTextContents())
      assert.match(row, /^2 of 3 mastered · 1 developing/);
    assert.doesNotMatch(output, /Pearson|r =|pairs|186/);
    assert.match(await page.locator("#matches summary").first().innerText(), /0%.*180-192 RIT/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (i === 7) {
      for (const [idx, value] of [
        [1, ""],
        [1, "2025-05-01"],
        [4, "Fall 2025-2026"],
        [3, testName.replace("Math 2", "Math 1")],
        [5, "RIT Score"],
        [5, "Mathematics: Probability"],
        [6, "220"],
        [6, "200-190"],
        [6, "0-100"],
        [6, "***"],
      ]) {
        const bad = [...row];
        bad[idx] = value;
        await page.fill("#scores", bad.join(","));
        await page.click("#calc");
        assert.match(await page.innerText("output"), /test row 1/);
        assert.equal(await page.innerText("#matches"), "");
      }
    }
  }
  await page.selectOption("#score-kind", "area");
  assert.equal(await page.inputValue("#work"), "");
  assert.equal(await page.inputValue("#scores"), "");
  assert.equal(await page.innerText("output"), "");
  assert.equal(await page.innerText("#matches"), "");
});

test("compare overall MAP scores with a fixed local course scope", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  assert.equal(await page.locator("#score-kind").count(), 1);
  await page.selectOption("#score-kind", "overall");
  const standards = JSON.parse(await page.textContent("#data")).standards;
  assert.equal(await page.locator("#pick option").count(), 3);
  for (const [c, count] of [
    ["IM1", 58],
    ["IM2", 62],
    ["IM3", 41],
  ]) {
    await page.selectOption("#pick", c + " · Overall");
    const codes = (await page.inputValue("#scope")).split(/\s+/);
    assert.equal(codes.length, count);
    assert.deepEqual(
      new Set(codes),
      new Set(
        standards
          .filter(
            (s) =>
              s["Grade or scope"] === "High school" && s["Integrated course reference"].includes(c),
          )
          .map((s) => s["Common Core"]),
      ),
    );
    const rows = ["A", "B", "C"]
      .map((k, i) =>
        [k, "2026-05-01", c, "1.1", "Spring", "RIT Score", i === 0 ? 180 : 210].join(","),
      )
      .join("\n");
    const work = codes.flatMap((code) =>
      ["A", "B", "C"].map((k) => [k, "2026-04-01", code, k === "A" ? "D" : "M"].join(",")),
    );
    await page.fill("#scores", rows);
    await page.fill("#work", work.join("\n"));
    await page.click("#calc");
    assert.match(await page.innerText("output"), /Overall .*3 pairs · Pearson r = 1.000/);
    assert.deepEqual(new Set(await page.locator("#cohort dt").allTextContents()),
      new Set(codes));
    for (const row of await page.locator("#cohort dd").allTextContents())
      assert.match(row, /^2 of 3 mastered · 1 developing/);
    await page.fill("#work", work.slice(1).join("\n"));
    await page.click("#calc");
    assert.match(await page.innerText("output"), /1 excluded test .*2 pairs/);
    await page.fill("#scope", codes[1]);
    await page.click("#calc");
    assert.match(await page.innerText("output"), /Selected subset.*3 pairs/);
    for (const wrong of ["Functions,180", "RIT Score,180-190", "RIT Score 10 Point Range,180"]) {
      await page.fill("#scores", rows.replace("RIT Score,180", wrong));
      await page.click("#calc");
      assert.match(await page.innerText("output"), /test row 1/);
    }
  }
  await page.click("#match");
  assert.equal(await page.locator("#score-kind").isVisible(), false);
  assert.equal(await page.locator("#pick option").count(), 12);
  assert.equal(await page.inputValue("textarea"), "");
});

test("check the AP 803 quotient again on entry, return and independent confirmation", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  for (const [stage, log, quotient] of [
    ["entry", "log₇(12)", "ln(12)/ln(7)"],
    ["return", "log₉(5)", "ln(5)/ln(9)"],
    ["confirm", "log₄(13)", "ln(13)/ln(4)"],
  ]) {
    const sheet = await browser.newPage({ viewport: { width: 360, height: 820 } });
    await sheet.goto(new URL("../../../outputs/hs-curriculum-review.html#" + stage + "-803", import.meta.url).href);
    assert.equal(await sheet.inputValue("#component"), stage);
    const question = await sheet.innerText("#return > p");
    assert.match(question, /expand.*(condense|one logarithm).*domain/i);
    assert.ok(question.includes("AP Topic 2.12 only") && question.includes(log), question);
    assert.ok(!question.includes(quotient));
    assert.equal(await sheet.locator(".key:visible").count(), 0);
    await sheet.click("#showKey");
    assert.ok((await sheet.innerText("#return .key")).includes(quotient));
    assert.ok(await sheet.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await sheet.close();
  }
});

test("practice change of base and a shifted natural logarithm from the IM3 and AP checks", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  for (const first of ["#shared-805", "#entry-805"]) {
    const sheet = await browser.newPage({ viewport: { width: 360, height: 820 } });
    await sheet.goto(new URL("../../../outputs/hs-curriculum-review.html" + first, import.meta.url).href);
    assert.equal(await sheet.inputValue("#target"), "805");
    for (const [stage, power, arg, base, domain, equation] of [
      ["entry", "log₃(7)", 7, 3, "v > 2", "ln(v − 2) = 3"],
      ["return", "log₅(2)", 2, 5, "w > −4", "ln(w + 4) = 2"],
      ["confirm", "log₄(0.6)", 0.6, 4, "t < 8", "ln(8 − t) = −2"],
    ]) {
      if (stage !== "entry") await sheet.selectOption("#component", stage);
      const question = await sheet.innerText("#return > p");
      assert.ok(question.includes(power));
      assert.match(question, /change of base.*four decimal places/i);
      assert.match(question, /natural logarithm.*domain/i);
      const result = (Math.log(arg) / Math.log(base)).toFixed(4).replace("-", "−");
      assert.ok(!question.includes(result) && !question.includes(domain));
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      await sheet.click("#showKey");
      const answer = await sheet.innerText("#return .key");
      for (const step of ["ln(" + arg + ")/ln(" + base + ")", "log₁₀(" + arg + ")/log₁₀(" + base + ")", result, domain, equation])
        assert.ok(answer.includes(step), step);
    }
    await sheet.close();
  }
});

test("find every IM3 exercise check by lesson without restoring credit or showing teacher keys", async (t) => {
  const source = "../../../apps/math/curriculum/im3/";
  const read = name => JSON.parse(readFileSync(new URL(source + name, import.meta.url), "utf8"));
  const tasks = read("exercise-checks.json");
  const credit = read("skill-graph/im3-independent-practice-credit.json");
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Lessons", exact: true }).click();
  await page.selectOption("#course", "IM3");
  const guides = page.locator("#list [data-exercises]");
  const lessons = new Set(Object.keys(tasks).map(code => code.split("-")[0]));
  assert.equal(await guides.count(), lessons.size);
  const all = await guides.evaluateAll(nodes=>nodes.map(n=>[n.dataset.exercises,n.textContent]));
  const perLesson = new Map(all);
  const heldSteps = { "1.7-5": 977, "2.4-1": 978, "2.5-2": 979,
    "3.2-1": 980, "3.2-3": 980, "3.2-6": 981, "3.5-2": 982,
    "7.2-2":813,"7.2-3":813,"7.3-1":992,"7.4-5":993,"4.4-1":1011,"6.4-7":971,"7.5-1":994,"7.5-2":995,
    "7.5-3":972,"7.5-4":996,"7.5-5":996,
    "8.1-1":997,"8.1-5":828,"8.2-1":829,"8.4-1":998,"8.4-6":999,"8.4-7":1000,
    "8.5-1":1001,"8.5-4":1002,
    "9.1-1":974,"9.1-2":974,"9.1-3":1003,"9.1-4":975,"9.1-5":975,"9.1-6":1004,"9.2-5":1005,"9.2-7":578,"9.3-3":1006,"9.3-4":845,"9.3-5":1007,"9.4-1":915,"9.4-2":1008,"9.4-5":1009,"9.5-5":1010,"9.6-4":917 };
  const operations = {"1.1-3": 740, "1.1-6": 741, "1.2-4": 32, "1.2-5": 703, "1.3-2": 750, "1.3-4": 17, "1.3-5": 8, "1.3-6": 751, "1.3-7": 751, "1.4-3": 705, "1.5-6": 706, "1.5-9": 711, "1.5-11": 709, "1.6-1": 713, "1.6-5": 756, "1.8-4": 717, "2.1-5": 37, "2.2-4": 719, "2.3-2": 688, "2.3-3": 688, "2.3-4": 954, "2.3-5": 690, "2.3-7": 691, "3.2-2": 693, "3.3-1": 773, "4.1-2": 779, "4.1-3": 723, "4.3-1": 750, "4.3-4": 675, "4.4-4": 784, "4.4-7": 785, "4.5-3": 786, "4.5-5": 679, "4.6-2": 788, "4.6-5": 789, "6.1-1": 800, "6.1-2": 800, "6.1-6": 801, "6.1-8": 801, "6.2-3": 803, "6.2-4": 803, "6.2-5": 803, "6.2-6": 800, "6.3-1": 805, "6.4-1": 805, "6.4-2": 805};
  const expected = { ...heldSteps, ...operations };
  assert.deepEqual(Object.keys(expected).sort(), Object.keys(tasks).sort());
  const links = await guides.locator("li").evaluateAll((items) => items.map(item => {
    const link = item.querySelector("a");
    const task = item.textContent.split(" · ")[0].slice(4);
    const id = link?.hash.split("-").at(-1);
    if (!id) throw Error("Missing operation for " + task);
    const skill = db.skills[id-1];
    const [unit, lesson] = task.split("-")[0].split(".").map(Number);
    const [course, first, position] = skill["First lesson"].split(".");
    if (course === "IM3" && (+first > unit || (+first === unit && +position > lesson)))
      throw Error("Later skill for " + task);
    if (link) {
      const mode = sharedIds.includes(id) ? "shared" : entryWorksheet(id);
      const prefix = mode === "shared" ? "shared" : mode === "prerequisites" && !item.textContent.includes("Check only") ? "prerequisites" : "entry";
      if (link.hash !== "#" + prefix + "-" + id || link.rel !== "noopener noreferrer" || link.target !== "_blank")
        throw Error("Invalid worksheet for " + task);
    }
    return [task, Number(id)];
  }));
  assert.deepEqual(Object.fromEntries(links),expected);
  assert.equal(links.length,88);
  for (const task of Object.keys(expected)) assert.ok(!Object.hasOwn(credit.assigned,task));
  const forecast = guides.locator("li").filter({ hasText: "IM3 2.2-4 · " }).locator("a").first();
  const model = await browser.newPage({ viewport: { width: 360, height: 820 } });
  await model.goto(new URL(await forecast.getAttribute("href"), page.url()).href);
  for (const [form, values, estimate] of [
    ["entry", [0.72, 0.81, 0.78, 0.66], "16 cm"],
    ["return", [0.94, 0.89, 0.97, 0.92], "69 °C"],
    ["confirm", [0.76, 0.74, 0.61, 0.75], "65 items"],
  ]) {
    if (form !== "entry") await model.selectOption("#component", form);
    assert.equal(await model.inputValue("#target"), "719");
    const prompt = await model.innerText("#return > p");
    assert.ok(prompt.includes(values.join(", ")), form);
    assert.match(prompt, /four fits.*R².*which fit/i);
    assert.equal(await model.locator(".key:visible").count(), 0);
    await model.click("#showKey");
    const key = await model.innerText("#return .key");
    assert.ok(key.includes(estimate));
    const best = Math.max(...values);
    assert.ok(key.includes("Fit " + (values.indexOf(best) + 1) + " has the largest R² at " + best));
  }
  await model.close();
  const additional = {
    "1.1-6": [745, /interval.*direction.*units/i, /tank holds 95 liters/i],
    "2.2-4": [127, /reliability.*separately/i, /greenhouse/i],
    "4.4-1": [784, /endpoint.*two other points/i, /graph.*endpoint/i],
    "7.4-5": [818, /hole.*vertical asymptote/i, /classify each discontinuity/i],
  };
  for (const [task, [id, label, prompt]] of Object.entries(additional)) {
    const item = guides.locator("li").filter({ hasText: "IM3 " + task + " · " });
    const link = item.locator("a").nth(1);
    assert.match(await item.textContent(), label);
    for (const a of await item.locator("a").all()) {
      const number = (await a.getAttribute("href")).split("-").at(-1);
      assert.ok((await a.textContent()).includes("skill " + number), task);
    }
    assert.equal(await item.locator("a").count(), 2);
    assert.equal(await link.getAttribute("target"), "_blank");
    assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
    const sheet = await browser.newPage({ viewport: { width: 360, height: 820 } });
    await sheet.goto(new URL(await link.getAttribute("href"), page.url()).href);
    assert.equal(await sheet.inputValue("#target"), String(id));
    assert.equal(await sheet.inputValue("#component"), "entry");
    const direct = await sheet.innerText("#return > p");
    assert.match(direct, prompt);
    const problems = new Set([direct]);
    for (const stage of ["return", "confirm"]) {
      await sheet.selectOption("#component", stage);
      assert.equal(await sheet.locator("#sheet article").count(), 1);
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      problems.add(await sheet.innerText("#return > p"));
    }
    assert.equal(problems.size, 3);
    await sheet.close();
  }
  const directions = task => guides.locator("li").filter({hasText:"IM3 " + task + " · "}).textContent();
  assert.match(await directions("1.5-9"), /inside.*outside.*vertex form/i);
  assert.match(await directions("2.2-4"), /forecast.*R².*reliability/i);
  assert.match(await directions("6.4-7"), /two points.*exercise check/i);
  assert.match(await directions("6.3-1"), /change of base.*rounding/i);
  for (const [task, id] of Object.entries(operations)) {
    const item = guides.locator("li").filter({ hasText: "IM3 " + task + " · " });
    assert.match(await item.textContent(), /On hold.*Check only/);
    assert.equal(await item.locator("a").count(), additional[task] ? 2 : 1);
  }
  const held = guides.locator("li").filter({hasText:"IM3 1.3-5 · "});
  assert.match(await held.textContent(),/distribut/i);
  for (const [code, item] of Object.entries(tasks)) {
    const lesson = code.split("-")[0];
    const guide = perLesson.get("IM3."+lesson);
    const status = Object.hasOwn(credit.withdrawn,code) ? "Withdrawn" : "On hold";
    assert.ok(guide.includes(code+" · "+status+" · "+item.title),code);
    assert.ok(!guide.includes(item.entry.prompt) && !guide.includes(item.confirmation.solution));
  }
  for (const code of Object.keys(credit.assigned)) {
    assert.ok(!perLesson.get("IM3."+code.split("-")[0])?.includes(code+" · "),code);
  }
  for(const code of ["1.5-11","2.3-7","4.4-1","6.4-7","7.4-5","8.2-1"]) {
    await page.fill("#search","IM3 "+code);
    assert.equal(await guides.count(),1,code);
    await guides.locator("xpath=ancestor::details/summary").click();
    assert.match(await guides.innerText(),/Go to exercise checks.*no automatic mastery credit/s);
    assert.match(await guides.innerText(),/earlier skill links.*Students.*current evidence.*Independent work/s);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await page.selectOption("#course","IM2");
  assert.equal(await guides.count(),0);
});

test("separate prior grade domains in manual, combined and printed strand progress", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.fill("#review-key", "ReviewOnly42");
  const rows = [
    "7.G.A.2 D M", "7.SP.C.7a M D", "8.G.B.6 U M", "3.MD.B.3 - U",
    "6.EE.A.1 D D", "7.NS.A.1c M M", "8.F.A.1 D U", "G-CO.C.11 M M",
  ];
  await page.fill("#standard-results", rows.join("\n"));
  await page.click("#progress");
  const headings = [
    "Prior grade · Geometry", "Prior grade · Statistics and Probability",
    "Prior grade · Measurement and Data", "Prior grade · Expressions and Equations",
    "Prior grade · The Number System", "Prior grade · Functions", "Geometry",
  ];
  const check = (summary) => {
    assert.deepEqual(summary.map(([title]) => title), headings);
    assert.match(summary[0][1], /Earlier scope of 2 .*Matched standards 1 · 0 → 1 mastered · 1 gained · 0 to recheck/);
    assert.match(summary[1][1], /Earlier scope of 1 .*Matched standards 1 · 1 → 0 mastered · 0 gained · 1 to recheck/);
    assert.match(summary.at(-1)[1], /Matched standards 1 · 1 → 1 mastered/);
  };
  const read = (selector) => page.locator(selector + " h3").evaluateAll(
    titles => titles.map(title => [title.innerText, title.nextElementSibling.innerText]),
  );
  check(await read("#standard-summary"));
  const priorHeadings = await page.evaluate(() => {
    const groups = new Map();
    for (const standard of db.standards.filter(row => row.Strand === "Prior grade"))
      addToStrand(groups, standard, "-", "-");
    return [...groups.keys()];
  });
  assert.deepEqual(new Set(priorHeadings), new Set(headings.slice(0, -1)));
  await page.click("#manual-review summary");
  await page.fill("#manual-earlier", "2026-04-01");
  await page.fill("#manual-current", "2026-06-01");
  await page.click("#manual-prepare");
  const decisions = await page.inputValue("#manual-export");
  await page.click("#series-review summary");
  await page.fill("#series-scope", rows.map(row => row.split(" ")[0]).join(" "));
  await page.fill("#series-first", "2026-04-01");
  await page.fill("#series-last", "2026-06-01");
  await page.fill("#series-IM2", decisions);
  await page.click("#series-review button[type=submit]");
  check(await read("#series-summary"));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.emulateMedia({ media: "print" });
  const printed = await page.evaluate(() => {
    let groups;
    window.print = () => {
      groups = [...document.querySelectorAll("#student-copy h3")].map(
        title => [title.innerText, title.nextElementSibling.innerText],
      );
    };
    document.querySelector("#print-student").click();
    return groups;
  });
  check(printed);
});

test("print individual strand progress with decisions but no student keys or teacher materials", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(3000);
  const click = (name) => page.getByRole("button", { name, exact: true }).click();
  await click("Student progress");
  await page.click("#series-review summary");
  const print = page.getByRole("button", { name: "Print student progress", exact: true });
  assert.equal(await print.count(),0);
  await page.fill("#review-key","ReviewOnly42");
  await page.fill("#series-scope","F-IF.B.6 F-IF.C.8 A-REI.B.3 G-CO.C.11 N-CN.C.7");
  await page.fill("#series-first","2026-04-01");
  await page.fill("#series-last","2026-06-01");
  await page.selectOption("#series-target","IM3");
  await click("Compare course decisions");
  assert.equal(await print.count(),0);
  await page.fill("#series-IM1","ReviewOnly42,2026-04-01,F-IF.B.6,D\nReviewOnly42,2026-02-15,A-REI.B.3,M");
  await page.fill("#series-IM2","ReviewOnly42,2026-05-15,F-IF.C.8b,D\nReviewOnly42,2026-05-14,N-CN.C.7,U");
  await page.fill("#series-IM3","ReviewOnly42,2026-05-01,F-IF.C.8,M\nReviewOnly42,2026-04-30,F-IF.B.6,M");
  await page.fill("#series-APPC","ReviewOnly42,2026-06-01,F-IF.B.6,M\nReviewOnly42,2026-06-03,A-REI.B.3,D");
  await click("Compare course decisions");
  assert.equal(await print.count(),1);
  const rows = await page.inputValue("#series-export");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.emulateMedia({media:"print"});
  await page.evaluate(() => {
    window.print = () => {
      window.printedStudent = document.body.innerText;
      window.printedFields = [...document.querySelectorAll("input, textarea, a, button, select")].filter(n=>n.getClientRects().length).length;
    };
  });
  assert.equal(await page.locator("#series-export").isVisible(), false, "Browser printing must hide student rows");
  assert.doesNotMatch(await page.innerText("body"), /ReviewOnly42|Teacher key|Shared skill/);
  await page.evaluate(() => document.querySelector("#print-student").click());
  const printed = await page.evaluate(() => window.printedStudent);
  assert.match(printed,/Student progress by strand.*2026-04-01.*2026-06-01/s);
  assert.match(printed,/Earlier scope of 2 · 0 mastered · 1 developing · 0 unknown · 1 gap.*Current scope of 2 · 2 mastered.*Matched standards 1 · 0 → 1 mastered/s);
  assert.match(printed,/Matched standards 0 · No change can be measured/);
  assert.doesNotMatch(printed,/0 → 0 mastered/);
  assert.match(printed,/F-IF\.B\.6\s+D → M.*IM1 · 2026-04-01 · D.*APPC · 2026-06-01 · M/s);
  assert.match(printed,/A-REI\.B\.3\s+M → -/);
  assert.match(printed,/G-CO\.C\.11\s+- → -/);
  assert.match(printed,/N-CN\.C\.7\s+- → U/);
  assert.match(printed,/Recheck F-IF\.C\.8.*F-IF\.C\.8b.*Developing/s);
  assert.match(printed,/1 gained/);
  assert.doesNotMatch(printed,/ReviewOnly42|2026-06-03|Print student|Shared skill|worksheet|Teacher key|Expected student|Select a course/i);
  assert.equal(await page.evaluate(() => window.printedFields),0);
  assert.equal(await page.inputValue("#series-export"),rows);
  await page.emulateMedia({media:"screen"});
  assert.ok(await page.locator("#series-export").isVisible());
  await page.fill("#series-IM1","ReviewOnly42,2026-04-30,F-IF.B.6,D");
  assert.equal(await print.count(),0);
  await click("Compare course decisions");
  assert.match(await page.innerText("#series-message"),/Conflicting/);
  assert.equal(await print.count(),0);
  await click("Clear student work");
  assert.equal(await print.count(),0);
});

test("check later parts of a mastered standard with or without a target course", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4000);
  const click = (name) => page.getByRole("button", { name, exact: true }).click();
  await click("Student progress");
  await page.click("#series-review summary");
  await page.fill("#series-key", "A");
  await page.fill("#series-first", "2026-04-01");
  await page.fill("#series-last", "2026-06-01");
  await page.fill("#series-scope", "F-IF.C.8 A-REI.B.4 F-IF.C.7");
  await page.fill("#series-IM3", [
    "A,2026-03-01,F-IF.C.8,M",
    "A,2026-05-01,A-REI.B.4,M",
    "A,2026-05-01,F-IF.C.7,M",
  ].join("\n"));
  const earlier = [
    "A,2026-05-10,HSF-IF.C.8b,D",
    "A,2026-05-01,A-REI.B.4a,U",
    "A,2026-04-30,A-REI.B.4b,D",
    "A,2026-05-02,F-IF.C.7d,D", // Additional (+) work is separate.
    "A,2026-06-02,F-IF.C.8b,M",
  ];
  await page.fill("#series-IM2", earlier.join("\n"));
  const run = async () => {
    await click("Compare course decisions");
    return page.innerText("#series-message");
  };
  const rows = page.locator("#series-export");
  for (const course of ["", "IM1", "IM2", "IM3", "APPC"]) {
    await page.selectOption("#series-target", course);
    const notice = await run();
    assert.match(notice, /Recheck F-IF\.C\.8 .*F-IF\.C\.8b.*IM2.*2026-05-10.*Developing/);
    assert.match(notice, /Recheck A-REI\.B\.4 .*A-REI\.B\.4a.*2026-05-01.*Unknown/);
    assert.doesNotMatch(notice, /F-IF\.C\.7|4b|2026-06-02/);
    const actions = page.locator("#series-summary");
    for (const attr of course ? ["data-recheck", "data-entry-standard"] : ["data-recheck"]) {
      const action = (code) => actions.locator(`[${attr}="${code}"]`).textContent();
      assert.match(await action("F-IF.C.8"), /Recheck F-IF\.C\.8 .*F-IF\.C\.8b.*Developing/);
      assert.match(await action("A-REI.B.4"), /Recheck A-REI\.B\.4 .*A-REI\.B\.4a.*Unknown/);
      assert.doesNotMatch(await action("F-IF.C.7"), /Recheck|A-REI\.B\.4a|F-IF\.C\.8b/);
    }
    assert.equal((await rows.inputValue()).split("\n").length, 3);
    assert.match(await page.textContent("#series-summary"), /Current scope of 2 · 1 mastered.*1 gap/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (!course) {
      await page.locator("#series-include-parts").check();
      const extra = (await rows.inputValue()).split("\n").slice(3);
      assert.deepEqual(extra, ["A\t2026-05-10\tF-IF.C.8b\tD"]);
    }
  }
  await page.fill("#series-IM2", [...earlier, "A,2026-05-11,F-IF.C.8b,M"].join("\n"));
  await page.fill("#series-APPC", "A,2026-05-05,A-REI.B.4,M");
  assert.doesNotMatch(await run(), /Recheck/);
  assert.doesNotMatch(await page.textContent("#series-summary"), /Recheck (F-IF\.C\.8|A-REI\.B\.4) before/);
  await page.fill("#series-IM1", "A,2026-05-01,A-REI.B.4a,M");
  assert.match(await run(), /Conflicting decisions/);
  assert.equal(await rows.inputValue(), "");
  await page.fill("#series-IM1", "");
  await page.fill("#series-IM3", "");
  await page.fill("#series-APPC", "");
  await page.fill("#series-IM2", "A,2026-05-01,A-REI.B.4a,D");
  assert.match(await run(), /No decisions in scope.*A-REI\.B\.4a.*list.*part/i);
  assert.equal(await rows.inputValue(), "");
  assert.equal(await page.locator("#series-summary h3").count(), 0);
});

test("show a whole decision for an unassessed part without credit in student progress or MAP", async (t) => {
  const page = await comparisonPage(t);
  await page.setViewportSize({ width: 390, height: 845 });
  const db = JSON.parse(await page.textContent("#data"));
  const byCode = new Map(db.standards.map(r => [r["Common Core"], r]));
  const parts = db.standards.filter(r => byCode.get(r["Broader code"])?.["Grade or scope"] === r["Grade or scope"]);
  const wholes = [...new Set(parts.map(r => r["Broader code"]))];
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  await page.fill("#series-key", "Case_A");
  await page.fill("#series-first", "2026-05-05");
  await page.fill("#series-last", "2026-05-14");
  await page.fill("#series-scope", parts.map(r => r["Common Core"]).join(" ") + " F-IF.C.7d");
  await page.fill("#series-IM1", wholes.map(code => "Case_A,2026-05-01," + code + ",D").join("\n"));
  await page.fill("#series-IM3", [
    "Case_A,2026-05-11,HSF-IF.C.8,M",
    "Case_A,2026-05-15,F-IF.C.8,U",
  ].join("\n"));
  const run = () => page.getByRole("button", { name: "Compare course decisions" }).click();
  const context = page.locator("#series-summary [data-whole-decision]");
  for (const target of ["", "IM2"]) {
    await page.selectOption("#series-target", target);
    await run();
    assert.equal(await context.count(), wholes.length);
    for (const whole of wholes) {
      const note = await page.locator('[data-whole-decision="' + whole + '"]').textContent();
      for (const part of parts.filter(r => r["Broader code"] === whole)) assert.ok(note.includes(part["Common Core"]));
      assert.match(note, whole === "F-IF.C.8" ? /IM3.*2026-05-11.*Mastered/ : /IM1.*2026-05-01.*Developing/);
      assert.doesNotMatch(note, /2026-05-15|F-IF\.C\.7d/);
    }
    assert.equal(await page.inputValue("#series-export"), "");
    assert.equal(await page.locator("#series-summary h3").count(), 0);
    assert.equal(await page.locator("#review-key").isEditable(), false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.fill("#series-scope", "F-IF.C.8a F-IF.C.8b");
  await page.fill("#series-IM2", "Case_A,2026-05-10,F-IF.C.8a,D");
  await run();
  assert.match(await context.innerText(), /F-IF\.C\.8b.*no credit/i);
  assert.doesNotMatch(await context.innerText(), /F-IF\.C\.8a/);
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.querySelector("#student-copy").textContent; };
    document.querySelector("#print-student").click();
    return text;
  });
  assert.match(printed, /Whole standard · F-IF\.C\.8 · IM3 · 2026-05-11 · Mastered.*F-IF\.C\.8b.*no credit/i);
  assert.match(printed, /0 mastered · 1 developing · 0 unknown · 1 gap/);
  assert.doesNotMatch(printed, /Case_A|2026-05-15/);
  assert.match(await page.innerText("#series-summary"), /0 mastered · 1 developing · 0 unknown · 1 gap/);
  assert.equal(await page.inputValue("#series-export"), "Case_A\t2026-05-10\tF-IF.C.8a\tD");
  await page.check("#series-include-parts");
  const work = await page.inputValue("#series-export");
  await page.fill("#series-IM2", "Case_A,2026-05-10,F-IF.C.8b,U\nCase_A,2026-05-10,F-IF.C.8a,D");
  await run();
  assert.equal(await context.count(), 0);
  await page.getByRole("button", { name: "Score comparison", exact: true }).click();
  await page.click("#match");
  await page.selectOption("#pick", "IM2 · Functions");
  await page.fill("#scope", "F-IF.C.8a F-IF.C.8b");
  await page.fill("#scores", "Case_A,2026-05-15,IM2,1.1,Spring,Functions,210");
  await page.fill("#work", work + "\nCase_A,2026-05-15,F-IF.C.8,U");
  await page.click("#calc");
  const card = page.locator("#matches details");
  assert.match(await card.textContent(), /Excluded.*missing decision/);
  assert.doesNotMatch(await card.locator("dd").first().textContent(), /Mastered/);
  assert.match(await card.locator("dd").last().textContent(), /No earlier decision.*F-IF\.C\.8 · Mastered · 2026-05-11.*no credit/i);
  assert.equal(await page.innerText("#cohort"), "");
  assert.match(await page.innerText("output"), /0 pairs/);
});

test("flag whole-standard concerns before using mastery of a selected part", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  await page.fill("#series-key", "Case_A");
  await page.fill("#series-first", "2026-05-05");
  await page.fill("#series-last", "2026-05-14");
  await page.fill("#series-scope", "F-IF.C.8a F-IF.C.8b F-IF.C.7d");
  await page.selectOption("#series-target", "IM2");
  const parts = [
    "Case_A,2026-05-03,F-IF.C.8a,M",
    "Case_A,2026-05-12,F-IF.C.8a,M",
    "Case_A,2026-05-10,F-IF.C.8b,M",
    "Case_A,2026-05-10,F-IF.C.7d,M",
  ];
  await page.fill("#series-IM2", parts.join("\n"));
  const run = async (extra = "") => {
    await page.fill("#series-IM3", [
      "Case_A,2026-05-15,F-IF.C.8,M",
      "Case_A,2026-05-05,F-IF.C.8,D",
      "Case_A,2026-05-10,HSF-IF.C.8,U",
      "Case_A,2026-05-11,F-IF.C.7,D",
      extra,
    ].join("\n"));
    await page.getByRole("button", { name: "Compare course decisions" }).click();
    return page.innerText("#series-message");
  };
  const earlier = /Earlier review · Recheck F-IF\.C\.8a .*F-IF\.C\.8 · IM3 · 2026-05-05 · Developing/;
  const current = /Current review · Recheck F-IF\.C\.8b .*F-IF\.C\.8 · IM3 · 2026-05-10 · Unknown/;
  const notice = await run();
  assert.match(notice, earlier);
  assert.match(notice, current);
  assert.doesNotMatch(notice, /Current review · Recheck F-IF\.C\.8a|Recheck F-IF\.C\.7d/);
  const out = page.locator("#series-summary");
  assert.match(await out.innerText(), /Current scope of 2 · 2 mastered/);
  assert.match(await out.innerText(), /Current scope of 1 · 1 mastered/);
  const entry = await out.locator('[data-entry-standard="F-IF.C.8b"]').textContent();
  assert.match(entry, /IM2 · 2026-05-10 · M/);
  assert.match(entry, current);
  assert.match(entry, /does not identify a weak part/);
  assert.equal(await page.inputValue("#series-export"), parts.join("\n").replaceAll(",", "\t"));
  const include = page.locator("#series-include-parts");
  assert.equal(await include.isVisible(),true);
  assert.equal(await include.isChecked(),false);
  await include.check();
  assert.equal(await page.inputValue("#series-export"),[
    ...parts, "Case_A,2026-05-05,F-IF.C.8,D", "Case_A,2026-05-10,F-IF.C.8,U",
  ].join("\n").replaceAll(",", "\t"));
  await include.uncheck();
  assert.equal(await page.inputValue("#series-export"), parts.join("\n").replaceAll(",", "\t"));
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.querySelector("#student-copy").textContent; };
    document.querySelector("#print-student").click();
    return text;
  });
  assert.match(printed, earlier);
  assert.match(printed, current);
  assert.doesNotMatch(printed, /Case_A|Recheck F-IF\.C\.7d/);
  await page.selectOption("#series-target", "");
  await run();
  assert.match(await out.locator('[data-recheck="F-IF.C.8b"]').innerText(), current);
  const resolved = await run("Case_A,2026-05-14,F-IF.C.8,M");
  assert.match(resolved, earlier);
  assert.doesNotMatch(resolved, /Current review · Recheck/);
  await page.fill("#series-IM1", "Case_A,2026-05-10,F-IF.C.8,D");
  assert.match(await run(), /Conflicting decisions/);
  assert.equal(await page.inputValue("#series-export"), "");
});

test("show the latest earlier course work for every part even when a different whole standard has a result", async (t) => {
  const page = await comparisonPage(t);
  const db = JSON.parse(await page.textContent("#data"));
  const parent = new Map(db.standards.map((r) => [r["Common Core"], r]));
  const parts = db.standards.filter((r) => parent.get(r["Broader code"])?.["Grade or scope"] === r["Grade or scope"]);
  assert.equal(parts.length, 33);
  const input = (code, date, decision) => ["A", date, code, decision].join(",");
  const click = (name) => page.getByRole("button", { name, exact: true }).click();
  await click("Student progress");
  await page.click("#series-review summary");
  await page.fill("#series-first", "2026-03-01");
  await page.fill("#series-last", "2026-05-01");
  await page.fill("#series-key", "A");
  const codes = [...new Set(parts.map((r) => r["Broader code"]))];
  await page.fill("#series-scope", [...codes, "F-IF.B.4"].join(" "));
  const summary = page.locator("#series-summary");
  const details = summary.locator("[data-part-decisions]");
  const run = () => click("Compare course decisions");
  await page.fill("#series-IM1", "A,2026-03-02,F-IF.B.4,M");
  await page.fill("#series-IM2", parts.map((r) => input(r["Common Core"], "2026-02-01", "M")).join("\n"));
  await page.fill("#series-APPC", "A,2026-04-02,F-IF.C.7d,D");
  await page.fill("#series-IM3", [
    "A,2026-05-01,HSA-REI.B.4a,D",
    "A,2026-05-02,A-REI.B.4a,M",
    "A,2026-04-30,A-REI.B.4b,U",
  ].join("\n"));
  for (const target of ["IM3", "", "IM1", "IM2", "APPC"]) {
    await page.selectOption("#series-target", target);
    await run();
    assert.equal(await details.count(), codes.length);
    assert.equal(await page.inputValue("#series-export"), "A\t2026-03-02\tF-IF.B.4\tM");
    const all = await details.allTextContents();
    assert.doesNotMatch(all.join(" "), /2026-05-02|F-IF\.C\.7d/);
    const quadratic = summary.locator('[data-part-decisions="A-REI.B.4"]');
    assert.match(await quadratic.textContent(), /4a.*IM3.*2026-05-01.*Developing.*4b.*IM3.*2026-04-30.*Unknown/s);
    assert.doesNotMatch(await quadratic.textContent(), /2026-02-01|Mastered|MAP|Score comparison/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const row of parts) {
    const code = row["Common Core"];
    const detail = summary.locator('[data-part-decisions="' + row["Broader code"] + '"]');
    assert.ok((await detail.textContent()).includes(code));
    for (const mapping of db.map.filter((r) => r.Scope === "Core" && r["Common Core"] === code)) {
      const a = detail.locator('a[href="#standard-' + mapping.Course + '-' + code + '"]');
      assert.equal(await a.getAttribute("rel"), "noopener noreferrer");
    }
  }
  await page.fill("#series-IM1", "");
  await page.fill("#series-IM2", "");
  await page.fill("#series-IM3", "A,2026-04-09,A-REI.B.4b,D");
  await run();
  assert.equal(await details.count(), 1);
  assert.match(await details.textContent(), /4a.*No decision.*4b.*Developing/s);
  assert.equal(await page.inputValue("#series-export"), "");
  assert.equal(await summary.locator("h3").count(), 0);
  await page.selectOption("#series-target", "");
  await run();
  assert.match(await details.textContent(), /4b.*2026-04-09.*Developing/);
  const link = details.locator('a[href="#standard-IM2-A-REI.B.4b"]');
  const [tab] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
  await tab.waitForLoadState();
  assert.match(await tab.innerText("main"), /IM2.*A-REI\.B\.4b.*Direct entry/s);
  assert.equal(await tab.locator("#series-IM3").count(), 0);
  assert.doesNotMatch(await tab.innerText("main"), /2026-04-09/);
  assert.equal(await page.inputValue("#series-IM3"), "A,2026-04-09,A-REI.B.4b,D");
  assert.equal(await page.inputValue("#series-export"), "");
  await page.fill("#series-IM3", "");
  assert.equal(await details.count(), 0);
});

test("keep dated IM2 parts visible without granting IM3 credit or changing score rows", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4000);
  const button = (name) => page.getByRole("button", { name, exact: true }).click();
  await button("Student progress");
  await page.click("#series-review summary");
  const run = () => button("Compare course decisions");
  const summary = page.locator("#series-summary");
  const message = page.locator("#series-message");
  const rows = page.locator("#series-export");
  const parts = summary.locator("[data-part-decisions]");
  const evidence = [
    "A,2026-05-15,HSF-IF.C.8a,M",
    "A,2026-05-15,F-IF.C.8a,M",
    "A,2026-08-20,F-IF.C.8b,M",
    "A,2026-10-20,F-IF.C.8b,D",
    "A,2026-12-02,F-IF.C.8b,M",
  ];
  await page.selectOption("#series-target","IM3");
  await page.fill("#series-scope","HSF-IF.C.8");
  await page.fill("#series-key","A");
  await page.fill("#series-first","2026-06-30");
  await page.fill("#series-last","2026-12-01");
  await page.fill("#series-IM2",evidence.join("\n"));
  await run();
  assert.equal(await parts.count(),1);
  await summary.locator("summary").click();
  assert.match(await parts.innerText(),/F-IF\.C\.8a.*IM2.*2026-05-15.*Mastered/s);
  assert.match(await parts.innerText(),/F-IF\.C\.8b.*IM2.*2026-10-20.*Developing/s);
  assert.doesNotMatch(await parts.innerText(),/2026-08-20|2026-12-02/);
  assert.equal((await parts.innerText()).match(/2026-05-15/g).length,1);
  assert.match(await parts.innerText(),/no credit/i);
  assert.match(await message.innerText(),/no decisions in scope/i);
  assert.equal(await rows.isVisible(),false);
  assert.equal(await rows.inputValue(),"");
  assert.equal(await summary.locator("h3").count(),0);
  assert.equal(await page.locator("#review-key").isEditable(),false);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.fill("#series-IM3","A,2026-10-20,F-IF.C.8,M");
  await run();
  assert.match(await message.innerText(),/recheck/i);
  assert.match(await summary.textContent(),/Current scope of 1 · 1 mastered/);
  assert.equal(await rows.inputValue(),"A\t2026-10-20\tF-IF.C.8\tM");
  await page.fill("#series-IM2",[...evidence,"A,2026-12-01,F-IF.C.8b,U"].join("\n"));
  await run();
  assert.match(await parts.textContent(),/2026-12-01.*Unknown.*evidence/i);
  assert.doesNotMatch(await parts.textContent(),/Developing/);
  assert.match(await message.innerText(),/recheck/i);
  await page.fill("#series-IM2",evidence.slice(0,4).join("\n"));
  await page.fill("#series-IM3","A,2026-10-21,F-IF.C.8,M");
  await run();
  assert.doesNotMatch(await message.innerText(),/recheck/i);
  await page.fill("#series-IM2",evidence[0]);
  await run();
  assert.match(await parts.textContent(),/F-IF\.C\.8b.*No decision/i);
  await page.selectOption("#series-target","IM2");
  await run();
  assert.match(await parts.textContent(),/Quadratic features.*IM2.*Mastered/s);
  assert.doesNotMatch(await message.innerText(),/recheck/i);
  assert.equal(await rows.inputValue(),"A\t2026-10-21\tF-IF.C.8\tM");
  await page.selectOption("#series-target","IM3");
  await page.fill("#series-IM3","A,2026-06-30,F-IF.C.8,M");
  await page.fill("#series-IM2",evidence.join("\n"));
  await run();
  assert.match(await message.innerText(),/recheck/i);
  assert.match(await summary.textContent(),/Current scope of 1 · 0 mastered.*1 gap/);
  assert.equal(await rows.inputValue(),"A\t2026-06-30\tF-IF.C.8\tM");
  await page.fill("#series-IM3","");
  await page.fill("#series-IM2",evidence.at(-1));
  await run();
  assert.equal(await parts.count(),0);
  assert.equal(await rows.inputValue(),"");
  await page.fill("#series-IM2",evidence[0]+"\nA,2026-05-15,F-IF.C.8a,D");
  await run();
  assert.match(await message.innerText(),/conflicting/i);
  assert.equal(await summary.textContent(),"");
  assert.equal(await rows.inputValue(),"");
  await page.fill("#series-IM3","");
  await page.fill("#series-IM2","B,2026-07-01,F-IF.C.8a,M");
  await page.fill("#series-key","B");
  await run();
  assert.match(await message.innerText(),/Clear student work/);
  assert.equal(await summary.textContent(),"");
  await page.fill("#series-scope","F-IF.C.8 HSF-IF.C.8a");
  await run();
  assert.match(await message.innerText(),/broader code/);
  await button("Clear student work");
  assert.equal(await parts.count(),0);
});

test("open only same-course Core checks from IM1 and IM2 checkpoint evidence", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#student-progress", import.meta.url).href);
  await page.fill("#review-key", "Case_12");
  for (const [course, row, codes] of [
    ["im1", "@Case_12\tIM1\t2026-09-02T10:00:00.000Z\tmodule-4-lesson-1\t1\tcorrect\tnone\tnone",
      ["F-IF.B.4", "F-IF.C.7a", "F-LE.B.5"]],
    ["im2", "@Case_12\tIM2\t2026-09-02T10:00:00.000Z\tmodule-12-lesson-7\t1\t1", ["A-REI.C.7"]],
  ]) {
    const panel = page.locator("#" + course + "-review");
    await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-09-01");
    await page.fill("#" + course + "-current", "2026-09-30");
    await page.fill("#" + course + "-evidence", row);
    await panel.locator('button[type="submit"]').click();
    const list = page.locator("#" + course + "-list");
    assert.match(await list.innerText(), course === "im1"
      ? /Component links · F-IF\.C\.8 · F-LE\.B\.5/
      : /Component links · A-CED\.A\.3 · A-REI\.C\.7/);
    const checks = list.locator('a[href^="#standard-"]');
    assert.deepEqual(await checks.evaluateAll((links) => links.map((link) => link.hash)),
      codes.map((code) => "#standard-" + course.toUpperCase() + "-" + code));
    const [copy] = await Promise.all([page.context().waitForEvent("page"), checks.first().click()]);
    await copy.waitForLoadState();
    const check = copy.locator('[data-entry-standard="' + codes[0] + '"]');
    assert.match(await check.innerText(), /Check the standard/);
    if (course === "im2")
      assert.match(await check.innerText(), /12\.7.*x-values.*separate.*graph.*both ordered pairs/is);
    assert.doesNotMatch(await copy.innerText("body"), /Case_12|2026-09-02/);
    await copy.close();
    assert.equal(await page.inputValue("#" + course + "-evidence"), row);
    assert.equal(await page.inputValue("#standard-results"), "");
    assert.equal(await page.inputValue("#series-export"), "");
  }
});

test("separate the IM2 leash model from graphical and algebraic circle intersections", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  await page.getByLabel("Course to check").selectOption("IM2");
  await page.fill("#series-scope", "A-REI.C.7 G-MG.A.1");
  await page.getByRole("button", { name: "Compare course decisions" }).click();
  const panel = page.locator('[data-entry-standard="A-REI.C.7"]');
  await panel.locator("summary").click();
  const guidance = await panel.locator('[data-entry-skill="598"]').innerText();
  assert.match(guidance, /Component of the standard/);
  assert.doesNotMatch(guidance, /graphical solution is not required/i);
  assert.match(guidance, /draft A-REI\.C\.7.*Example 5.*15–18.*y = 5.*both points.*separate graph/is);
  const model = page.locator('[data-entry-standard="G-MG.A.1"]');
  await model.locator("summary").click();
  assert.match(
    await model.locator('[data-entry-skill="598"]').innerText(),
    /Direct standard link.*draft G-MG\.A\.1.*Example 4.*leash.*diameter/is,
  );
  assert.equal(await page.locator("#series-export").isVisible(), false);
});

test("plan course entry without earlier records or transfer of credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 810 } });
  page.setDefaultTimeout(3500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  const target = page.getByLabel("Course to check");
  assert.equal(await target.count(), 1);
  const compare = () => page.getByRole("button", { name: "Compare course decisions" }).click();
  const out = page.locator("#series-summary");
  const rows = page.locator("#series-export");
  await target.selectOption("IM2");
  await page.fill("#series-scope", "F-IF.B.4 7.G.A.2 F-IF.B.6");
  await compare();
  assert.match(await page.innerText("#series-message"), /course content only/i);
  assert.equal(await rows.isVisible(), false);
  assert.equal(await page.locator("#review-key").isEditable(), true);
  assert.match(await out.textContent(), /Prior grade.*No graph/i);
  const panel = out.locator('[data-entry-standard="F-IF.B.4"]');
  await panel.locator("summary").press("Enter");
  const check = panel.locator('[data-entry-skill="39"]');
  assert.match(await check.innerText(), /Component of the standard.*IM2\.8\.2 partial operation.*symmetry.*intervals/s);
  assert.doesNotMatch(await check.innerText(), /IM1\.3\.5/);
  assert.equal(await panel.locator('[data-entry-skill="42"]').count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.fill("#series-IM1", "Key_17,2026-09-15,F-IF.B.4,M");
  assert.equal(await out.textContent(), "");
  await compare();
  assert.match(await page.innerText("#series-message"), /expected anonymous key/i);
  await page.fill("#series-key", "Key_17");
  await page.fill("#series-first", "2026-10-01");
  await page.fill("#series-last", "2026-12-15");
  await compare();
  assert.match(await panel.textContent(), /No current IM2 decision/i);
  assert.equal(await out.locator("[data-shared-skill]").count(), 0);
  assert.equal(await rows.inputValue(), "Key_17\t2026-09-15\tF-IF.B.4\tM");
  await panel.locator("summary").click();
  const open = async (link, id) => {
    const [copy] = await Promise.all([page.context().waitForEvent("page"), link.click()]);
    await copy.waitForLoadState();
    assert.equal(await copy.inputValue("#target"), id);
    assert.equal(await copy.inputValue("#component"), "entry");
    assert.doesNotMatch(await copy.innerText("body"), /Key_17|2026-09-15/);
    assert.equal(await copy.locator(".key:visible").count(), 0);
    await copy.selectOption("#component", "confirm");
    assert.equal(await copy.inputValue("#component"), "confirm");
    await copy.close();
  };
  await open(check.locator('a[href="#shared-39"]'), "39");
  await page.fill("#series-IM2", "Key_17,2026-09-15,F-IF.B.4,D");
  await compare();
  assert.match(await page.innerText("#series-message"), /conflicting/i);
  assert.equal(await out.textContent(), "");
  await page.fill("#series-IM2", "Key_17,2026-11-01,F-IF.B.4,D\nKey_17,2026-12-20,F-IF.B.4,M");
  await compare();
  assert.match(await panel.textContent(), /IM2 · 2026-11-01 · D/);
  assert.equal((await rows.inputValue()).split("\n").length, 2);
  await page.fill("#series-IM2", "Key_17,2026-11-01,F-IF.B.4,M");
  for (const [status, action] of [["D", /missed step/i], ["U", /unknown/i], ["M", /same operation/i]]) {
    await page.fill("#series-IM3", "Key_17,2026-12-02,F-IF.B.4,"+status);
    await compare();
    assert.match(await panel.textContent(), /IM2 · 2026-11-01 · M/);
    const latest = panel.locator("[data-later-decision]");
    assert.equal(await latest.count(),1);
    assert.ok((await latest.textContent()).includes("IM3 · 2026-12-02 · "+status));
    assert.match(await latest.textContent(),action);
    assert.equal((await rows.inputValue()).split("\n").length,3);
  }
  await page.fill("#series-IM3", "Key_17,2026-12-20,F-IF.B.4,D");
  await compare();
  assert.equal(await panel.locator("[data-later-decision]").count(),0);
  assert.equal((await rows.inputValue()).split("\n").length,2);
  await target.selectOption("APPC");
  assert.equal(await rows.inputValue(), "");
  assert.equal(await out.textContent(), "");
  await compare();
  assert.match(await panel.textContent(), /No current APPC decision/);
  await page.getByRole("button", { name: "Clear course comparison" }).click();
  assert.equal(await target.inputValue(), "");
  const shared = new Set();
  let example;
  for (const course of ["IM1","IM2","IM3","APPC"]) {
    await target.selectOption(course);
    for (const parent of [false,true]) {
      const codes = await page.evaluate((parent) => db.standards
        .filter((r) => Boolean(r["More specific codes"]) === parent)
        .map((r) => r["Common Core"]), parent);
      await page.fill("#series-scope", codes.join(" "));
      await compare();
      const result = await page.evaluate(({ course, codes }) => {
        const found = [];
        let example;
        for (const code of codes) {
          const panel = document.querySelector('[data-entry-standard="' + code + '"]');
          const nodes = [...panel.querySelectorAll("[data-entry-skill]")];
          const expected = db.skills.filter((s) =>
            ["Direct Common Core","Component Common Core"].some((field) => s[field].split(" | ").includes(code)) &&
            s["All lessons and evidence status"].split(" | ").some((v) => v.startsWith(course+".")));
          if (nodes.length !== expected.length) throw Error(course+" "+code+" count");
          for (const s of expected) {
            const id = s["Review row"];
            const node = nodes.find((n) => n.dataset.entrySkill === id);
            const placements = s["All lessons and evidence status"].split(" | ");
            for (const v of placements.filter((p) => p.startsWith(course+".")))
              if (!node.textContent.includes(v.replaceAll("_"," "))) throw Error(id+" "+v);
            if (new Set(placements.map((v) => v.split(".")[0])).size > 1) {
              if (!node.querySelector('a[href="#shared-'+id+'"]')) throw Error("Missing shared "+id);
              found.push(id);
            } else if (node.querySelector('a[href="#entry-'+id+'"]')) example = { code, course, id };
            else if (!node.querySelector('a[href="#skills-'+id+'"]')) throw Error("No reference "+id);
          }
        }
        return { found, example };
      }, {course,codes});
      result.found.forEach((id) => shared.add(id));
      example ??= result.example;
    }
  }
  assert.equal(shared.size, 106);
  await target.selectOption(example.course);
  await page.fill("#series-scope", example.code);
  await compare();
  await out.locator("summary").click();
  await open(out.locator('a[href="#entry-' + example.id + '"]'), example.id);
});

test("separate the cross-course operation from the target and use fresh confirmation problems", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(3500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-655", import.meta.url).href);
  const read = async (to, from) => {
    await page.selectOption("#target", String(to));
    await page.selectOption("#component", String(from));
    const item = page.locator(Number.isInteger(from) ? '[data-check="' + from + '"]' : "#return");
    assert.equal(await page.locator(".key:visible").count(), 0);
    const prompt = await item.locator("> p").innerText();
    const graphic = await item.locator("svg").first().evaluateAll((images) => images[0]?.getAttribute("aria-label"));
    await page.click("#showKey");
    const key = await item.locator(".key p").innerText();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return { prompt, key, graphic };
  };
  await t.test("check coordinate order, grouping and boundary cases in IM2", async () => {
    const graph = await read(655,230);
    assert.match(graph.graphic, /\(−1, 1\).*\(5, 7\).*\(0, 6\).*\(4, 2\)/);
    assert.match(graph.key, /\(2, 4\)/);
    const substitution = await read(655,246);
    assert.match(substitution.prompt, /3x − 2y = 10/);
    assert.match(substitution.key, /3x − 2\(5 − x\) = 10.*\(4, 1\)/);
    const boundary = await read(658,218);
    assert.match(boundary.prompt, /3x \+ 2y < 8.*3x \+ 2y ≤ 8/);
    assert.match(boundary.key, /Only the ≤.*both inequalities/);
    const negative = await read(667,205);
    assert.match(negative.prompt, /≤ −0\.2.*> −0\.2/);
    assert.match(negative.key, /no real.*all real/i);
  });
  await t.test("isolate the absolute value on different radicals before IM3", async () => {
    const check = await read(783,676);
    assert.match(check.prompt, /√\(63x²\).*x = −5/);
    assert.match(check.key, /9 × 7.*3\|x\|√7.*15√7/);
    const radicands = new Set();
    const prompts = [check.prompt, ...(await page.evaluate(() => sharedTasks[676].map(([p]) => p)))];
    for (const mode of ["entry", "return", "confirm"]) prompts.push((await read(783,mode)).prompt);
    for (const prompt of prompts) {
      const coefficient = prompt.match(/√\((\d+)[a-z]/)[1];
      assert.ok(!radicands.has(coefficient),prompt);
      radicands.add(coefficient);
    }
    assert.equal(radicands.size,7);
  });
  await t.test("check whole counts, strict limits and unequal group rates in IM1", async () => {
    const counts = await read(224,220);
    assert.match(counts.key,/16 minutes.*14 minutes.*whole/i);
    const limit = await read(224,"return");
    assert.match(limit.prompt,/equal numbers/);
    assert.match(limit.key,/pairs.*48.*54/);
    const sales = await read(224,"confirm");
    assert.match(sales.prompt,/more than.*minimum.*every/i);
    assert.match(sales.key,/3m \+ 5p > 80.*16.*80.*17.*15.*16.*17/);
    const differences = [];
    for (const stage of ["entry","return","confirm"]) {
      const result = await read(412,stage);
      differences.push(result.key.match(/(\d+) percentage points/)[1]);
    }
    assert.equal(new Set(differences).size,3);
    assert.match((await read(412,"confirm")).key,/44\/80 = 55%.*34\/50 = 68%.*13 percentage points/);
  });
  await t.test("check the permitted boundary and all three root counts in IM2", async () => {
    const region = await read(662,656);
    assert.match(region.prompt,/y ≥ 2x − 1.*y ≤ −x \+ 5/);
    assert.match(region.key,/solid.*\(2, 3\).*included/i);
    const square = await read(710,"confirm");
    assert.match(square.key,/± √7.*one distinct real root.*no real root/);
  });
  await t.test("select only the earlier operation used in the target problem", async () => {
    const flight = await read(740,638);
    assert.match(flight.prompt,/tank.*2\.5/i);
    assert.match(flight.key,/\[0, 10\].*\[0, 30\].*2\.5/);
    assert.match((await read(784,638)).prompt,/notebooks/);
    assert.match((await read(774,32)).prompt,/f\(−3\)/);
    assert.match((await read(983,32)).key,/2 × 3 = 6.*64/);
    assert.match((await read(814,32)).key,/denominator.*nonzero/i);
    const product = await read(771,753);
    assert.match(product.prompt,/\(x − 6\)³\(3x − 1\)\(x \+ 7\)/);
    assert.match(product.key,/6, 1\/3 and −7.*6 once.*multiplicity.*three/);
    assert.match((await read(771,"return")).key,/root 0 has multiplicity 2/);
    assert.match((await read(872,753)).prompt,/x² \+ 4/);
    assert.match((await read(756,714)).key,/−31.*no real.*zero.*one distinct.*positive.*two distinct/i);
    assert.match((await read(831,311)).key,/11 \+ 20 \+ 11.*14/);
    assert.match((await read(878,868)).key,/degree is 4.*coefficient is −5/);
    assert.match((await read(867,868)).key,/cancel/);
    const state = await read(968,937);
    assert.match(state.key,/0\.8 × 40.*0\.1 × 20.*34.*0\.2 × 40.*0\.9 × 20.*26/);
    assert.match((await read(938,937)).prompt,/2 × 3 matrix/);
  });
  await t.test("use new products after checking distribution with radicals", async () => {
    const earlier = await read(786,680);
    assert.match(earlier.prompt, /√7\(√21 \+ √28\)/);
    assert.match(earlier.key, /√147 \+ √196.*7√3 \+ 14/);
    assert.equal((await read(677,680)).prompt, earlier.prompt);
    for (const target of [677,786]) {
      for (const stage of ["entry","return","confirm"]) {
        const { prompt, key } = await read(target,stage);
        assert.doesNotMatch(prompt + key,/√147\b|√196\b|7√3\b/);
      }
    }
    assert.match((await read(786,"return")).key,/√18 − 6 = 3√2 − 6/);
  });
  await t.test("differentiate positive masses from signed sequences over an odd gap", async () => {
    const item = await read(891,"return");
    assert.match(item.prompt,/indices 3 and 6.*6 and −48/);
    assert.match(item.key,/r³ = −48\/6 = −8.*odd.*−2/i);
    assert.match(await page.evaluate(() => db.skills[890]["Reason or limit"]), /positive.*mass.*odd.*negative/i);
  });
  await t.test("vary the population and the less variable group after help", async () => {
    const earlier = await read(831,356);
    assert.match(earlier.prompt,/1, 4, 7 and 8.*mean is 5/);
    assert.match(earlier.key,/16 \+ 1 \+ 4 \+ 9 = 30.*√\(30\/4\) = √7.5/);
    const retry = await read(831,"return");
    assert.match(retry.prompt,/3, 6, 6, 6, 9.*2, 4, 6, 8, 10/);
    assert.match(retry.key,/18.*40.*√\(18\/5\).*√8.*A varies less.*−3/);
    assert.match((await read(831,"entry")).key,/B varies less/);
    const confirm = await read(831,"confirm");
    assert.match(confirm.prompt,/13, 13, 19, 19.*13, 15, 15, 17.*divisor.*signed deviation.*last delivery/i);
    assert.match(confirm.key,/64\/4 = 16.*60\/4 = 15.*4.*population.*36.*√2.*B has less variation.*17 − 15 = \+2/);
  });
  await t.test("check variable signs, reciprocals, sample wording and a fresh flight and triangle in IM3", async () => {
    const flight = await read(740,"confirm");
    assert.match(flight.prompt, /125 − 5\(t − 4\)²/);
    assert.match(flight.key, /−1 and 9.*\[0, 9\].*125 m at 4 s.*\[0, 125\]/);
    for (const [mode, value, radical] of [["entry","1/4","6|v|√2"],["return","1/9","5|w|√5"],["confirm","1/27","10|u|√2"]]) {
      const roots = await read(783,mode);
      assert.match(roots.prompt, /\^\(−\d\/\d\)/);
      assert.match(roots.prompt, /√\(\d+[uvw]²\)/);
      assert.ok(roots.key.includes(value) && roots.key.includes(radical), mode);
    }
    const wording = await read(825,"confirm");
    assert.match(wording.prompt, /which words/i);
    assert.match(wording.key, /finally.*terrible.*support or oppose changes to parking/i);
    assert.match((await read(825,345)).key,/support or oppose the new lunch menu/i);
    const triangle = await read(838,"confirm");
    assert.match(triangle.prompt, /DF = 65.*EF = 33/);
    assert.match(triangle.key, /56\/65.*33\/65.*56\/33.*65\/56.*65\/33.*33\/56/);
  });
  await t.test("check AP reflection, factor cancellation and all conjugate pairs independently", async () => {
    const inverse = await read(902,157);
    assert.match(inverse.prompt, /y = −3/);
    assert.match(inverse.key, /x = −3/);
    for (const stage of ["entry","return"])
      assert.match((await read(902,stage)).key,/increasing and concave down/);
    const confirm = await read(902,"confirm");
    assert.match(confirm.prompt,/\(1\/3\)ˣ.*−2, −1, 0 and 1/);
    assert.match(confirm.key,/\(9, −2\).*\(3, −1\).*\(1, 0\).*\(1\/3, 1\)/);
    assert.match(confirm.key,/y = 0.*x = 0.*x > 0.*−log₃\(x\).*decreasing and concave up/);
    const hole = await read(883,818);
    assert.match(hole.key, /\(−7, −1\/12\).*x = 5/);
    const polynomial = await read(870,"confirm");
    assert.match(polynomial.prompt, /quadruple.*4 \+ 2i.*7i/);
    assert.match(polynomial.key, /4 − 2i.*−7i.*degree.*10.*\(x \+ 1\)⁴.*\(x² − 8x \+ 20\)².*x² \+ 49/i);
  });
  await t.test("keep the seven graphs for IM1 end behavior and AP polynomial work distinct", async () => {
    const paths = new Set();
    const record = async (id) => {
      const svg = page.locator(id + " svg");
      const curve = await svg.locator("path").last().getAttribute("d");
      const transform = await svg.locator("path").last().evaluate((el) => el.closest("[transform]")?.getAttribute("transform"));
      paths.add([curve,transform].join("|"));
    };
    await read(873,40);
    await record("[data-check='40']");
    for (const stage of ["entry","return","confirm"]) {
      await read(873,stage);
      await record("#return");
    }
    await page.goto("about:blank");
    await page.goto(new URL("../../../outputs/hs-curriculum-review.html#shared-40", import.meta.url).href);
    for (const [stage, limits] of [
      ["entry", /x → −∞, y → −∞.*x → \+∞, y → −∞/],
      ["return", /x → −∞, y → \+∞.*x → \+∞, y → −∞/],
      ["confirm", /x → −∞, y → −∞.*x → \+∞, y → \+∞/],
    ]) {
      const sheet = await read(40,stage);
      assert.match(sheet.key, limits);
      await record("#return");
    }
    assert.equal(paths.size,7);
  });
});

test("identify prior help on repeated IM1 and IM2 questions without moving the dates", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: {width: 360, height: 820} });
  page.setDefaultTimeout(4500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", {name:"Student progress", exact:true}).click();
  const at = n => "2026-12-" + String(n).padStart(2, "0") + "T10:00:00.000Z";
  for (const [course, slug] of [["IM1","module-2-lesson-1"], ["IM2","module-7-lesson-6"]]) {
    const prefix = "#" + course.toLowerCase() + "-";
    const panel = page.locator(prefix + "review");
    await panel.locator("summary").click();
    await page.fill(prefix + "earlier","2026-12-05");
    await page.fill(prefix + "current","2026-12-15");
    const list = page.locator(prefix + "list");
    const row = (day, n, kind, ...rest) =>
      [course, at(day), slug, n, ...(course === "IM1" ? [] : ["0"]), kind, ...rest].join("\t");
    const first = row(1,1,"specific","solution","solution",[at(2),at(3)],[at(4),at(5)]);
    const again = row(6,2,"specific","correct","correct",at(7),at(8));
    const run = async (...lines) => {
      await page.fill(prefix+"evidence",lines.join("\n"));
      await panel.locator("button[type=submit]").click();
      assert.equal(await list.locator("article").count(),1);
      return list.locator("[data-repeat-check]").allTextContents();
    };
    const missing = /Earlier hints or worked solutions may be missing/;
    await run(again);
    assert.match(await list.innerText(),missing);
    assert.match(await list.innerText(),/Current .*Attempt 2/);
    await run(first,row(6,3,"specific","correct","correct",at(7),at(8)));
    assert.match(await list.innerText(),missing);
    await run(again,row(10,1,"specific","correct","correct",at(11),at(12)));
    assert.doesNotMatch(await list.innerText(),missing);
    const both = await run(again,first);
    assert.doesNotMatch(await list.innerText(),missing);
    assert.equal(both.length,2);
    assert.match(both[0],/Earlier step.*solution/);
    assert.match(both[1],/Retry problem.*solution/);
    assert.match(await list.innerText(),/Correct before a hint on this attempt/);
    assert.doesNotMatch(await list.innerText(),/New problem|student answered the earlier step before a hint/);
    assert.deepEqual(await run(first,again),both);
    assert.deepEqual(await run(first,again.replace("specific",course === "IM1" ? "general" : "product")),[both[1]]);
    const helped = row(1,1,"specific","assisted","none",[at(2),at(3)],"-");
    assert.match((await run(helped,again)).join(" "),/Earlier step.*hint/);
    assert.deepEqual(await run(again,row(1,1,"specific","correct","none",at(7),"-")),[]);
    assert.deepEqual(await run(again,row(1,1,"specific","solution","none",[at(16),at(17)],"-")),[]);
    const partial = await run(again,row(1,1,"specific","solution","none",[at(2),at(9)],"-"));
    assert.match(partial[0],/hint/);
    assert.doesNotMatch(partial[0],/solution/);
    assert.deepEqual(await run(row(1,1,"specific","solution","solution"),again),[]);
    // A new score cannot establish independence after the student has seen a solution.
    const correct = (day, n) => [course, at(day), slug, n,
      ...(course === "IM1" ? ["correct","none","none"] : ["1"])].join("\t");
    const paper = (day, outcome = "independent") => "\tpaper.v1\t" + at(day) + "\t" + outcome;
    const second = correct(6, 2);
    const reminder = list.locator("[data-solution-check]");
    await run(second, first);
    assert.match(await reminder.innerText(), /Attempt 1.*earlier step and retry problem.*different problem.*without help/is);
    assert.doesNotMatch(await list.innerText(), /latest checkpoint has an error/);
    assert.equal(await list.locator('a[href^="#confirm-"]').count(),1);
    await run(first + paper(4), second);
    assert.match(await reminder.innerText(), /Attempt 1.*retry problem/is);
    assert.doesNotMatch(await reminder.innerText(), /earlier step/i);
    await run(second, first + paper(2));
    assert.match(await reminder.innerText(), /earlier step and retry problem/i);
    for (const other of ["assisted", "retry", "withdrawn"]) {
      await run(first, second + paper(8,other));
      assert.equal(await reminder.count(), 1);
    }
    await run(first,second + paper(16));
    assert.equal(await reminder.count(), 1);
    const one = row(6,2,"specific","solution","correct",[at(7),at(8)],at(9));
    await run(first + paper(14), one);
    assert.match(await reminder.innerText(), /Attempt 2.*earlier step/is);
    assert.doesNotMatch(await reminder.innerText(), /retry problem/i);
    for (const attempts of [
      [first, second + paper(8)], [first + paper(5), second], [first, one + paper(8)],
      [first,correct(6,1)], [first,correct(6,3)], [helped,second],
      [row(1,1,"specific","solution","none",[at(2),at(17)],"-"),second],
      [row(1,1,"specific","solution","solution"),second],
    ]) {
      await run(...attempts);
      assert.equal(await reminder.count(), 0, attempts.join("\n"));
    }
    assert.deepEqual(await run(first,again.replace(at(6),at(16)).replace(at(7),at(17)).replace(at(8),at(18))),[]);
    assert.equal(await page.innerText("#standard-summary"),"");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
  }
});

test("date each IM1 and IM2 follow-up at the cutoff without changing the checkpoint", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const first = "2026-12-01T23:59:59.999Z";
  const second = "2026-12-02T00:00:00.000Z";
  const third = "2026-12-03T00:00:00.000Z";
  const fourth = "2026-12-04T00:00:00.000Z";
  for (const course of ["IM1", "IM2"]) {
    const im1 = course === "IM1";
    const prefix = "#" + course.toLowerCase() + "-";
    const panel = page.locator(prefix + "review");
    await panel.locator("summary").click();
    const list = page.locator(prefix + "list");
    const note = list.locator("[data-step]");
    const base = [course, first, im1 ? "module-3-lesson-3" : "module-12-lesson-5", "1"].join("\t");
    const miss = base + (im1 ? "" : "\t0") + "\tspecific\t";
    const row = miss + "assisted\tsolution\t" + [second, third] + "\t" + [third, fourth];
    const run = async (end, ...rows) => {
      await page.fill(prefix + "current", end);
      await page.fill(prefix + "evidence", rows.join("\n"));
      await panel.locator('button[type="submit"]').click();
      return list.innerText();
    };
    await page.fill(prefix + "earlier", "2026-11-30");
    const start = await run("2026-12-01", row);
    assert.match(start, /No answer by the cutoff/);
    assert.doesNotMatch(start, /2026-12-0[234]|after a hint|solution/);
    assert.match(await note.innerText(), /Ask for the earlier step/);
    const prompt = await note.locator("q[data-follow-up]").textContent();
    const history = await run("2026-12-01", miss + "assisted\tsolution");
    assert.match(history, /Follow-up dates unavailable.*Correct after a hint.*showed the solution/s);
    assert.equal(await note.locator("q[data-follow-up]").textContent(), prompt);
    assert.match(await note.innerText(), /Check the follow-up dates/);
    assert.doesNotMatch(await note.innerText(), /Repeat the earlier step|Review the missed part|Optional practice/);
    await page.fill(prefix + "earlier", "2026-12-01");
    const hint = await run("2026-12-02", row, row);
    assert.match(hint, /Earlier .*Attempt 1.*hint given.*Current · 2026-12-02/s);
    assert.doesNotMatch(hint, /2026-12-0[34]|Correct after a hint|showed the solution/);
    assert.match(await note.innerText(), /another answer after the hint/);
    assert.equal(await list.locator("li").filter({hasText: "Attempt 1"}).count(), 1);
    await page.fill(prefix + "earlier", "2026-12-02");
    const midway = await run("2026-12-03", row);
    assert.match(midway, /Correct after a hint.*Earlier · 2026-12-02.*Current · 2026-12-03.*Retry problem.*hint given/s);
    assert.match(await note.innerText(), /Finish the retry problem after the hint/);
    assert.doesNotMatch(midway, /2026-12-04|showed the solution/);
    const full = await run("2026-12-04", row);
    assert.match(full, /Not correct yet\./);
    assert.match(full, /showed the solution.*Current · 2026-12-04/s);
    assert.match(await note.innerText(), /Review the missed part/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const corrected = base.replace(first, third) + (im1 ? "\tcorrect\tnone\tnone" : "\t1");
    const direct = await run("2026-12-04", corrected, row);
    assert.ok(direct.includes("Attempt 1 · Correct. First try."), direct);
    assert.equal(await note.count(), 0);
    const later = corrected.replace("\t1\t", "\t2\t").replace(third, fourth);
    const review = await run("2026-12-04", later, row);
    assert.ok(review.includes("Attempt 2 · Correct. Later attempt."), review);
    assert.doesNotMatch(review, /First try/);
    assert.equal(await note.count(), 0);
    assert.match(await run("2026-12-04", later), /Later attempt\..*Missing attempt/s);
    const partial = miss + "correct\tnone\t" + first + "\t-";
    assert.match(await run("2026-12-04", partial), /Correct before a hint.*Earlier · 2026-12-01/s);
    assert.equal(await note.count(), 0);
    assert.match(await run("2026-12-04", miss + "correct\thint"), /Follow-up dates unavailable/);
    for (const bad of [
      row.replace(second, first.replace("999Z", "998Z")),
      row.replace(second, fourth), row.replace(fourth, second), row.replace(third, "bad"),
      row.replace(second + ",", ""), row.replace(third, third.replace(".000Z","Z")),
      row.replace("solution", "correct"), partial + "x", partial.replace(first + "\t-", "-\t-"),
      miss + "none\tnone\t-\t-", corrected + "\t" + third + "\t-",
    ]) {
      assert.equal(await run("2026-12-04", bad), "");
      assert.match(await panel.getByRole("status").innerText(), /Check row 1/);
    }
    assert.equal(await page.locator("#standard-summary").innerText(), "");
  }
});

test("check all eight mathematical practices in each course without claiming content mastery", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 840 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  await page.getByRole("button", { name: "Lessons", exact: true }).click();
  await page.fill("#search", "IM1.10.1");
  const card = page.locator("#list details").first();
  await card.locator("summary").click();
  const link = card.locator('a[href="#mp-IM1.10.1"]');
  assert.equal(await link.count(), 1);
  assert.match(await link.innerText(), /MP3/);
  assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
  const popup = page.waitForEvent("popup");
  await link.press("Enter");
  const sheet = await popup;
  await sheet.waitForLoadState();
  const picker = sheet.locator("#mpLesson");
  assert.equal(await picker.inputValue(), "IM1.10.1");
  const db = JSON.parse(await sheet.locator("#data").textContent());
  const tasks = await picker.locator("option").evaluateAll(nodes => nodes.map(n => n.value));
  assert.equal(tasks.length, new Set(tasks).size);
  const im1 = JSON.parse(readFileSync(new URL("../../../apps/integrated-math-1/curriculum/lesson-practice.json",import.meta.url),"utf8"));
  const needsPractice = db.lessons.filter(r => r.Lesson !== "APPC.1.15" && !r["Direct high school codes"] && !r["Component high school codes"] &&
    !r["Skill rows"].split(" | ").filter(Boolean).some(i => db.skills[i-1]["Direct Common Core"] || db.skills[i-1]["Component Common Core"]));
  assert.equal(needsPractice.length,10);
  for (const row of needsPractice) assert.ok(tasks.includes(row.Lesson),row.Lesson);
  for (const [slug,task] of Object.entries(im1)) if (task.mathematicalPractice)
    assert.ok(tasks.includes("IM1."+slug.match(/\d+/g).join(".")));
  const seen = new Set(), prompts = new Set(), answers = new Set(), checks = new Set();
  for (const id of tasks) {
    const lesson = db.lessons.find(r => r.Lesson === id);
    assert.ok(lesson && id !== "APPC.1.15");
    const [course,unit,number] = id.split(".");
    await picker.selectOption(id);
    const code = (await sheet.locator("#sheet h3").innerText()).match(/^MP[1-8]\b/)?.[0];
    assert.ok(code);
    if (course==="IM1") {
      const item = im1["module-"+unit+"-lesson-"+number];
      if(item.mathematicalPractice) assert.ok(item.mathematicalPractice.startsWith(code+"."));
      assert.notEqual(await sheet.locator("#sheet article > p").innerText(),item.paper.prompt);
    }
    if (id==="IM2.1.5") assert.equal(code,"MP3");
    seen.add(course+code);
    assert.equal(new URL(sheet.url()).hash,"#mp-"+id);
    assert.equal(await sheet.locator(".key").isVisible(),false);
    const prompt = await sheet.locator("#sheet article > p").innerText();
    assert.ok(prompt.length>55);
    prompts.add(prompt);
    await sheet.locator("#showKey").click();
    const [answer,check] = await sheet.locator(".key p").allInnerTexts();
    assert.ok(answer.length>40 && check.length>30);
    answers.add(answer);
    checks.add(check);
    assert.ok(await sheet.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await sheet.emulateMedia({media:"print"});
    assert.equal(await sheet.locator(".key").isVisible(),false);
    assert.equal(await sheet.locator(".tools").isVisible(),false);
    assert.equal(await sheet.locator("#sheet article > p").isVisible(),true);
    await sheet.emulateMedia({media:"screen"});
  }
  assert.equal(seen.size,32);
  for (const set of [prompts,answers,checks]) assert.equal(set.size,tasks.length);
  await sheet.goto(url.split("#")[0]+"?test#mp-APPC.1.15");
  assert.equal(await sheet.locator("#sheet").count(),0);
});

test("compare dated practice observations without assigning credit or transferring a student record", async (t) => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:390,height:850}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html",import.meta.url).href);
  await page.getByRole("button",{name:"Student progress",exact:true}).click();
  const panel = page.locator("#mp-review");
  assert.equal(await panel.count(),1);
  await panel.locator("summary").click();
  const summary = page.locator("#mp-list");
  const message = page.locator("#mp-message");
  const submit = () => panel.locator('button[type="submit"]').click();
  const date = (when,value) => page.fill("#mp-"+when,value);
  const key = page.locator("#review-key");
  await key.fill("Review_314");
  await date("earlier","2026-12-01");
  await date("current","2026-12-01");
  await submit();
  assert.match(await message.innerText(),/earlier date/);
  await date("current","2026-12-15");
  await submit();
  assert.match(await message.innerText(),/at least one/);
  const choose = (code,when,id) => page.selectOption("#"+code+"-"+when,id);
  const rate = (code,when,status) => page.selectOption("#"+code+"-"+when+"-result",status);
  await choose("MP3","earlier","IM1.12.3");
  await submit();
  assert.match(await message.innerText(),/MP3/);
  await rate("MP3","earlier","help");
  await choose("MP3","current","IM2.1.5");
  await rate("MP3","current","independent");
  await choose("MP7","earlier","IM1.13.5");
  await rate("MP7","earlier","partial");
  const ap = await page.locator('#MP1-current option[value^="APPC."]').first().getAttribute("value");
  await choose("MP1","current",ap);
  await rate("MP1","current","help");
  await submit();
  assert.equal(await key.evaluate(n => n.readOnly),true);
  const text = await summary.innerText();
  assert.match(text,/MP3.*2026-12-01.*IM1 12.3.*With help.*2026-12-15.*IM2 1.5.*Independent/s);
  assert.match(text,/MP7.*Incomplete.*No observation/s);
  assert.match(text,/MP1.*No observation.*APPC.*With help/s);
  assert.doesNotMatch(text,/Review_314|mastered|%|failed/i);
  assert.equal(await summary.locator('a[href="#mp-IM2.1.5"]').count(),1);
  assert.equal(await page.inputValue("#standard-results"),"");
  assert.equal(await page.inputValue("#manual-export"),"");
  assert.equal(await page.innerText("#standard-summary"),"");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await choose("MP3","current","IM1.12.3");
  assert.equal(await summary.innerText(),"");
  assert.equal(await page.inputValue("#MP3-current-result"),"");
  await rate("MP3","current","independent");
  await submit();
  assert.match(await summary.innerText(),/same question/i);
  await date("current","2026-12-16");
  assert.equal(await summary.innerText(),"");
  await panel.locator('button[type="reset"]').click();
  assert.equal(await page.inputValue("#MP3-earlier"),"");
  await page.fill("#standard-results","MP3 D M");
  await page.click("#progress");
  assert.match(await page.innerText("#standard-summary"),/Check row 1/);
  await choose("MP7","earlier","IM1.13.5");
  await page.click("#clear-student");
  assert.equal(await page.inputValue("#MP7-earlier"),"");
  assert.equal(await key.inputValue(),"");
});

test("separate IM3 draft methods, school objectives and earlier checks from credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const { skills, required, support, entry, tasks, confirm } = await page.evaluate(() => ({
    skills: db.skills.slice(976, 982),
    required: prerequisiteLinks.filter(([, d]) => d >= 977 && d <= 982).map((p) => p.slice(0, 4)),
    support: supportLinks.filter(([s, d]) => (s >= 977 && s <= 982) || (d >= 977 && d <= 982)).map((p) => p.slice(0, 2)),
    entry: entryTasks, tasks: prerequisiteTasks, confirm: confirmationTasks,
  }));
  assert.deepEqual(skills.map((r) => [r["First lesson"], r.Objectives, r["Primary Common Core"]]), [
    ["IM3.1.7", "", "A-CED.A.1"],
    ["IM3.2.4", "", "A-APR.D.6"],
    ["IM3.2.5", "IM3-M02-O09", "S-CP.B.9"],
    ["IM3.3.2", "IM3-M03-O02", "A-SSE.A.2"],
    ["IM3.3.2", "IM3-M03-O03", "A-SSE.A.2"],
    ["IM3.3.5", "IM3-M03-O07", "N-CN.C.9"],
  ]);
  for (const r of skills) {
    assert.equal(r["Review status"], "draft");
    assert.equal(r["IM3 Independent examples"], "");
    assert.match(r["Reason or limit"], /on hold/);
    assert.doesNotMatch(r["All lessons and evidence status"], / direct/);
  }
  assert.equal(skills[1]["Direct Common Core"], "");
  assert.equal(skills[5]["Direct Common Core"], "");
  assert.deepEqual(required.sort(), [[944, 981, 1, "draft"], [946, 978, 1, "draft"], [777, 982, 1, "draft"]].sort());
  assert.deepEqual(support.sort(), [[760, 977], [705, 977], [625, 979], [769, 979], [696, 980], [981, 772]].sort());
  assert.match(entry[772][1], /27.*8.*3.*−2/);
  for (const [sheet, max] of [[entry, 5], [tasks, 6], [confirm, 7]]) {
    assert.match(sheet[977][1], new RegExp("0 < x ≤ " + max));
    assert.match(sheet[978][1], /Exclude/);
    assert.match(sheet[979][0], /independent/i);
    assert.match(sheet[982][1], /changes/);
  }
  assert.match(tasks[980][1], /m³ − 27.*m³ \+ 27/);
  assert.match(tasks[981][1], /x¹²/);
  assert.match(tasks[981][3], /9 is not twice 4/);
});

test("keep IM3 Module 5 method checks separate from the assigned skill", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const data = await page.evaluate(() => ({
    methods: db.skills.slice(982, 988).map(r => [r["First lesson"], r["Primary Common Core"], r["Conditional check rows"]]),
    hard: prerequisiteLinks.filter(([, d]) => d >= 983).map(r => r.slice(0,4)),
    shared: [123, 305, 719, 888].map(i => db.skills[i-1]["All lessons and evidence status"]),
    earlier: db.skills[887]["First lesson"],
    work: [entryTasks, prerequisiteTasks, confirmationTasks].map(table => [table[985], table[988]]),
  }));
  assert.deepEqual(data.methods, [
    ["IM3.5.3", "F-IF.A.2", "32"],
    ["IM3.5.4", "F-IF.A.3", "299"],
    ["IM3.5.4", "F-BF.A.2", "299"],
    ["IM3.5.4", "A-SSE.B.4", "15 | 798"],
    ["IM3.5.4", "A-SSE.B.4", "298 | 798"],
    ["IM3.5.5", "S-ID.B.6a", "719"],
  ]);
  assert.deepEqual(data.hard, [[32, 983, 1, "draft"], [298, 987, 1, "draft"]]);
  assert.equal(data.earlier, "IM3.5.5");
  for (const row of data.shared) assert.match(row, /IM3\.5\.[45] (partial_operation|no_separate_opener_objective)/);
  for (const [[, ratios], [question, fit]] of data.work) {
    assert.match(ratios, /−|-/);
    assert.match(question, /both R² values on (distance|the mass scale|the intensity scale)/i);
    assert.match(fit, /log/i);
  }
});

test("reconcile all MAP rows with course links and keep partial IM3 tasks separate", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const ids = (text) => text.split(" | ").filter(Boolean);
  const courses = ["IM1", "IM2", "IM3", "APPC"];
  for (const entry of data.map) {
    const course = entry.Course;
    const code = entry["Common Core"];
    const standard = data.standards.find(r => r["Common Core"] === code);
    const direct = ids(standard[course + " direct rows"]);
    const component = ids(standard[course + " component rows"]);
    const index = courses.indexOf(course);
    const links = c => ids(standard[c + " direct rows"]);
    const earlier = new Set(courses.slice(0, index).flatMap(links).filter(id => !direct.includes(id)));
    const later = new Set(courses.slice(index + 1).flatMap(links)
      .filter(id => !direct.includes(id) && !earlier.has(id)));
    const label = course + " " + code;
    assert.deepEqual(ids(entry["Direct skill rows"]), direct, label);
    assert.deepEqual(ids(entry["Component rows"]), component, label);
    assert.deepEqual(new Set(ids(entry["Earlier direct rows"])), earlier, label);
    assert.deepEqual(new Set(ids(entry["Later direct rows"])), later, label);
    assert.equal(new Set([...direct, ...component]).size, direct.length + component.length, label);
    if (!data.summary.some(([c, area]) => c === course && area === entry["MAP area candidate"])) continue;
    for (const id of [...direct, ...component]) {
      const tag = data.skills[Number(id) - 1][course + " MAP area candidate"];
      const [, primary, sequence, scope] = tag.split(" / ");
      assert.equal(sequence, "in sequence", label + " " + id);
      if (primary === code)
        assert.equal(scope, direct.includes(id) ? "direct" : "component", label + " " + id);
    }
  }
  for (const [course, area, total, direct, verify, partial, missing, codes] of data.summary) {
    const rows = data.map.filter(r => r.Course === course && r["MAP area candidate"] === area);
    const count = name => rows.filter(r => r["Course decision"] === name).length;
    assert.deepEqual([total, direct, verify, partial, missing], [rows.length,
      count("Direct skill and objective"), count("Check objective match"), count("Component only"),
      count("No exact link") + count("Worked only")], course + " " + area);
    assert.deepEqual(codes, rows.filter(r => !r["Direct skill rows"] && !r["Component rows"]).map(r => r["Common Core"]));
  }
  for (const [id, code, course, lesson] of [

    [676, "N-RN.A.2", "IM2", "IM3.4.5"],
    [850, "F-BF.B.3", "APPC", "IM3.9.6"],
  ]) {
    const standard = data.standards.find(r => r["Common Core"] === code);
    assert.ok(ids(standard[course + " direct rows"]).includes(String(id)));
    assert.ok(ids(standard["IM3 component rows"]).includes(String(id)));
    assert.ok(!ids(standard["IM3 direct rows"]).includes(String(id)));
    const row = data.lessons.find(r => r.Lesson === lesson);
    assert.ok(ids(row["Component high school codes"]).includes(code));
    assert.equal(ids(row["Direct high school codes"]).includes(code), id === 850);
  }
  const radian = data.map.find(r => r.Course === "IM3" && r["Common Core"] === "F-TF.A.1");
  assert.equal(radian["Course decision"], "Component only");
  assert.equal(radian["Earlier direct rows"], "");
  assert.equal(radian["Component rows"], "589 | 975 | 1004");
  assert.equal(radian["Direct skill rows"], "");
  const arc = data.standards.find(r => r["Common Core"] === "G-C.B.5");
  assert.ok(ids(arc["IM3 component rows"]).includes("1004"));
  assert.ok(!ids(arc["IM3 direct rows"]).includes("1004"));
  assert.match(radian["Follow-up"], /unit circle/);
  assert.equal(data.standards.find(r => r["Common Core"] === "A-SSE.B.3b")["IM3 direct rows"], "711");
});

test("distinguish shared methods from the standard checks in IM1 and IM2", async t => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const { skills, standards, lessons, tasks } = await page.evaluate(() => ({
    skills: db.skills, standards: db.standards, lessons: db.lessons, tasks: sharedTasks,
  }));
  const ids = s => s.split(" | ").filter(Boolean);
  for (const [n, code, course, scope] of [
    [266, "F-LE.A.1c", "IM1", "component"],
    [39, "F-IF.B.4", "IM2", "component"],
    [589, "F-TF.A.1", "IM2", "component"],
    [675, "N-RN.A.2", "IM2", "direct"],
    [676, "N-RN.A.2", "IM2", "direct"],
    [703, "F-IF.B.4", "IM2", "direct"],
    [708, "A-SSE.A.2", "IM2", "direct"],
  ]) {
    const record = standards.find(s => s["Common Core"] === code);
    assert.ok(ids(record[course + " " + scope + " rows"]).includes(String(n)), code + " " + n);
    assert.ok(ids(skills[n - 1]["Direct Common Core"]).includes(code));
    assert.ok(skills[n - 1]["Cross-course credit check"]);
  }
  for (const [lesson, code] of [["IM1.8.1", "F-LE.A.1c"], ["IM1.8.3", "F-LE.A.1c"], ["IM2.5.2", "F-TF.A.1"]]) {
    const row = lessons.find(l => l.Lesson === lesson);
    assert.ok(!ids(row["Direct high school codes"]).includes(code), lesson);
    assert.ok(ids(row["Component high school codes"]).includes(code), lesson);
  }
  for (const [question, key] of tasks[589]) {
    assert.match(question, /unit circle/);
    assert.match(key, /unit circle/);
  }
  assert.match(tasks[675][0][1], /7\/6/);
  assert.match(tasks[675][1][1], /5\/4/);
  assert.match(tasks[676][2][1], /5\/3/);
  assert.match(tasks[708][2][1], /difference of squares/);
});

test("match IM3 Module 6 methods to distinct lesson and shared evidence", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const result = await page.evaluate(() => ({
    methods: db.skills.slice(988,991).map(s => [s["First lesson"],s["Component Common Core"],s["Conditional check rows"]]),
    rules: db.skills[802]["All lessons and evidence status"],
    objective: db.objectives.find(r => r.Objective === "IM3-M06-O03"),
    fit: db.skills[970]["Conditional check rows"],
    checks: sharedTasks[801],
    tasks: [entryTasks, prerequisiteTasks, confirmationTasks].map(table => [table[989],table[990],table[991]]),
  }));
  assert.deepEqual(result.methods, [
    ["IM3.6.3", "A-REI.D.11 | F-BF.B.5", "230 | 805"],
    ["IM3.6.5", "F-LE.A.2 | F-LE.B.5", "290 | 807"],
    ["IM3.6.5", "A-CED.A.1", "795 | 807"],
  ]);
  assert.equal(result.rules, "IM3.6.2 partial_operation | IM3.6.4 partial_operation | APPC.2.12 direct");
  assert.equal(result.objective["Direct skill rows"],"806");
  assert.equal(result.objective["Other skill rows"],"803");
  assert.equal(result.fit,"123 | 719 | 805 | 888");
  for (const [question,key] of result.checks) {
    assert.match(question,/concavity/i);
    assert.match(key,/concave down.*concave up/i);
  }
  for (const [[question,key],[rate,model],[compare,bounds]] of result.tasks) {
    assert.match(question,/graph/i);
    assert.match(key,/\([0-9.]+, [0-9.]+\)/);
    assert.match(rate,/rate/i);
    assert.match(model,/ln/);
    assert.match(compare,/strict/i);
    assert.match(bounds,/t [<>] T/);
  }
});

test("track IM3 Module 7 restrictions and variation without assigning held work", () => {
  const db = JSON.parse(readFileSync(new URL("../../../outputs/hs-curriculum-review.html",import.meta.url),"utf8")
    .split('<script id="data" type="application/json">')[1].split("</script>")[0]);
  assert.deepEqual(db.skills.slice(991,996).map(s=>[s["Conditional check rows"],s["Component Common Core"],s["IM3 Independent examples"]]),[
    ["753","F-IF.B.5",""],["810 | 992","F-IF.C.7d",""],
    ["23","A-CED.A.2",""],["25","A-CED.A.2",""],["25 | 972","A-CED.A.2",""]
  ]);
  const objective = n => db.objectives.find(o=>o.Objective === "IM3-M07-O0"+n);
  assert.equal(objective(5)["Other Worked examples"], "math.us-hs.example.im3.7.5.023");
  assert.equal(objective(6)["Other Worked examples"], "math.us-hs.example.im3.7.5.024");
  assert.deepEqual(db.skills[991]["All lessons and evidence status"].split(" | "),
    [1,2,3,4,6].map(n=>"IM3.7."+n+" supported_step"));
  assert.equal(db.skills[879]["First lesson"], "IM3.7.6");
  assert.equal(db.skills[880]["First lesson"], "IM3.7.4");
  assert.equal(db.skills[817]["Support first taught later"], "");
});

test("separate IM3 statistics methods, the earlier skill and the revised comparison", async (t) => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:820}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-1000",import.meta.url).href);
  const data = await page.evaluate(()=>db.skills);
  for(const id of [311,348,356,365,368,369,378,627]){
    const places = data[id-1]["All lessons and evidence status"];
    assert.match(places,/IM[12]\./);
    assert.match(places,/IM3\.8\.[1-4] (partial_operation|supported_step)/);
  }
  assert.deepEqual(data.slice(996,1002).map(row=>row["Component Common Core"]),
    ["S-IC.A.1","S-MD.A.1","S-ID.A.4","S-ID.A.4","S-IC.B.4","S-IC.B.6"]);
  for(const id of [829,997,998,999,1000,1001,1002]){
    const r=data[id-1];
    assert.equal(r["IM3 Independent examples"],"");
    assert.equal(r["Direct Common Core"],"");
    assert.equal(r["Hard prerequisites"],"");
    assert.ok(r["Draft skill support"]);
    await page.selectOption("#target",String(id));
    assert.equal(await page.locator(".key:visible").count(),0);
  }
  assert.match(data[828]["Draft lesson review"],/percentage points/);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  await page.getByLabel("Course to check").selectOption("IM3");
  await page.fill("#series-scope", "S-IC.B.4");
  await page.getByRole("button", { name: "Compare course decisions" }).click();
  const panel = page.locator('[data-entry-standard="S-IC.B.4"]');
  await panel.locator("summary").click();
  const guidance = await panel.locator('[data-entry-skill="1001"]').innerText();
  assert.match(guidance, /Component of the standard.*Skill status · draft/is);
  for (const text of [guidance, data[1000]["Draft lesson review"]]) {
    assert.match(text, /Worked Example 1.*sample standard deviation.*normal approximation/is);
    assert.match(text, /8\.5-1.*known population standard deviation/is);
    assert.match(text, /separate.*simulation.*S-IC\.B\.4/is);
  }
  assert.equal(await page.locator("#series-export").isVisible(), false);
});

test("check IM3 trigonometry by operation without granting credit for AP or held work", async (t) => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:390,height:820}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-1006",import.meta.url).href);
  const data = await page.evaluate(()=>db.skills);
  for (const field of ["Cross-course credit check","Draft lesson review"]) {
    assert.match(data[576][field], /IM3 Lesson 9.2, Examples 1 and 2.*acute angle in a right triangle/);
    assert.doesNotMatch(data[576][field], /acute right triangle/);
  }
  for(const id of [577,578,725,911,913,915,916,917,918,922]){
    const places = data[id-1]["All lessons and evidence status"];
    assert.ok(places.includes(id<900?"IM2.":"APPC."),id);
    assert.match(places,/IM3[.]9[.][2-6] (partial_operation|supported_step)/);
    assert.ok(data[id-1]["Cross-course credit check"]);
  }
  assert.deepEqual(data.slice(1002,1010).map(row=>row["Component Common Core"].split(" | ").sort()),
    [["F-TF.A.2"],["F-TF.A.1","G-C.B.5"],["F-TF.A.3"],["F-IF.B.4"],["F-TF.A.4"],["F-IF.C.7e"],["F-IF.B.4"],["F-IF.B.4","F-IF.B.5"]]);
  for(let id=1003;id<=1010;id++){
    const r=data[id-1];
    for(const key of ["IM3 Independent examples","Direct Common Core","Hard prerequisites"])assert.equal(r[key],"");
    assert.ok(r["Draft skill support"]);
    await page.selectOption("#target",String(id));
    assert.equal(await page.locator(".key:visible").count(),0);
  }
});
test("compare AP practice parts by strand without converting links to credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").first().click();
  await page.fill("#transfer-earlier", "2026-12-01");
  await page.fill("#transfer-current", "2026-12-15");
  const practice = await page.evaluate(() => db.apPractice);
  const row = (id, n, day, misses = []) => {
    const parts = Object.keys(practice[id].parts);
    return ["APPC", "transfer.v1", "2026-12-" + day + "T23:59:59.999Z", id, n,
      parts.length - misses.length, parts.length, misses.join(",") || "-"].join("\t");
  };
  const run = async (...records) => {
    await page.fill("#transfer-evidence", records.join("\n"));
    await panel.getByRole("button", { name: "Review skill checks" }).click();
  };
  const card = (id) => page.locator('[data-practice-row="' + id + '"]');
  const comparison = card(891).locator("[data-comparison]");
  for (const [id, part, other, from] of [[891, "difference", "ratio", 70], [963, "base", "square", 290], [965, "length", "y", 436]]) {
    const suggestion = card(id).locator('a[href="#prerequisites-' + id + '-' + from + '"]');
    const miss = row(id, 1, "02", [part]);
    await run(miss);
    assert.equal(await suggestion.count(), 1);
    await run(row(id, 1, "02", [other]));
    assert.equal(await suggestion.count(), 0);
    await run(miss, row(id, 2, "03"));
    assert.equal(await suggestion.count(), 0);
  }
  for (const [id, part, text] of [[928,"axis",/same axis question.*horizontal axis/i],
    [928,"peak",/height rules repeat.*7 − t/i],[928,"landing",/height rules repeat.*7 − t/i],
    [929,"upright",/same secant type.*same point/i]]) {
    await run(row(id,1,"01",[part]),row(id,2,"12"));
    assert.match(await card(id).innerText(),text);
    await run(row(id,1,"01"),row(id,2,"16",[part]));
    assert.doesNotMatch(await card(id).innerText(),text);
  }
  const prior = row(891, 1, "01", ["ratio", "initialG"]);
  const later = row(891, 2, "15", ["difference", "initialG"]);
  await run(later, prior, row(891, 3, "16"), row(892, 1, "15"), row(854, 1, "01"),
    row(271, 1, "04"), row(871, 1, "01"));
  assert.equal(await comparison.count(), 1);
  const text = await comparison.innerText();
  assert.match(text, /Attempt 1 to attempt 2/);
  assert.match(text, /Now correct · 3\b/);
  assert.match(text, /Newly missed · 1\b/);
  assert.match(text, /Attempt 1 · Check part 3 before comparing part 4/);
  assert.match(text, /Missed both times · None/);
  assert.match(await card(891).innerText(), /Functions.*Direct Common Core · F-BF\.A\.2.*Partial Common Core · F-LE\.A\.2/s);
  assert.match(await card(892).innerText(), /Partial Common Core · F-BF\.A\.2.*F-LE\.A\.1/);
  assert.doesNotMatch(await card(892).innerText(), /Direct Common Core/);
  assert.match(await card(854).innerText(), /No Common Core link/);
  assert.match(await card(871).innerText(), /Algebra.*Functions/);
  assert.match(await card(271).innerText(), /Direct Common Core · F-IF\.A\.2/);
  assert.equal(await panel.locator("[data-comparison]").count(), 1);
  const skills = await page.evaluate(() => db.skills);
  await run(...Object.keys(practice).flatMap((id) => [
    row(id, 1, "01", [Object.keys(practice[id].parts)[0]]), row(id, 2, "15"),
  ]));
  assert.equal(await panel.locator("[data-comparison]").count(), Object.keys(practice).length);
  for (const id of Object.keys(practice)) {
    const item = skills[Number(id) - 1];
    const lines = (await card(id).innerText()).split("\n");
    assert.ok(lines.includes(item.Strands), id);
    for (const [label, field] of [["Direct", "Direct"], ["Partial", "Component"]]) {
      const codes = item[field + " Common Core"];
      const shown = lines.filter((line) => line.startsWith(label + " Common Core · "));
      assert.deepEqual(shown, codes ? [label + " Common Core · " + codes] : [], id);
    }
    const corrected = id === "878" ? "Numerator degree is lower" : id === "884" ? "None" : "1";
    assert.ok(lines.includes("Now correct · " + corrected), id);
    assert.ok(lines.includes("Newly missed · None"), id);
    assert.ok(lines.includes("Missed both times · None"), id);
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Topic 1.11 changes the term each time and the coefficient sum every two attempts.
  const binomial = card(884).locator("[data-comparison]");
  const repeated = card(884).locator("[data-repeat]");
  const coefficient = ["coefficient", "identity"];
  await run(row(884, 1, "01"), row(884, 2, "01", coefficient), row(884, 3, "15"));
  assert.match(await binomial.innerText(), /terms 2 and 4.*different sums.*Now correct · None/s);
  await run(row(884, 2, "01", coefficient), row(884, 3, "15", coefficient));
  assert.match(await binomial.innerText(), /Missed both times · None/);
  assert.equal(await repeated.count(), 0);
  await run(row(884, 1, "01", ["pascal", "identity"]), row(884, 2, "15", ["pascal", "identity"]));
  assert.match(await binomial.innerText(), /Missed both times · 3/);
  assert.equal(await repeated.count(), 1);
  assert.match(await repeated.innerText(), /attempt 1/);
  await run(row(884, 1, "01", coefficient), row(884, 2, "02"), row(884, 3, "15"));
  assert.match(await binomial.innerText(), /Now correct · 2\n/);
  await run(row(884, 1, "01", coefficient), row(884, 2, "02"), row(884, 3, "03"),
    row(884, 4, "04"), row(884, 5, "15"));
  assert.match(await binomial.innerText(), /Now correct · 2, 3/);
  // Topic 1.7 rotates the three degree cases. A letter names a part of one attempt only.
  const ends = card(878).locator("[data-comparison]");
  for (const [before, after, label] of [
    ["a", "c", "Numerator degree is lower"],
    ["b", "a", "Degrees are equal"],
    ["c", "b", "Numerator degree is higher"],
  ]) {
    await run(row(878, 1, "01", [before]), row(878, 2, "15", [after]));
    const lines = (await ends.innerText()).split("\n");
    assert.ok(lines.includes("Missed both times · " + label));
    assert.ok(lines.includes("Now correct · None"));
    assert.ok(lines.includes("Newly missed · None"));
  }
  assert.match(await card(878).innerText(), /Missed parts in question order · 3.*Missed parts in question order · 2/s);
  await run(row(878, 2, "01", ["a"]), row(878, 3, "15", ["a"]));
  assert.match(await ends.innerText(), /Now correct · Degrees are equal.*Newly missed · Numerator degree is higher.*Missed both times · None/s);
  await run(prior, row(891, 3, "15"));
  assert.equal(await comparison.count(), 0);
  await run(prior, later, row(891, 4, "16"));
  assert.equal(await comparison.count(), 0);
  await run(prior, ...Array.from({length: 12}, (_, i) => row(891, i + 2, "14")));
  assert.match(await card(891).innerText(), /same question/i);
  assert.equal(await comparison.count(), 0);
  const cycle = Array.from({ length: 12 }, (_, i) =>
    row(891, i + 1, "01", i === 11 ? ["ratio"] : []),
  );
  await run(...cycle, row(891, 13, "14"));
  assert.match(await card(891).innerText(), /same question/i);
  assert.equal(await comparison.count(), 0);
  await run(cycle.at(-1), row(891, 13, "14"));
  assert.match(await card(891).innerText(), /missing attempts/i);
  assert.equal(await comparison.count(), 0);
  // A given zero and a list of zeros can share a seed without repeating a question.
  const zero = (n, list, day) => list
    ? ["APPC", "transfer.v1", "2026-12-" + day + "T23:59:59.999Z", 776, n, 3, 3, "-"].join("\t")
    : row(776, n, day);
  const zeros = Array.from({ length: 12 }, (_, i) => zero(i + 1, i % 2 === 1, "01"));
  await run(...zeros, zero(13, true, "14"));
  assert.match(await card(776).locator("[data-comparison]").innerText(), /Attempt 12 to attempt 13/);
  // Old attempt 2 used one zero. Attempt 14 repeats it on the earlier review date.
  zeros[1] = zero(2, false, "01");
  await run(...zeros, zero(13, true, "01"), zero(14, false, "01"), zero(15, true, "14"), zero(16, false, "14"));
  assert.match(await card(776).innerText(), /same question/i);
  assert.equal(await card(776).locator("[data-comparison]").count(), 0);
  await run(prior, row(891, 2, "03"), row(891, 3, "15"));
  assert.match(await comparison.innerText(), /Attempt 1 to attempt 3.*Check part 3 before comparing part 4.*Now correct · 3\n/s);
  assert.equal(await page.locator("#standard-results").inputValue(), "");
  assert.equal(await page.locator("#appc-evidence").inputValue(), "");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.fill("#transfer-earlier", "2026-12-02");
  assert.equal(await panel.locator("[data-comparison]").count(), 0);
});

test("connect AP equations and inequalities to all four methods without giving combined credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 390, height: 850}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress" }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").first().click();
  await page.fill("#transfer-earlier", "2026-12-01");
  await page.fill("#transfer-current", "2026-12-15");
  const work = (id, total, misses) => ["APPC", "transfer.v1", "2026-12-03T12:00:00.000Z", id, 1,
    total - misses.length, total, misses.join(",") || "-"].join("\t");
  const run = async (...rows) => {
    await page.fill("#transfer-evidence", rows.join("\n"));
    await panel.getByRole("button", { name: "Review skill checks" }).click();
  };
  const equations = work(905,5,[]);
  const inequalities = work(906,5,[]);
  const models = work(907,6,["initial","output"]);
  for (const r of [equations, inequalities]) {
    await run(r);
    const link = panel.locator('a[href="#objective-APPC-2.13.A"]');
    assert.equal(await link.count(),1);
    assert.match(await link.innerText(),/equations and inequalities/);
    assert.match(await panel.locator("#transfer-list").innerText(), /four methods/);
  }
  await run(equations, inequalities, models);
  const steps = panel.locator('[data-practice-row="907"] [data-operation]');
  assert.equal(await steps.count(), 2);
  assert.equal(await steps.nth(0).locator('a[href="#skills-106"]').count(), 1);
  assert.equal(await steps.nth(1).locator('a[href="#skills-805"]').count(), 1);
  assert.equal(await page.locator("#standard-results").inputValue(),"");
  assert.equal(await page.locator("#appc-evidence").inputValue(),"");
  const [sheet] = await Promise.all([
    page.waitForEvent("popup"),
    panel.locator('a[href="#objective-APPC-2.13.A"]').first().click(),
  ]);
  await sheet.waitForLoadState();
  assert.equal(await sheet.locator("#sheet article").count(),4);
  assert.equal(await sheet.locator("#sheet .key:visible").count(),0);
  assert.ok(await sheet.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("give every IM3 skill a direct entry, a return and a separate confirmation", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(report);
  const ids = await page.evaluate(() =>
    db.skills
      .filter(
        (s) =>
          s["All lessons and evidence status"].split(" | ").some((p) => p.startsWith("IM3.")) &&
          !sharedLink(s["Review row"]) &&
          !im3WrittenCheck(s["Review row"]) &&
          !["checks", "prerequisites"].includes(entryWorksheet(s["Review row"])),
      )
      .map((s) => s["Review row"]),
  );
  assert.equal(ids.length, 54);
  assert.ok(!ids.includes("791"));
  assert.match(await page.evaluate(() => sharedLink("791")), /#shared-791/);
  const prompts = new Set();
  for (const id of ids) {
    await page.goto(report + "#entry-" + id);
    await page.reload();
    assert.equal(await page.locator("#component").count(), 1, id);
    assert.equal(await page.inputValue("#component"), "entry");
    for (const stage of ["entry", "return", "confirm"]) {
      await page.selectOption("#component", stage);
      const sheet = page.locator("#sheet");
      assert.equal(await sheet.locator("article").count(), 1);
      const prompt = await sheet.locator("article > p").first().innerText();
      assert.ok(prompt.length > 26 && !prompts.has(prompt), id + " " + prompt);
      prompts.add(prompt);
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      assert.equal(await sheet.locator("svg").count(), ["744", "746"].includes(id) ? 1 : 0, id);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      await page.click("#showKey");
      assert.ok((await sheet.locator(".key").innerText()).length > 45, id);
      if (stage === "confirm") {
        const old = await page.evaluate((id) => im3Confirmation(id)?.[0], id);
        if (old) assert.equal(prompt, old.split(" @")[0], id);
      }
    }
  }
  assert.equal(prompts.size, 162);
});

test("route entry to the course checks and separate the standard from the operation", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 810 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.click("#series-review summary");
  const courses = ["IM1", "IM2", "IM3", "APPC"];
  const previous = {};
  for (const course of courses) {
    const files = (name) =>
      JSON.parse(
        readFileSync(
          new URL(
            `../../../apps/math/curriculum/${course.toLowerCase()}/${name}.json`,
            import.meta.url,
          ),
          "utf8",
        ),
      );
    const standards = course === "APPC" ? {} : files("standard-checks");
    const skills =
      course === "IM3" ? Object.values(files("independent-skill-checks")).map((s) => s.row) : [];
    await page.selectOption("#series-target", course);
    const covered = new Set(),
      direct = new Set(),
      grouped = new Set(),
      written = new Set();
    for (const parent of [false, true]) {
      const scope = await page.evaluate(
        (parent) =>
          db.standards
            .filter((r) => !!r["More specific codes"] === parent)
            .map((r) => r["Common Core"]),
        parent,
      );
      await page.fill("#series-scope", scope.join(" "));
      await page.getByRole("button", { name: "Compare course decisions" }).click();
      const result = await page.evaluate(
        ({ course, skills, methods }) => {
          const covered = [],
            direct = [],
            grouped = [],
            written = [];
          const linked = new Set(
            db.objectives
              .filter((row) => row.Objective.startsWith(course + "-"))
              .flatMap((row) => [row["Direct skill rows"], row["Other skill rows"]])
              .flatMap((ids) => ids.split(" | ").filter(Boolean)),
          );
          for (const panel of document.querySelectorAll("[data-entry-standard]")) {
            const code = panel.dataset.entryStandard;
            const guide = panel.querySelector("[data-core-check]");
            const check = panel.querySelector("[data-check-method]");
            const method = methods[code];
            if (Boolean(check) !== Boolean(method)) throw Error(course + " missing method check " + code);
            if (method) {
              const skill = db.skills[method.row - 1];
              const prefix = sharedIds.includes(String(method.row)) ? "#shared-" : "#entry-";
              if (check.hash !== prefix + method.row ||
                  check.textContent !== skill.Skill ||
                  !skill["All lessons and evidence status"].split(" | ").some((place) =>
                    place.startsWith(method.lesson.replace(" ", ".") + " ")) ||
                  check.closest("[data-entry-skill]"))
                throw Error(course + " wrong method for " + code + " " + check.outerHTML + " expected " + prefix + method.row + " in " + method.lesson);
            }
            if (guide) {
              if (
                !guide.textContent.includes(course + " teacher dashboard") ||
                !guide.textContent.includes(code) ||
                !guide.textContent.includes("Return after help") ||
                !guide.textContent.includes("Independent confirmation")
              )
                throw Error("Bad core check " + code);
              covered.push(code);
            }
            for (const node of panel.querySelectorAll("[data-entry-skill]")) {
              const id = Number(node.dataset.entrySkill);
              if (node.textContent.includes("Record skill evidence only") === linked.has(String(id)))
                throw Error(course + " incorrect objective guidance " + id);
              if (node.querySelector('a[href="#entry-' + id + '"],a[href="#shared-' + id + '"]'))
                direct.push(id);
              const task = node.querySelector("[data-ap-written],[data-im3-written]");
              if (Boolean(task) !== (course === "APPC" || skills.includes(id)))
                throw Error(course + " wrong written route " + id);
              if (task) {
                if (
                  !task.textContent.includes("Independent confirmation") ||
                  node.textContent.includes("No entry worksheet")
                )
                  throw Error(course + " wrong guidance " + id);
                written.push(id);
              }
              const combo = node.querySelector("a[data-entry-objective]");
              if (combo) {
                const name = combo.hash.slice("#objective-".length);
                if (
                  !name.startsWith(course + "-") ||
                  !objectiveQuestions[name].every(([, ...parts]) =>
                    parts.some((part) => part[2] === id),
                  )
                )
                  throw Error("Wrong objective " + id);
                grouped.push(id);
              }
            }
          }
          return { covered, direct, grouped, written };
        },
        { course, skills, methods: standards },
      );
      const targets = await page.locator("[data-entry-standard]").evaluateAll(nodes =>
        nodes.map(panel => [panel.dataset.entryStandard, [...panel.querySelectorAll("[data-earlier-standard]")].map(a => a.hash)]));
      for (const [code, links] of targets) {
        const expected = Object.entries(previous)
          .filter(([,codes]) => codes.includes(code)).map(([c]) => "#standard-" + c + "-" + code);
        assert.deepEqual(links,expected,course+" "+code);
      }
      result.covered.forEach((s) => covered.add(s));
      result.direct.forEach((s) => direct.add(s));
      result.grouped.forEach((s) => grouped.add(s));
      result.written.forEach((s) => written.add(s));
      assert.equal(await page.inputValue("#series-export"), "");
    }
    previous[course] = Object.keys(standards);
    assert.deepEqual([...covered].sort(), Object.keys(standards).sort());
    if (course === "IM1") {
      const { linked, translation } = await page.evaluate(() => ({
        linked: db.standards.flatMap((row) =>
          ["IM1 direct rows", "IM1 component rows"].flatMap((key) =>
            row[key] ? row[key].split(" | ").map(Number) : [],
          ),
        ),
        translation: entryWorksheet("1"),
      }));
      assert.deepEqual(direct, new Set(linked));
      assert.equal(direct.size, 499);
      assert.ok(!direct.has(1) && translation, "Keep verbal translation outside standards entry");
    }
    if (course === "IM2") assert.equal(direct.size, 249);
    if (course === "IM3") assert.equal(direct.size, 231);
    if (course === "APPC") {
      assert.equal(direct.size, 103);
      assert.equal(written.size, 103);
    }
    if (course === "IM1") for (const id of [9, 140, 143, 114, 115]) assert.ok(grouped.has(id), id);
    if (course === "IM2")
      for (const id of [599, 959, 643, 644, 730, 731]) assert.ok(grouped.has(id), id);
  }
  assert.match(await page.innerText("#series-review"), /teacher decides which practice/i);
  assert.equal(await page.inputValue("#standard-results"), "");
});

test("open the new IM3 entry problems from the skill and lesson lists", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const ids = await page.evaluate(() => Object.keys(independentQuestions).filter(id => db.skills[id - 1]["First lesson"].startsWith("IM3.")));
  for (const name of ["Skills", "Lessons"]) {
    await page.getByRole("button", { name, exact: true }).click();
    await page.selectOption("#course", "IM3");
    while (await page.locator("#more").count()) await page.click("#more");
    const found = await page.evaluate(
      (name) =>
        [...document.querySelectorAll("#list a[data-im3-entry]")].map((a) => {
          const id = a.dataset.im3Entry;
          const title = a.closest("details").querySelector("summary").textContent;
          const matches =
            name === "Skills"
              ? title.startsWith(id + " · ")
              : db.skills[id - 1]["All lessons and evidence status"]
                  .split(" | ")
                  .some((placement) => title.startsWith(placement.split(" ")[0] + " · "));
          if (a.hash !== "#entry-" + id || !matches) throw Error(id + " " + title);
          return id;
        }),
      name,
    );
    assert.deepEqual([...new Set(found)].sort(), ids.sort());
    await page.fill("#search", name === "Skills" ? "746" : "IM3.1.1");
    await page.locator("#list summary").click();
    const link = page.locator('#list a[data-im3-entry="746"]');
    const [copy] = await Promise.all([page.waitForEvent("popup"), link.click()]);
    await copy.waitForLoadState();
    assert.equal(await copy.inputValue("#target"), "746");
    assert.equal(await copy.inputValue("#component"), "entry");
    assert.equal(await copy.locator(".key:visible").count(), 0);
    await copy.close();
    await page.selectOption("#course", "IM2");
    assert.equal(await page.locator("[data-im3-entry]").count(), 0);
  }
});

for (const [course, ids] of [
  [
    "IM1",
    [
      1, 2, 5, 6, 8, 9, 11, 12, 13, 14, 18, 20, 21, 22, 23, 24, 26, 27, 28, 31, 33, 35, 36, 38, 41,
      43, 44, 45, 46, 48, 51, 52, 53, 54, 56, 58, 59, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71,
      72, 73, 74, 76, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 89, 90, 91, 92, 93, 94, 95, 96, 98,
      99, 100, 101, 102, 103, 104, 105, 109, 110, 111, 112, 114, 115, 116, 118, 119, 121, 122, 124,
      125, 126, 127, 128, 130, 131, 134, 136, 137, 138, 140, 141, 142, 143, 144, 145, 146, 147, 148,
      149, 151, 152, 153, 154, 155, 158, 159, 160, 161, 162, 163, 165, 167, 169, 170, 171, 173, 174,
      175, 176, 177, 178, 179, 180, 181, 183, 185, 186, 187, 188, 189, 190, 191, 193, 194, 195, 196,
      197, 198, 199, 200, 201, 202, 204, 205, 206, 207, 208, 209, 212, 213, 214, 216, 217, 218, 219,
      220, 222, 223, 228, 229, 231, 232, 233, 234, 235, 236, 238, 239, 240, 241, 242, 243, 244, 245,
      248, 251, 252, 253, 254, 255, 258, 259, 260, 261, 262, 264, 267, 268, 269, 270, 273, 274, 275,
      276, 277, 278, 279, 280, 281, 282, 283, 286, 288, 289, 290, 294, 295, 296, 301, 302, 304, 306,
      307, 308, 310, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327,
      328, 329, 330, 331, 332, 334, 335, 336, 337, 338, 339, 340, 341, 342, 343, 346, 349, 350, 351,
      352, 353, 357, 359, 361, 362, 363, 364, 366, 367, 370, 371, 372, 373, 374, 375, 376, 377, 379,
      380, 381, 382, 384, 385, 387, 388, 389, 390, 392, 393, 394, 395, 396, 397, 399, 400, 401, 402,
      403, 404, 409, 410, 411, 414, 415, 416, 417, 418, 419, 420, 421, 422, 423, 424, 425, 426, 428,
      429, 431, 432, 434, 435, 436, 439, 440, 441, 442, 443, 444, 445, 446, 447, 448, 450, 451, 452,
      453, 454, 455, 456, 457, 459, 460, 461, 462, 464, 466, 467, 468, 469, 470, 471, 472, 474, 475,
      476, 479, 480, 483, 484, 485, 486, 487, 489, 491, 493, 494, 495, 497, 498, 499, 501, 502, 503,
      504, 506, 507, 508, 513, 514, 520, 521,
    ],
  ],
  [
    "IM2",
    [
      523, 524, 525, 526, 527, 528, 529, 530, 531, 532, 533, 535, 536, 537, 538, 539, 540, 541, 543,
      544, 545, 547, 548, 549, 550, 551, 553, 555, 556, 557, 558, 559, 560, 563, 565, 566, 567, 568,
      569, 570, 571, 572, 573, 574, 575, 576, 580, 581, 582, 583, 584, 585, 586, 587, 588, 590, 592,
      593, 594, 595, 596, 597, 598, 599, 600, 601, 602, 603, 605, 606, 607, 608, 609, 610, 611, 612,
      614, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 629, 630, 632, 633, 634, 635, 639,
      641, 642, 643, 644, 645, 646, 647, 648, 650, 651, 654, 657, 659, 660, 663, 664, 665, 666, 668,
      669, 670, 672, 673, 674, 678, 679, 680, 682, 683, 685, 686, 689, 693, 694, 695, 696, 697, 698,
      699, 700, 701, 702, 712, 715, 717, 718, 720, 722, 726, 727, 728, 729, 730, 731, 732, 733, 943,
      944, 945, 947, 948, 949, 950, 951, 952, 953, 955, 957, 958, 959, 961, 1012,
    ],
  ],
  ["IM3", [796, 800, 820, 837, 842]],
  [
    "APPC",
    [853, 854, 855, 857, 859, 861, 863, 864, 869, 871, 875, 876, 884, 886, 893, 908, 910, 924, 962, 963, 964, 967],
  ],
]) {
  test("cover the remaining " + course + " skills with independent questions", async (t) => {
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
    const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
    await page.goto(url + "#entry-" + ids[0]);

    const routes = await page.evaluate((ids) => ids.filter((id) => !entryWorksheet(id)), ids);
    assert.deepEqual(routes, []);
    assert.match(
      await page.locator("main h2").first().innerText(),
      new RegExp(course + " independent"),
    );
    const questions = new Set();
    for (const id of ids) {
      await page.selectOption("#target", String(id));
      assert.equal(await page.inputValue("#component"), "entry");
      const skill = await page.evaluate((id) => db.skills[id - 1], id);
      assert.ok((await page.innerText("#next")).includes(skill["Diagnostic check"]));
      const hasObjective = skill.Objectives.split(" | ").some((code) =>
        code.startsWith(course + "-"),
      );
      assert.equal(
        (await page.innerText("#next")).includes("Record skill evidence only"),
        !hasObjective,
        id,
      );
      for (const stage of ["entry", "return", "confirm"]) {
        await page.selectOption("#component", stage);
        const sheet = page.locator("#sheet");
        const prompt = await sheet.locator("article > p").first().innerText();
        if (id === 632)
          assert.match(await page.innerText("#targetName"), /P\(B \| A\) = P\(A ∩ B\) \/ P\(A\)/);
        if ([400, 403, 409, 416, 417, 635].includes(id)) {
          assert.equal(await sheet.locator("table th[scope=col]").count(), 3);
          assert.equal(await sheet.locator("table th[scope=row]").count(), 3);
          assert.equal(await sheet.locator("table td").count(), 9);
        }
        assert.ok(prompt.length > 24 && !questions.has(prompt), id + " " + prompt);
        assert.doesNotMatch(await sheet.innerText(), /Record skill evidence only/);
        questions.add(prompt);
        assert.equal(await sheet.locator(".key:visible").count(), 0);
        const graphic = [
          22, 28, 35, 41, 43, 82, 85, 96, 104, 121, 125, 131, 159, 183, 194, 202, 213, 214, 217,
          451, 459, 231, 233, 234, 236, 262, 264, 377, 379, 425, 429, 453, 699, 140, 307, 315, 318,
          323, 325, 328, 329, 340, 341, 371, 375, 388, 479, 641, 648, 668, 701, 702, 717, 733, 953,
          384, 853, 854, 855, 857, 859, 908,
        ].includes(id);
        assert.equal(
          await sheet.locator("svg[aria-label]").count(),
          Number(graphic),
          id + " " + stage,
        );
        assert.ok(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          id,
        );
        await page.click("#showKey");
        assert.ok((await sheet.locator(".key").innerText()).length > 35, id);
      }
    }
    assert.equal(questions.size, ids.length * 3);
    for (const tab of ["Skills", "Lessons"]) {
      await page.getByRole("button", { name: tab, exact: true }).click();
      await page.selectOption("#course", course);
      while (await page.locator("#more").count()) await page.click("#more");
      const found = await page
        .locator("#list a[data-" + course.toLowerCase() + "-entry]")
        .evaluateAll(
          (links, course) =>
            links.map((a) => {
              if (a.hash !== "#entry-" + a.dataset[course.toLowerCase() + "Entry"])
                throw Error(a.hash);
              return Number(a.dataset[course.toLowerCase() + "Entry"]);
            }),
          course,
        );
      for (const id of ids) assert.ok(found.includes(id), tab + " " + id);
      await page.selectOption("#course", course === "IM1" ? "IM2" : "IM1");
      assert.equal(await page.locator("a[data-" + course.toLowerCase() + "-entry]").count(), 0);
    }
  });
}
test("use numerical distributions and compare center and spread in IM1", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html#entry-315", import.meta.url);
  await page.goto(url.href);
  const sheet = page.locator("#sheet");
  for (const [id, stage, expected] of [
    ["315", "entry", /median stays at 3.*range drops from 5 to 2/],
    ["315", "return", /median stays at 8.*range drops from 5 to 2/],
    ["315", "confirm", /median falls from 12 to 11\.5.*range drops from 5 to 2/],
    ["367", "entry", /medians are 4 and 2.*5 − 3 = 2.*3 − 1 = 2/],
    ["367", "return", /medians are 5 and 7.*6 − 4 = 2.*8 − 6 = 2/],
    ["367", "confirm", /medians are 13 and 10.*15 − 11 = 4.*11 − 9 = 2/],
  ]) {
    await page.selectOption("#target", id);
    await page.selectOption("#component", stage);
    const prompt = await sheet.locator("article > p").first().innerText();
    if (id === "315") {
      assert.match(prompt, /median and range.*without/);
      assert.equal(await sheet.locator("svg circle").count(), 9);
      assert.match(await sheet.locator("svg").getAttribute("aria-label"), /\d+ has \d+ dots/);
    } else {
      assert.match(prompt, /center and spread.*[Cc]alculate.*compare/);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await sheet.locator(".key:visible").count(), 0);
    await page.click("#showKey");
    const key = await sheet.locator(".key").innerText();
    assert.match(key, expected);
    if (id === "367")
      assert.match(key, /mean and standard deviation.*median and interquartile range/);
    await page.emulateMedia({ media: "print" });
    assert.equal(await sheet.locator(".key:visible").count(), 0);
    assert.ok(await sheet.locator("article > p").first().isVisible());
    await page.emulateMedia({ media: "screen" });
  }
});
test("separate labels on the histogram and box plot comparisons", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html#entry-384", import.meta.url);
  await page.goto(url.href);
  for (const id of ["384", "388"]) {
    await page.selectOption("#target", id);
    for (const stage of ["entry", "return", "confirm"]) {
      await page.selectOption("#component", stage);
      const figure = page.locator("#sheet svg");
      const groups = await figure.locator("g").evaluateAll((groups) =>
        groups.map((group) => {
          const labels = [...group.querySelectorAll("text")].slice(1);
          return labels.map((label, i) => {
            const previous = labels[i - 1]?.getBoundingClientRect().right || 0;
            return [label.textContent, label.getBoundingClientRect().left - previous];
          });
        }),
      );
      assert.equal(groups.length, id === "384" ? 2 : 1);
      const description = await figure.getAttribute("aria-label");
      for (const marks of groups) {
        assert.equal(marks.length, 5);
        assert.ok(description.includes(marks.map(([v]) => v).join(", ")));
        for (const [v, gap] of marks) assert.ok(gap >= 3, [id, stage, v, gap].join(" "));
      }
    }
  }
});
test("provide three distinct problems for every graph skill including those without standards", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const results = await page.evaluate(() => {
    const missing = [],
      seen = new Map();
    for (const row of db.skills) {
      const id = row["Review row"];
      const route = sharedLink(id) ? "shared" : entryWorksheet(id);
      if (!route) {
        missing.push(id);
        continue;
      }
      go(route, id);
      const picker = document.querySelector("#component");
      if (document.querySelector("#target").value !== id) throw Error("Wrong skill " + id);
      for (const stage of ["entry", "return", "confirm"]) {
        picker.value = stage;
        picker.dispatchEvent(new Event("change"));
        const prompt = document.querySelector("#sheet article > p").textContent.trim();
        const key = document.querySelector("#sheet article .key");
        if (!prompt || !key.hidden || !key.querySelector("p").textContent.trim())
          throw Error("Incomplete question " + id + " " + stage);
        const decision = key.querySelector("[data-skip]");
        if (stage === "confirm") {
          if (decision?.dataset.skip !== id ||
              !/another day.*conflict.*skip.*no automatic credit/i.test(decision.textContent))
            throw Error("Missing teacher decision " + id);
        } else if (decision) throw Error("Early decision " + id);
        if (seen.has(prompt))
          throw Error("Repeated question for " + seen.get(prompt) + " and " + id);
        seen.set(prompt, id);
      }
    }
    return { missing, questions: seen.size, total: db.skills.length };
  });
  assert.deepEqual(results.missing, []);
  assert.equal(results.total, 1012);
  assert.equal(results.questions, results.total * 3);
});
test("check the suspected operation and return to a fresh problem without transferring credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#entry-98");
  assert.equal(await page.locator('#next [data-from="4"] a[href="#entry-4"]').count(), 1);
  const result = await page.evaluate(() => {
    const node = document.createElement("div");
    let count = 0,
      excluded = 0;
    for (const id of [...Object.keys(independentQuestions), ...sharedIds]) {
      const target = Number(id);
      node.innerHTML = conditionalAdvice(target, true);
      const expected = methodChecks.filter(([, to]) => to === target);
      const keep = expected.filter(([, , kind]) => kind !== "remove");
      excluded += expected.length - keep.length;
      if (node.querySelectorAll("[data-from]").length !== keep.length) throw Error("Count " + id);
      for (const [from, , kind, note] of keep) {
        const item = node.querySelector('[data-from="' + from + '"]');
        const link = item?.querySelector("a");
        const prefix = sharedIds.includes(String(from))
          ? "shared"
          : entryWorksheet(from)
            ? "entry"
            : "skills";
        if (
          item?.dataset.kind !== kind ||
          !item.textContent.includes(note) ||
          !item.textContent.includes(db.skills[from - 1]["Diagnostic check"]) ||
          link?.hash !== "#" + prefix + "-" + from ||
          link.target !== "_blank" ||
          item.querySelector("button")
        )
          throw Error("Wrong check " + from + " to " + id);
        count++;
      }
    }
    return { count, excluded };
  });
  assert.ok(result.count > 250 && result.excluded > 0);
  for (const [target, from] of [
    [619, 26],
    [191, 179],
  ]) {
    await page.goto(url + "#entry-" + target);
    await page.reload();
    const task = await page.locator("#sheet article > p").innerText();
    await page.click("#showKey");
    await page.locator("#next details summary").click();
    const check = page.locator('#next [data-from="' + from + '"]');
    assert.equal(await check.getAttribute("data-kind"), "method");
    const [earlier] = await Promise.all([page.waitForEvent("popup"), check.locator("a").click()]);
    await earlier.waitForLoadState();
    assert.equal(await earlier.inputValue("#target"), String(from));
    assert.equal(await earlier.inputValue("#component"), "entry");
    assert.equal(await earlier.locator(".key:visible").count(), 0);
    await earlier.close();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator("#next [data-retry]").click();
    assert.equal(await page.inputValue("#target"), String(target));
    assert.equal(await page.inputValue("#component"), "return");
    assert.notEqual(await page.locator("#sheet article > p").innerText(), task);
    assert.equal(await page.locator(".key:visible, [data-retry]").count(), 0);
    assert.equal(await page.locator("#sheet .advice").count(), 0);
    await page.selectOption("#component", "confirm");
    assert.equal(await page.locator("[data-retry]").count(), 0);
    await page.emulateMedia({ media: "print" });
    assert.equal(await page.locator("#next:visible,.key:visible").count(), 0);
    await page.emulateMedia({ media: "screen" });
  }
});
test("give every suggested step a separate worksheet in the report", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const result = await page.evaluate(() => {
    const found = [],
      missing = [];
    for (const id of [...Object.keys(independentQuestions), ...sharedIds]) {
      const node = document.createElement("div");
      node.innerHTML = conditionalAdvice(Number(id), true);
      for (const a of node.querySelectorAll("a")) {
        found.push(a.hash);
        if (!/^#(entry|shared)-/.test(a.hash))
          missing.push(a.hash);
      }
    }
    return { count: found.length, missing };
  });
  assert.deepEqual(result.missing, []);
  assert.ok(result.count >= 1279);
});

test("distinguish reversing a condition from copying a probability and keep IM1 help separate", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 810 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html#entry-632", import.meta.url);
  await page.goto(url.href);
  const prompt = await page.innerText("#sheet article > p");
  assert.match(prompt, /P\(fragile \| large\)/);
  assert.match(await page.innerText("#targetName"), /P\(A\) > 0/);
  const [large, fragile, both] = prompt.match(/0\.\d+/g).map(Number);
  const correct = (both / large).toFixed(2),
    reverse = (both / fragile).toFixed(2);
  assert.equal(new Set([large, fragile, both, Number(correct), Number(reverse)]).size, 5);
  await page.click("#showKey");
  const key = await page.innerText("#sheet .key");
  assert.ok(key.includes("= " + correct));
  assert.ok(key.includes("= " + reverse));
  await page.locator("#next details summary").click();
  const [earlier] = await Promise.all([
    page.waitForEvent("popup"),
    page.locator('#next [data-from="410"] a').click(),
  ]);
  await earlier.waitForLoadState();
  assert.equal(await earlier.inputValue("#target"), "410");
  assert.match(await earlier.innerText("#sheet h2"), /IM1\.9\.7/);
  assert.equal(await earlier.locator(".key:visible").count(), 0);
  await earlier.close();
  await page.click("#next [data-retry]");
  assert.equal(await page.inputValue("#target"), "632");
  assert.equal(await page.inputValue("#component"), "return");
  assert.equal(await page.locator(".key:visible").count(), 0);
  assert.notEqual(await page.innerText("#sheet article > p"), prompt);
});

test("report cross-course prerequisites by first lesson", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const counts = await page.evaluate(() => {
    const course = (n) => db.skills[n - 1]["First lesson"].split(".")[0];
    const links = prerequisiteLinks.filter(([a, b]) => course(a) !== course(b));
    return [links.length, links.filter((x) => x[3] === "draft").length];
  });
  const additions = await page.evaluate(() => prerequisiteLinks.filter(([,target]) =>
    target === 767 || target === 831).map(row => row.slice(0,4)));
  assert.deepEqual(additions, [
    [954, 767, 1, "draft"], [311, 831, 1, "draft"], [356, 831, 1, "draft"],
  ]);
  assert.deepEqual(counts, [44, 40]);
  const changes = page.locator("details").filter({ hasText: "Changes after this audit" });
  await changes.locator("summary").click();
  assert.match(
    await changes.innerText(),
    new RegExp(counts[0] + " prerequisites across courses, " + counts[1] + " still need review"),
  );
});

test("give the axes and scale in graph descriptions and distinguish both bisector theorems", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#entry-28");
  for (const [stage, h, v, x, y] of [
    ["entry", "Time (minutes)", "Distance (m)", 2, 100],
    ["return", "Time (seconds)", "Water added (L)", 5, 2],
    ["confirm", "Time (minutes)", "Labels printed", 1, 25],
  ]) {
    await page.selectOption("#component", stage);
    const figure = page.locator("#sheet svg");
    const description = await figure.getAttribute("aria-label");
    for (const word of [h, v, "0, " + x + ", " + 2 * x, "0, " + y + ", " + 2 * y])
      assert.ok(description.includes(word), word);
  }
  for (const id of [82, 85]) {
    await page.selectOption("#target", String(id));
    for (const stage of ["entry", "return", "confirm"]) {
      await page.selectOption("#component", stage);
      const figure = page.locator("#sheet svg");
      const description = await figure.getAttribute("aria-label");
      for (const [word, fill] of [
        ["open", "white"],
        ["filled", "#145e58"],
      ]) {
        const expected = description.split(word).length - 1;
        assert.ok(expected > 0);
        assert.equal(await figure.locator('circle[fill="' + fill + '"]').count(), expected);
      }
    }
  }
  await page.goto(url + "#entry-523");
  await page.reload();
  for (const stage of ["entry", "return", "confirm"]) {
    await page.selectOption("#component", stage);
    await page.click("#showKey");
    const key = await page.innerText("#sheet .key");
    assert.match(key, /perpendicular bisector/i);
    assert.match(key, /perpendicular distances/i);
  }
});

test("open independent work from each marked step without losing the target", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  const checked = await page.evaluate(() => {
    const totals = {};
    for (const mode of ["checks", "prerequisites"]) {
      go(mode);
      const target = document.querySelector("#target");
      let count = 0;
      for (const option of target.options) {
        target.value = option.value;
        target.dispatchEvent(new Event("change"));
        for (const item of document.querySelectorAll("#sheet [data-check]")) {
          const id = item.dataset.check;
          const key = item.querySelector(".key");
          const next = key.querySelector("a");
          const shared = sharedIds.includes(id);
          const where = shared ? "shared" : "entry";
          const task = (shared && sharedTasks[id]?.[0]) || entryTasks[id] || independentQuestions[id][0];
          if (!key.hidden || next?.hash !== "#" + where + "-" + id || next.target !== "_blank" ||
              next.rel !== "noopener noreferrer" || item.querySelector("p").textContent === task[0].split(" @")[0])
            throw Error("Check the earlier task " + id + " for " + target.value);
          count++;
        }
      }
      totals[mode] = count;
    }
    return totals;
  });
  assert.equal(checked.prerequisites, 436);
  assert.ok(checked.checks >= 32);
  await page.goto(url + "#prerequisites-904");
  await page.reload();
  await page.selectOption("#component", "800");
  const target = await page.innerText("#return > p");
  await page.click("#showKey");
  const link = page.locator('[data-check="800"] .key a');
  const [earlier] = await Promise.all([page.waitForEvent("popup"), link.press("Enter")]);
  await earlier.waitForLoadState();
  assert.equal(await earlier.inputValue("#target"), "800");
  assert.equal(await earlier.inputValue("#component"), "entry");
  assert.equal(await earlier.locator(".key:visible").count(), 0);
  await earlier.close();
  assert.equal(await page.inputValue("#target"), "904");
  await page.selectOption("#component", "return");
  assert.equal(await page.innerText("#return > p"), target);
  assert.equal(await page.locator(".key:visible,[data-check]").count(), 0);
  await page.selectOption("#component", "confirm");
  assert.notEqual(await page.innerText("#return > p"), target);
  await page.click("#showKey");
  assert.ok(await page.locator('[data-skip="904"]').isVisible());
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator(".key:visible,[data-skip]:visible").count(), 0);
});

test("match abbreviated MAP school years against the test date and retained work", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    await page.selectOption("#pick", "IM1 · " + (kind === "overall" ? "Overall" : "Functions"));
    await page.fill("#scope", "F-IF.B.6");
    await page.fill("#work", "A,2025-04-30,F-IF.B.6,M\nB,2025-04-30,F-IF.B.6,D");
    const row = (key, date, term) =>
      [key, date, "IM1", "1.1", term, kind === "overall" ? "RIT Score" : "Functions",
        kind === "range" ? "200-210" : "205"].join(",");
    const calculate = async (...rows) => {
      await page.fill("#scores", rows.join("\n"));
      await page.click("#calc");
      return page.innerText("output");
    };
    for (const term of ["Spring 2025–26", "spring  2025/2026", "Spring 2025 — 2026", "Spring 2025-27", "Spring 2025-2", "Spring 25–26",
      "Spring2025–26", "Spring_2025-26", "2025-26 Spring", "2026 Spring", "-", "N/A",
      "205", "2025-05-01", "Growth: High School Integrated Math 2 CCSS Intl 2010 1.1"]) {
      assert.match(await calculate(row("A", "2025-05-01", term)), /test row 1/, term);
      assert.equal(await page.innerText("#matches"), "");
    }
    assert.match(await calculate(row("A", "2026-05-01", "Spring 2025–26"), row("B", "2026-05-02", "spring  2025/2026")), /2 (pairs|ranges)/);
    assert.match(await calculate(row("A", "2026-05-02", "Spring 2025-2026")), /1 (pair|range)/);
    assert.match(await calculate(row("A", "2026-10-03", "Fall 2025–26")), /test row 1/);
    assert.match(await calculate(row("A", "2026-10-03", "Fall 2026–27")), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
  }
});

test("match equivalent MAP term labels without changing the testing period", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    const area = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#pick", "IM1 · " + area);
    const start = async () => {
      await page.click("#clear");
      await page.fill("#scope", "F-IF.B.6");
      await page.fill("#work", ["A", "B", "C"].map(key =>
        [key, "2026-01-01", "F-IF.B.6", key === "B" ? "D" : "M"].join(",")).join("\n"));
    };
    const calculate = async (date, terms) => {
      await page.fill("#scores", terms.map((term, i) =>
        ["ABC"[i], date, "IM1", "1.1", term, area,
          kind === "range" ? "200-210" : i === 1 ? 180 : 210].join(",")).join("\n"));
      await page.click("#calc");
      return page.innerText("output");
    };
    for (const [date, season, year] of [
      ["2026-10-02", "Fall", "2026-2027"],
      ["2026-05-02", "Spring", "2025-2026"],
      ["2026-01-09", "Winter", "2025-2026"],
      ["2026-12-09", "Winter", "2026-2027"],
    ]) {
      await start();
      const calendar = season + " 2026";
      const school = season + " " + year;
      const mixed = await calculate(date, [season, calendar, school]);
      assert.ok(mixed.includes(calendar + " · v1.1"), mixed);
      assert.match(mixed, kind === "range" ? /3 ranges/ : /3 pairs · Pearson r = 1\.000/);
      assert.match(await calculate(date, [school, season, calendar]), /3 (pairs|ranges)/);
      assert.ok((await calculate(date, [school])).includes(school + " · v1.1"));
      assert.ok((await calculate(date, [season])).includes(season + " · v1.1"));
      assert.match(await calculate(date, ["Summer"]), /term or year/i);
    }
    await start();
    const date = "2026-07-02";
    assert.match(await calculate(date, ["Summer 2025-26", "Summer 2026-27"]), /test row 2/);
    assert.match(await calculate(date, ["Summer 2025-26", "Summer"]), /test row 2/);
    assert.match(await calculate(date, ["Summer 2025-26"]), /1 (pair|range)/);
    assert.match(await calculate(date, ["Summer 2026-27"]), /term or year/i);
  }
});

test("flag an unusual MAP spring or fall date without setting a school testing window", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const kind of ["area", "range", "overall"]) {
    for (const [term, valid, verify] of [["Spring", "05", "12"], ["Fall", "10", "01"]]) {
      await page.selectOption("#score-kind", kind);
      const area = kind === "overall" ? "Overall" : "Functions";
      await page.selectOption("#pick", "IM1 · " + area);
      await page.fill("#scope", "F-IF.B.6");
      const school = term + (term === "Spring" ? " 2025–26" : " 2026–27");
      const row = (i,month,label) => ["K_" + i,"2026-" + month + "-15","IM1","1.1",label,area,
        kind==="range" ? "190-202" : 180+10*i].join(",");
      await page.fill("#work",[1,2,3].map(i=>["K_"+i,"2025-12-28","F-IF.B.6",i===1?"D":"M"].join(",")).join("\n"));
      const run = async month => {
        await page.fill("#scores",[row(1,valid,term),row(2,month,school),row(3,month,term+" 2026")].join("\n"));
        await page.click("#calc");
        return page.innerText("output");
      };
      const warning = await run(verify);
      assert.match(warning,/Verify the school term for 2 test rows/);
      assert.match(warning,/The term check does not exclude a test/);
      assert.doesNotMatch(warning,/K_/);
      const rows = await page.locator("#matches summary").allTextContents();
      assert.doesNotMatch(rows[0],/Verify the term/);
      for (const text of rows.slice(1)) assert.match(text,/Verify the term/);
      const corrected = await run(valid);
      assert.doesNotMatch(corrected,/Verify the school term/);
      assert.equal(warning.split(" · ").at(-1),corrected.split(" · ").at(-1));
      assert.match(corrected,kind==="range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 0.866/);
      assert.doesNotMatch(await page.innerText("#matches"),/Verify the term/);
    }
  }
});

test("check January and December against the stated MAP winter school year", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    const overall = kind === "overall";
    await page.selectOption("#pick", overall ? "IM1 · Overall" : "IM1 · Functions");
    const calculate = async (...dates) => {
      await page.click("#clear");
      await page.fill("#scope", "F-IF.B.6");
      await page.fill("#work", "A,2025-01-01,F-IF.B.6,D\nB,2025-01-01,F-IF.B.6,M");
      await page.fill("#scores", dates.map((date, i) => [
        i ? "B" : "A", date, "IM1", "1.1", i ? "Winter 2025/2026" : "Winter 2025–26",
        overall ? "RIT Score" : "Functions", kind === "range" ? "200-210" : "205",
      ].join(",")).join("\n"));
      await page.click("#calc");
      return page.innerText("output");
    };
    for (const date of ["2025-01-09", "2026-12-11"]) {
      assert.match(await calculate(date), /test row 1.*winter school year.*December.*January/i);
      assert.equal(await page.innerText("#matches"), "");
      assert.equal(await page.innerText("#cohort"), "");
    }
    for (const date of ["2025-12-11", "2026-01-09"])
      assert.match(await calculate(date), /1 (pair|range)/);
    assert.match(await calculate("2025-12-11", "2026-01-09"), /one calendar year/i);
  }
});

test("separate January and December MAP winter comparisons and retained decisions", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  const work = "A,2026-01-01,F-IF.B.6,D\nB,2026-01-01,F-IF.B.6,D\nC,2026-12-01,F-IF.B.6,M";
  const start = async () => {
    await page.click("#clear");
    await page.fill("#scope", "F-IF.B.6");
    await page.fill("#work", work);
  };
  const calculate = async (...rows) => {
    await page.fill("#scores", rows.join("\n"));
    await page.click("#calc");
    return page.innerText("output");
  };
  for (const term of ["Winter", "Winter 2026"]) {
    const row = (key, month) =>
      [key, "2026-" + month + "-09", "IM1", "1.1", term, "Functions", key === "C" ? 230 : 200].join(",");
    await start();
    assert.match(await calculate(row("A", "01"), row("B", "01"), row("C", "12")), /test row 3.*winter/i);
    assert.match(await calculate(row("A", "02"), row("C", "12")), /test row 2.*winter/i);
    assert.match(await calculate(row("A", "01"), row("B", "02"), row("C", "12")), /test row 3.*winter/i);
    assert.match(await calculate(row("C", "12"), row("A", "01")), /test row 2.*winter/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.innerText("#cohort"), "");
    assert.match(await calculate(row("A", "01")), /1 pair/);
    assert.match(await calculate(row("A", "02")), /1 pair/);
    assert.match(await calculate(row("A", "12")), /term or year/i);
    assert.equal(await page.innerText("#matches"), "");
    assert.equal(await page.inputValue("#work"), work);
    await start();
    assert.match(await calculate(row("A", "12")), /1 pair/);
    assert.match(await calculate(row("A", "01")), /term or year/i);
  }
});

test("open the exact course check from MAP evidence without carrying the student record", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4000);
  await page.click("#match");
  await page.selectOption("#score-kind", "overall");
  for (const c of ["IM1", "IM2", "IM3"]) {
    await page.selectOption("#pick", c + " · Overall");
    const codes = (await page.inputValue("#scope")).split(/\s+/);
    await page.fill("#scores", ["matched_X", "gap_Y"].map((key) =>
      [key,"2026-05-01",c,"1.1","Spring","Overall",205].join(",")).join("\n"));
    await page.fill("#work", codes.map((code, i) =>
      ["matched_X","2026-04-30",code,i % 2 ? "D" : "M"].join(",")).join("\n"));
    await page.click("#calc");
    const summary = await page.innerText("output");
    assert.match(summary, /1 excluded test .*1 pair/);
    const rows = page.locator("#matches details");
    for (const row of [rows.first(), rows.last()]) {
      assert.deepEqual(await row.locator("dd a").evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
        codes.map((code) => "#standard-" + c + "-" + code));
    }
    const row = c === "IM2" ? rows.last() : rows.first();
    await row.locator("summary").press("Enter");
    const code = c === "IM3" ? "S-IC.A.1" : "F-IF.B.4";
    const link = row.getByRole("link", { name: "Check " + c + " " + code + " in a new tab" });
    const [copy] = await Promise.all([page.context().waitForEvent("page"),link.press("Enter")]);
    await copy.waitForLoadState();
    const panel = copy.locator('[data-entry-standard="' + code + '"]');
    assert.equal(await panel.count(), 1);
    assert.ok(await panel.locator("[data-core-check]").isVisible());
    assert.match(await panel.locator("summary").innerText(),new RegExp(c + " · " + code));
    assert.doesNotMatch(await copy.innerText("body"), /matched_X|gap_Y|2026-04-30|205 RIT/);
    assert.equal(await copy.evaluate(() => window.opener === null), true);
    if (c === "IM3") {
      const missing = new URL(copy.url());
      missing.hash = "#standard-IM3-S-IC.B.5";
      await copy.goto("about:blank");
      await copy.goto(missing.href);
      assert.equal(await copy.locator("[data-entry-skill]").count(), 0);
      const check = copy.locator("[data-check-method]");
      const [sheet] = await Promise.all([copy.context().waitForEvent("page"),check.press("Enter")]);
      assert.equal(await sheet.inputValue("#target"), "830");
      assert.equal(await sheet.inputValue("#component"), "entry");
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      await sheet.close();
    }
    if (c === "IM2") {
      const part = panel.locator('[data-entry-skill="39"]');
      assert.match(await part.innerText(), /Component of the standard.*IM2\.8\.2/s);
      const [sheet] = await Promise.all([copy.context().waitForEvent("page"),part.locator('a[href="#shared-39"]').click()]);
      assert.equal(await sheet.inputValue("#target"), "39");
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      await sheet.close();
    }
    await copy.close();
    assert.equal(await page.innerText("output"), summary);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.fill("#scope", code);
    assert.equal(await page.locator("#matches a").count(), 0);
  }
});

test("show the mathematical practice separately on imported lesson records in all four courses", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const db = JSON.parse(await page.textContent("#data"));
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const credit = JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
    import.meta.url,
  ), "utf8"));
  const at = "2026-12-03T00:00:00.000Z";
  for (const course of ["IM1", "IM2", "IM3", "APPC"]) {
    const id = "#" + course.toLowerCase();
    const panel = page.locator(id + "-review");
    await panel.locator("summary").first().click();
    await page.fill(id + "-earlier", "2026-12-01");
    await page.fill(id + "-current", "2026-12-15");
    const expected = [];
    const rows = [];
    for (const [lesson, [code]] of Object.entries(db.practiceTasks)) {
      if (!lesson.startsWith(course + ".")) continue;
      const [,unit,number] = lesson.split(".");
      const topic = unit + "." + number;
      const slug = "module-" + unit + "-lesson-" + number;
      if (course === "IM3") {
        const tasks = Object.keys(credit.assigned).filter((task) => task.startsWith(topic + "-"));
        if (!tasks.length) continue;
        for (const task of tasks) {
          const link = credit.standards[credit.assigned[task]][0];
          rows.push([at,topic,task.split("-")[1],1,bank[task][0],bank[task][0],
            link.code,link.scope,link.plus ? 1 : 0]);
        }
      } else if (course === "APPC") {
        const version = ["1.2","2.1","3.14"].includes(topic) ? 4 : 3;
        rows.push([course,topic,version,"Independent Practice",at,at,1,2]);
      } else if (course === "IM1") rows.push([course,at,slug,1,"correct","none","none"]);
      else rows.push([course,at,slug,1,1]);
      expected.push(["#mp-" + lesson,code]);
    }
    assert.equal(expected.length, {IM1:13, IM2:8, IM3:6, APPC:8}[course]);
    const run = async () => {
      await page.fill(id + "-evidence", rows.map((row) => row.join("\t")).join("\n"));
      await panel.locator("form button[type=submit]").click();
    };
    await run();
    const result = page.locator(id + (course === "IM3" ? "-review-list" : "-list"));
    const links = result.locator('a[href^="#mp-"]');
    const actual = await links.evaluateAll((items) => items.map((a) => [a.hash,a.innerText.split(" ")[0]]));
    assert.deepEqual(actual.sort(), expected.sort(), course + " " + await page.innerText(id + "-message"));
    assert.equal(await result.locator('option[value="M"]').count(), 0);
    assert.equal(await page.innerText("#standard-summary"), "");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.fill(id + "-current", "2026-12-02");
    await run();
    assert.equal(await links.count(), 0);
  }
});

test("open only the matching cross-course operation and keep the target independent", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url);
  const cross = await page.evaluate(() => {
    const course = (n) => db.skills[n - 1]["First lesson"].split(".")[0];
    return prerequisiteLinks.filter(([from, to]) => course(from) !== course(to));
  });
  assert.equal(cross.length, 44);
  for (const [from, to, weight, status] of [
    ...cross,
    [8, 688], [32, 641], [8, 693], [19, 526], [399, 635], [944, 896], [436, 965],
  ]) {
    await page.goto(url + "#prerequisites-" + to + "-" + from);
    await page.reload();
    assert.equal(await page.inputValue("#target", { timeout: 3500 }), String(to));
    assert.equal(await page.inputValue("#component"), String(from));
    const text = await page.innerText("#relation");
    if (weight) {
      const label = status === "draft" ? "Draft" : "Reviewed";
      assert.ok(text.includes(label + " · Weight " + weight), text);
    } else {
      assert.match(text, /Draft · Optional support/);
      assert.doesNotMatch(text, /Weight/);
    }
    assert.equal(await page.locator("[data-check]").count(), 1);
    assert.equal(await page.locator(".key:visible").count(), 0);
    const prompt = await page.innerText("[data-check] > p");
    const back = await page.innerText("#return > p");
    assert.notEqual(prompt, back);
    await page.selectOption("#component", "return");
    assert.equal(await page.innerText("#return > p"), back);
    assert.equal(await page.locator("[data-check]").count(), 0);
    await page.selectOption("#component", "confirm");
    assert.notEqual(await page.innerText("#return > p"), back);
    assert.equal(await page.locator(".key:visible").count(), 0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await page.goto(url + "#prerequisites-530-445");
  await page.reload();
  assert.equal(await page.locator("#target").count(), 0);
});

test("include a dated retry only for the same earlier checkpoint operation", async (t) => {
  const page = await comparisonPage(t);
  const courses = await page.evaluate(() => [im1ToIm3, im2Comparisons, im1ToAp, im2ToAp]);
  const load = (file) => JSON.parse(readFileSync(new URL("../../../apps/integrated-math-" + file + ".json", import.meta.url), "utf8"));
  const im1 = load("1/curriculum/lesson-practice");
  const im2 = load("2/curriculum/checkpoint-review");
  for (const [i, links] of courses.entries()) {
    for (const [lesson, kind, , targets] of links) {
      if (kind !== "checkpoint") continue;
      const slug = "module-" + lesson.replace(".", "-lesson-");
      const retry = links.find(([l, k]) => lesson === l && k === "retry");
      if ((i === 0 && lesson === "2.4") || (i === 1 && ["9.4", "12.4"].includes(lesson))) {
        assert.equal(retry, undefined, "Extra distribution, graph construction or a repeated quadratic");
        continue;
      }
      assert.ok(retry, "Missing retry from " + slug + " in comparison " + i);
      assert.equal(retry[2], (i % 2 ? im2[slug] : im1[slug].review).retry.prompt);
      if (i === 1 && lesson === "10.7") {
        assert.deepEqual(retry[3], ["6.1-3.independent-17-solution"], "Only the solution was scored");
      } else {
        assert.deepEqual(retry[3], targets, slug);
      }
    }
  }
});

test("check each direct IM1 and IM2 comparison against the AP practice fields and the course questions", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const load = (file) => JSON.parse(readFileSync(new URL("../../../apps/integrated-math-" + file + ".json", import.meta.url), "utf8"));
  const questions = [load("1/curriculum/lesson-practice"), load("2/curriculum/questions")];
  const steps = load("2/curriculum/checkpoint-review");
  const db = JSON.parse(await page.textContent("#data"));
  const [links, inputs] = await page.evaluate(() => [[im1ToAp, im2ToAp], apInputs]);
  for (const title of ["Add the two cross terms", "Multiply the constants of two linear factors"])
    assert.equal(db.apOperations[title].earlierLesson, "Integrated Math 2, Lesson 11.3", title);
  const pairs = new Set();
  for (const [i, items] of links.entries()) {
    for (const [lesson, kind, prompt, ids] of items) {
      const slug = "module-" + lesson.replace(".", "-lesson-");
      const item = questions[i][slug];
      const check = i ? item : item.checkpoint;
      const help = i ? steps[slug] : item.review;
      assert.ok(["checkpoint", "specific", "general", "outer", "retry"].includes(kind));
      assert.equal(prompt, (kind === "checkpoint" ? check : kind === "general" ? help.step : help[kind]).prompt, lesson);
      for (const id of ids) {
        const [row, field] = id.split(".");
        assert.ok(db.apPractice[row].parts[field], id);
        const pair = [i+1,lesson,kind,id].join("/");
        assert.ok(!pairs.has(pair),pair);
        pairs.add(pair);
      }
    }
  }
  // The signed point map is given. The rule is a separate way to reach the coordinates.
  assert.deepEqual(inputs["886.c"], ["b"]);
  assert.equal(inputs["886.x"], undefined);
  assert.equal(inputs["886.y"], undefined);
  for (const [id, fields] of Object.entries(inputs)) {
    const [row, part] = id.split(".");
    const task = db.apPractice[row];
    const parts = task.listParts?.[part] ? task.listParts : task.parts;
    for (const field of [part,...fields]) assert.ok(parts[field], id + " " + field);
  }
  assert.ok(!pairs.has("2/10.1/checkpoint/803.power"), "The exponent is given in the logarithm");
  // A prediction at another time, a second point or a different branch is not a missing input.
  const cases = [
    ["870.degree","multiplicity",true], ["870.degree","imaginary",false],
    ["870.degree","linear",false], ["870.degree","constant",false],
    ["872.lowerCount","lower",true], ["872.lowerCount","upper",false],
    ["872.upperCount","upper",true], ["872.upperCount","lower",false],
    ["872.crossings","lowerCount",true], ["872.crossings","upperCount",true],
    ["872.crossings","lower",false], ["872.crossings","upper",false],
    ["852.principal","isolate",true],
    ["852.first","isolate",true],
    ["852.last","isolate",true],
    ["854.trend","first",true], ["854.trend","second",true],
    ["854.curve","first",false], ["854.curve","second",false],
    ["855.positive","lower",true], ["855.positive","upper",true],
    ["855.negative","lower",true], ["855.negative","upper",true],
    ["869.parity","leading",true], ["869.parity","lower",true],
    ["869.symmetry","leading",true], ["869.symmetry","lower",true],
    ["871.leftCount","left",true],
    ["871.rightCount","right",true],
    ["871.leftBehavior","leftCount",true],
    ["871.rightBehavior","rightCount",true],
    ["880.solution","signs",true],
    ["886.c","b",true], ["886.c","a",false],
    ["886.x","b",true], ["886.x","c",true], ["886.x","a",false],
    ["886.y","a",true], ["886.y","b",false], ["886.y","c",false],
    ["896.half","base",true],
    ["896.double","base",true],
    ["897.initial","offset",true], ["897.initial","factor",true],
    ["897.output","offset",true], ["897.output","factor",true], ["897.output","initial",true],
    ["897.time","offset",true], ["897.time","factor",true], ["897.time","initial",true],
    ["897.factor","offset",false], ["897.output","time",false], ["897.time","output",false],
    ["898.pattern","linear",true], ["898.pattern","exponential",false],
    ["898.fit","linear",true], ["898.fit","exponential",true],
    ["898.limit","linear",false], ["898.limit","exponential",false],
    ["963.first","square",true], ["963.first","base",false],
    ["963.middle","base",true], ["963.middle","square",false],
    ["899.forward","reverse",false], ["899.reverse","forward",false],
    ["900.check","shift",true], ["900.check","scale",true], ["900.check","outside",true],
    ["900.check","excluded",false], ["900.excluded","shift",false],
    ["901.value","branch",true], ["901.value","domain",false], ["901.verify","branch",false],
    ["905.solution","boundary",true], ["905.solution","product",true],
    ["934.cosine","opposite",true], ["934.cosine","squared",true],
    ["934.angle","cosine",true],
    ["965.x","length",true],
    ["965.y","length",true],
    ["966.angle","dot",true],
    ["852.boundary","isolate",false],
    ["852.first","principal",false],
    ["855.lower","positive",false],
    ["869.lower","parity",false],
    ["871.leftCount","leftBehavior",false],
    ["880.signs","first",false],
    ["896.double","coefficient",false],
    ["905.solution","exact",false],
    ["934.squared","cosine",false],
    ["965.unit","length",false],
    ["966.angle","x",false],
    ["966.length","dot",false],
    ["890.residual","prediction",false], ["890.residual","intercept",true],
    ["890.prediction","slope",true], ["890.prediction","intercept",true],
    ["890.reliability","prediction",true], ["890.reliability","residual",false],
    ["891.initialA","difference",true], ["891.initialG","ratio",true],
    ["891.initialA","ratio",false], ["891.initialG","difference",false],
    ["892.kind","sameDiff",true], ["892.kind","sameRatio",true],
    ["892.kind","firstDiff",false], ["892.kind","firstRatio",false],
    ["894.intercept","slope",true], ["894.multiplier","base",true],
    ["894.intercept","base",false], ["894.multiplier","slope",false],
    ["894.linearHalf","slope",false], ["894.expHalf","base",false],
    ["907.output","rate",true], ["907.output","initial",true],
    ["907.input","rate",true], ["907.input","initial",true],
    ["907.output","fitB",false], ["907.input","fitA",false],
    ["920.principal","interval",true], ["920.composite","interval",false],
    ["920.principal","leg",false], ["920.valid","interval",false],
    ["920.composite","principal",false], ["920.composite","leg",true],
    ["921.range","branch",true], ["921.point","branch",true],
    ["921.domain","branch",false], ["921.rule","branch",false], ["921.boundary","branch",false],
    ["923.sum","missing",true], ["923.sum","square",false], ["923.domain","missing",false],
    ["924.factor","rewrite",true], ["924.extreme","rewrite",true], ["924.allowed","extreme",false],
    ["924.count","rewrite",true], ["924.count","factor",true], ["924.count","allowed",true],
    ["924.count","extreme",false], ["924.factor","extreme",false],
    ["912.radius","x",false], ["936.distance","start",true], ["936.distance","end",false],
    ["936.distance","change",false], ["926.estimate","rate",false], ["42.zero","turn",false],
    ["884.coefficient","pascal",true], ["884.identity","pascal",false],
    ["818.height","hole",true], ["818.height","pole",false],
    ["885.remainder","pole",false], ["885.remainder","zero",false],
    ["42.symmetry","end",true], ["868.coefficient","degree",true],
    ["913.leg","reference",true], ["893.unitRate","change",true], ["893.factor","linear",true],
    ["928.height","time",true], ["928.height","landing",false],
    ["928.position","time",false], ["928.position","landing",true],
    ["928.collision","time",true], ["928.collision","height",true],
    ["928.collision","landing",false], ["928.collision","position",false],
    ["928.peak","time",false], ["928.peak","height",false],
    ["928.time","axis",true], ["863.stop","slope",true], ["910.slope","turn",true],
    ["903.check","rule",true], ["903.check","output",false], ["903.check","input",false],
    ["909.initial","intercept",true], ["909.initial","slope",false],
    ["909.base","slope",true], ["909.base","intercept",false],
    ["909.slope","first",true], ["909.intercept","first",true], ["964.factor","square",true],
  ];
  const actual = await page.evaluate((cases) => Array.from({length: 12}, (_,i) => {
    const n = i + 1;
    return [...cases, ["868.coefficient","",n % 3 === 2], ["913.leg","",![1,6,7,12].includes(n)], ["932.k","",n % 4 === 3],
      ["890.residual","slope",n !== 3 && n !== 9],
      ["861.left","axis", n % 2 === 0], ["861.right","axis", n % 2 === 1],
      ["931.slope","upper", n % 3 !== 0], ["931.slope","lower", n % 3 === 0]]
      .filter(([id,input,expected]) => {
        const [row,part] = id.split(".");
        return canCompareApPart(row,part,{missed:[input,part],n}) === expected;
      }).map(([id,input]) => [id,input,n]);
  }).flat(),cases);
  assert.deepEqual(actual,[]);
  for (const pair of ["1/5.5/general/898.linear","1/4.2/checkpoint/929.slope","2/12.9/checkpoint/899.forward","2/12.9/outer/899.reverse","2/13.1/general/923.missing"]) {
    assert.ok(pairs.has(pair),pair);
  }
});

test("compare IM1 and IM2 work with AP operations without requiring IM3", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const db = JSON.parse(await page.textContent("#data"));
  const stamp = (day) => "2026-12-" + String(day).padStart(2, "0") + "T12:00:00.000Z";
  const row = (id, missed, n = 1, day = 8) => {
    const total = Object.keys(db.apPractice[id].parts).length;
    return ["APPC", "transfer.v1", stamp(day), id, n, total - missed.length, total, missed.join(",") || "-"].join("\t");
  };
  const review = async (course, lines, end = 15, key = "C_1") => {
    const panel = page.locator("#" + course + "-review");
    if (!await panel.evaluate((el) => el.open)) await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-12-01");
    await page.fill("#" + course + "-current", "2026-12-" + end);
    await page.fill("#" + course + "-evidence", lines.map((line) => (key ? "@" + key + "\t" : "") + line).join("\n"));
    await panel.locator('button[type="submit"]').click();
    return page.innerText("#" + course + "-message");
  };
  const consent = (course) => page.locator("#" + course + "-ap-accounts");
  const one = page.locator("#transfer-list [data-im1-context]");
  const two = page.locator("#transfer-list [data-im2-context]");
  const begin = stamp(2);
  const follow = stamp(3);
  const later = stamp(10);
  const residual = ["IM1",begin,"module-5-lesson-5",1,"general","assisted","none",follow+","+later,"-"].join("\t");
  const composition = ["IM2",begin,"module-12-lesson-9",1,1].join("\t");
  const miss = row(898, ["linear","exponential"]);
  const other = row(899, ["forward"]);
  await page.fill("#review-key","C_1");
  await review("transfer",[miss, other]);
  assert.equal(await consent("im1").count(), 1, "Allow verified IM1 accounts without IM3");
  assert.ok(await consent("im1").isHidden());
  assert.equal(await page.locator("#transfer-list [data-step-check]").count(), 2);
  await review("im1",[residual],14);
  assert.ok(await consent("im1").isHidden());
  assert.match(await page.innerText("#im1-ap-message"), /same two cutoff dates for IM1 and AP/);
  await review("im1",[residual,residual]);
  await review("im2",[composition]);
  assert.ok(await page.locator("#compare-accounts").isHidden());
  assert.equal(await one.count()+await two.count(),0);
  await consent("im1").check();
  assert.equal(await one.count(),1,"Same operation on two parts appears once");
  assert.equal(await two.count(),0);
  assert.match(await one.innerText(),/IM1 5.5.*Follow-up.*32 kg.*Incorrect, hint given/s);
  assert.doesNotMatch(await one.innerText(),/Correct after a hint|2026-12-10/);
  assert.equal(await one.locator("..").getAttribute("data-operation"),"Subtract the prediction from the observation");
  await consent("im2").check();
  assert.equal(await two.count(),1);
  assert.match(await two.innerText(),/IM2 12.9.*Checkpoint.*f\(g\(3\)\).*Correct/s);
  assert.equal(await two.locator("..").getAttribute("data-operation"),"Feed the inner result to the outer rule");
  const retryRow = ["IM2",begin,"module-12-lesson-9",1,0,"outer","correct","assisted",follow,stamp(7)+","+stamp(9)].join("\t");
  await review("im2",[retryRow]);
  await consent("im2").check();
  assert.match(await two.innerText(), /Retry problem.*f\(g\(−3\)\).*Incorrect, hint given/s);
  assert.doesNotMatch(await two.innerText(), /Correct after a hint|2026-12-09/);
  await review("im2",[retryRow.replace(stamp(7)+","+stamp(9),stamp(6)+","+stamp(7))]);
  await consent("im2").check();
  assert.match(await two.innerText(), /Retry problem.*Correct after a hint/s);
  const outer = ["IM2",begin,"module-12-lesson-9",1,0,"outer","correct","none",follow,"-"].join("\t");
  await review("im2",[outer]);
  await consent("im2").check();
  assert.match(await two.innerText(), /Follow-up.*Given g\(2\) = 5.*Correct before a hint/s);
  await review("im2",[outer.replace(follow,later)]);
  await consent("im2").check();
  assert.doesNotMatch(await two.innerText(), /Follow-up/);
  await review("im2",[composition]);
  await consent("im2").check();
  assert.equal(await page.locator("#transfer-list a[href='#return-898']").count(),1);
  assert.equal(await page.innerText("#standard-summary"),"");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.locator('#im1-review button[type="reset"]').click();
  assert.equal(await one.count(),0);
  assert.equal(await two.count(),1);
  assert.ok(await consent("im2").isChecked());
  await review("im1",[residual]);
  await review("transfer",[row(898,["pattern"]),row(899,["domain"])]);
  for (const course of ["im1","im2"]) {
    assert.ok(!await consent(course).isChecked());
    await consent(course).check();
  }
  assert.equal(await one.count()+await two.count(),0,"Same lesson, different methods");
  await review("transfer",[miss, row(898,["linear"],2,11), other, row(899,[],2,12)]);
  await consent("im1").check();
  await consent("im2").check();
  assert.match(await one.innerText(),/AP attempt 2.*Correct after a hint/s);
  assert.equal(await two.count(),0,"Corrected AP work needs no earlier comparison");
  for (const lines of [
    [row(898,["linear"],2),row(899,["reverse"],2)],
    [miss,other,row(898,[],3,18),row(899,[],3,18)],
    [row(898,["linear"],1,1),row(899,["forward"],1,1)],
  ]) {
    await review("transfer",lines);
    await consent("im1").check();
    await consent("im2").check();
    assert.equal(await one.count()+await two.count(),0);
  }
  await review("transfer",[miss,other]);
  for (const line of [composition.replace(begin,stamp(8)), composition.replace(begin,later),
    composition.replace("\t1\t1","\t2\t1"), composition.replace("lesson-9","lesson-8")]) {
    await review("im2",[line]);
    await consent("im2").check();
    assert.equal(await two.count(),0);
  }
  await review("im2",[composition,composition.replace(begin,later).replace("\t1\t1","\t3\t1")]);
  await consent("im2").check();
  assert.equal(await two.count(),0,"Attempt 2 could precede the AP error");
  const laterComposition = (day, n) => ["IM2", stamp(day), "module-12-lesson-9", n, 1].join("\t");
  await review("im2", [laterComposition(16, 4), composition, laterComposition(10, 2)]);
  await consent("im2").check();
  assert.equal(await two.count(), 1, "The gap starts after the AP error");
  assert.doesNotMatch(await two.innerText(), /Attempt [24]|2026-12-(10|16)/);
  assert.doesNotMatch(await page.innerText("#im2-list"), /Attempt 4|2026-12-16/);
  await review("im1",[residual]);
  await review("transfer",[row(917,["predict","residual"])]);
  await consent("im1").check();
  assert.equal(await one.count(),0,"A prediction error can change the residual");
  await review("transfer",[row(890,["prediction","residual"])]);
  await consent("im1").check();
  assert.equal(await one.count(),1,"The fitted prediction and residual use different weeks");
  await review("im2", [["IM2",begin,"module-12-lesson-8",1,1].join("\t")]);
  await review("transfer", [row(963, ["square"])]);
  await consent("im2").check();
  assert.match(await two.innerText(), /IM2 12\.8.*\(0, 7\).*earlier.*constant.*1.*leading coefficient/is);
  assert.match(await review("im1",[["IM1",begin,"module-4-lesson-2",1,"correct","none","none"].join("\t")]), /attempt/);
  for (const [branch,count] of [["lower",0],["upper",1]]) {
    await review("transfer",[row(931,[],1,2),row(931,[],2,4),row(931,[branch,"slope"],3)]);
    await consent("im1").check();
    assert.equal(await one.count(),count,"Only the lower branch supplies the secant on attempt 3");
  }
  // Find each signed velocity from the two observations. Speed requires both rates.
  const slope = ["IM1",begin,"module-4-lesson-2",1,"specific","assisted","none",follow+","+later,"-"].join("\t");
  const distance = ["IM1",stamp(4),"module-10-lesson-4",1,"specific","correct","none",stamp(5),"-"].join("\t");
  assert.match(await review("im1",[slope,distance]), /attempt/);
  const both = row(967,["horizontal","vertical","speed"]);
  for (const attempt of [row(967,["horizontal","speed"]),row(967,["vertical","speed"]),both]) {
    await review("transfer",[attempt]);
    await consent("im1").check();
    assert.equal(await one.count(),1,"Compare the rate once, even if both components are wrong");
    assert.equal(await one.locator("..").getAttribute("data-operation"),"Calculate a signed rate from two observations");
    assert.match(await one.innerText(),/IM1 4\.2.*Checkpoint.*Not correct yet.*Follow-up.*decreases by 15.*Incorrect, hint given/s);
    assert.doesNotMatch(await one.innerText(),/10\.4|Correct after a hint/);
  }
  const speed = row(967,["speed"],2,11);
  await review("transfer",[both,speed]);
  await consent("im1").check();
  assert.equal(await one.count(),1);
  assert.match(await one.innerText(),/IM1 10\.4.*straight distance/s);
  assert.doesNotMatch(await one.innerText(),/IM1 4\.2/);
  await review("transfer",[both,speed,row(967,[],3,12)]);
  await consent("im1").check();
  assert.equal(await one.count(),0);
  await review("im1",[slope.replace("specific","general")]);
  await review("transfer",[row(967,["horizontal"])]);
  await consent("im1").check();
  assert.equal(await one.locator("li").count(),1,"A signed change alone does not check a rate");
  assert.match(await one.innerText(),/Checkpoint/);
  await review("transfer",[miss,other]);
  await review("im1",[residual.replace(follow+","+later,stamp(8)+","+later)]);
  await consent("im1").check();
  assert.doesNotMatch(await one.allInnerTexts().then((a) => a.join(" ")), /Incorrect, hint|Correct after a hint/);
  assert.match(await review("im2",[composition],15,"other"),/review key/);
  assert.ok(await consent("im2").isHidden());
  await review("im2",[composition]);
  await consent("im2").check();
  await page.fill("#transfer-evidence","");
  assert.equal(await two.count(),0);
  assert.ok(await consent("im2").isHidden());
  const shiftPaper = "IM2\t" + begin + "\tmodule-8-lesson-7\t1\t1\tpaper.v1\t" + follow + "\tretry";
  await review("im2",[shiftPaper]);
  await review("transfer",[row(886,["c"])]);
  await consent("im2").check();
  assert.match(await page.innerText("#im2-ap-message"), /Check the IM2 paper separately/);
  assert.match(await two.innerText(), /IM2 8.7.*Paper result.*Method needs more work.*does not identify the question/s);
  await review("transfer",[row(886,["b","c","x"])]);
  await consent("im2").check();
  assert.equal(await two.count(),0);
  await review("im2",[shiftPaper.replace("module-8-lesson-7","module-12-lesson-2")]);
  for (const [misses, count] of [[["y"],1],[["a","y"],0]]) {
    await review("transfer",[row(886,misses)]);
    await consent("im2").check();
    assert.equal(await two.count(),count);
  }
  await page.locator("#clear-student").click();
  await review("im2",[composition],15,"");
  await review("transfer",[other],15,"");
  assert.ok(await consent("im2").isHidden());
});

test("compare keyed IM3 work with current AP misses only for the same curriculum check", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const db = JSON.parse(await page.textContent("#data"));
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const credit = JSON.parse(readFileSync(new URL(
    "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
    import.meta.url,
  ), "utf8"));
  const { readdirSync } = await import("node:fs");
  const folder = new URL("../../../apps/pre-calculus/curriculum/skill-checks/", import.meta.url);
  const nodes = new Map(readdirSync(folder).filter((f) => f.endsWith(".json")).flatMap((f) =>
    Object.entries(JSON.parse(readFileSync(new URL(f, folder), "utf8")))));
  const ids = [];
  const shared = [];
  const examples = [];
  for (const [row, task] of Object.entries(db.apPractice)) {
    const skill = db.skills[row - 1];
    if (!skill["IM3 Independent examples"]) continue;
    ids.push(row);
    for (const name of skill["IM3 Independent examples"].split(" | ")) {
      const exercise = name.slice(4);
      const node = credit.assigned[exercise];
      assert.equal(node, skill["Skill ID"]);
      if (nodes.has(node)) {
        assert.equal(nodes.get(node).row, Number(row));
        shared.push(row);
      }
      examples.push(exercise);
    }
  }
  assert.equal(shared.length, 21);
  const expected = [...new Set(shared)].sort();
  assert.deepEqual(expected, ["767", "801", "805", "850", "879", "904", "920"]);
  const im3 = (task, day = "02", attempt = 1, error = "") => {
    const link = credit.standards[credit.assigned[task]][0];
    const max = bank[task][0];
    return ["2026-12-" + day + "T12:00:00.000Z", ...task.split("-"), attempt,
      max - Number(!!error), max, link.code, link.scope, link.plus ? 1 : 0, ...(error ? [error] : [])].join("\t");
  };
  const ap = (row, day = "08", attempt = 1, error = Object.keys(db.apPractice[row].parts)[0]) => {
    const max = Object.keys(db.apPractice[row].parts).length;
    return ["APPC", "transfer.v1", "2026-12-" + day + "T12:00:00.000Z", row, attempt,
      max - Number(!!error), max, error || "-"].join("\t");
  };
  const review = async (course, lines, key = "k_1", end = "15") => {
    const panel = page.locator("#" + course + "-review");
    if (!(await panel.evaluate((el) => el.open))) await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-12-01");
    await page.fill("#" + course + "-current", "2026-12-" + end);
    await page.fill("#" + course + "-evidence", lines.map((s) => (key ? "@" + key + "\t" : "") + s).join("\n"));
    await panel.locator('button[type="submit"]').click();
    return page.innerText("#" + course + "-message");
  };
  const confirm = page.locator("#compare-accounts");
  const matches = page.locator("[data-im3-context]");
  const first = im3("2.4-2", "02", 1, "remainder");
  const miss = ap("767", "08", 1, "remainder");
  await page.fill("#review-key", "k_1");
  // IM3 has numerical outputs for g∘f only. Compare the second lookup in that order.
  const lookup = "independent-pairs-gf-second-1";
  const pair = im3("4.1-4", "02", 1, lookup);
  const checkComposition = async (lines, field = "reverse") => {
    await review("im3", lines);
    await review("transfer", [ap("899", "08", 1, field)]);
    await confirm.check();
    return matches.locator("a").evaluateAll(links => links.map(a => a.hash));
  };
  const link = ["#im3-step-4.1-4." + lookup];
  assert.deepEqual(await checkComposition([pair]), link);
  assert.match(await matches.innerText(), /g\(f\(x\)\).*no automatic credit/is);
  for (const field of ["forward", "domain", "middle"]) assert.deepEqual(await checkComposition([pair], field), []);
  const partial = pair.replace("\t21\t22\t", "\t20\t22\t");
  assert.deepEqual(await checkComposition([partial]), []);
  assert.deepEqual(await checkComposition([partial + ",independent-pairs-gf-first-1"]), []);
  assert.deepEqual(await checkComposition([partial + ",independent-pairs-gf-first-2"]), link);
  assert.deepEqual(await checkComposition([pair, im3("4.1-4", "05", 2)]), []);
  assert.deepEqual(await checkComposition([im3("4.2-5", "02", 1, "fnComposition")]), []);
  assert.deepEqual(await checkComposition([im3("4.2-15", "02", 1, "fnComposition")]), []);
  // AP Topic 1.11 selects the fourth term on odd attempts and the second on even attempts.
  const pascal = (task,part,day = "02") => im3(task,day,1,part);
  const compareBinomial = async (lines,errors) => {
    await review("im3",lines);
    const attempts = errors.map((part,i) => ap("884",String(i + 6).padStart(2,"0"),i + 1,part));
    await review("transfer",attempts);
    await confirm.check();
    return matches.locator("a").evaluateAll(links=>links.map(a=>a.hash).sort());
  };
  const fourth = ["2.5-1","2.5-3","2.5-4"].map(task=>pascal(task,"coefficient-3"));
  assert.deepEqual(await compareBinomial(fourth,["pascal"]),[
    "#im3-step-2.5-1.coefficient-3","#im3-step-2.5-3.coefficient-3","#im3-step-2.5-4.coefficient-3",
  ]);
  assert.match(await matches.innerText(), /binomial.*term 4.*no automatic credit/is);
  const correct = matches.locator("[data-im3-correct]");
  await compareBinomial([fourth[0],im3("2.5-4","04",1,"coefficient-1")],["pascal"]);
  assert.match(await correct.innerText(), /2\.5-4.*Pascal entry for term 4/is);
  await compareBinomial([fourth[0],im3("2.5-4","04",1,"coefficient-3")],["pascal"]);
  assert.equal(await correct.count(), 0);
  assert.deepEqual(await compareBinomial(fourth,["pascal","pascal"]),[]);
  assert.deepEqual(await compareBinomial([pascal("2.5-3","coefficient-1")],["","pascal"]),[
    "#im3-step-2.5-3.coefficient-1",
  ]);
  const expanded = pascal("2.5-3","term-3");
  assert.deepEqual(await compareBinomial([expanded],["coefficient"]),["#im3-step-2.5-3.term-3"]);
  assert.match(await matches.innerText(),/sign separately/i);
  assert.deepEqual(await compareBinomial([expanded],["pascal"]),[]);
  assert.deepEqual(await compareBinomial([expanded],["identity"]),[]);
  assert.deepEqual(await compareBinomial([expanded],["","coefficient"]),[]);
  assert.deepEqual(await compareBinomial([pascal("2.5-3","term-3","06")],["coefficient"]),[]);
  assert.deepEqual(await compareBinomial([expanded,im3("2.5-3","04",2)],["coefficient"]),[]);
  const both = expanded.replace("\t12\t13\t","\t11\t13\t") + ",coefficient-3";
  assert.deepEqual(await compareBinomial([both],["coefficient"]),[]);
  assert.deepEqual(await compareBinomial([both],["pascal"]),["#im3-step-2.5-3.coefficient-3"]);
  assert.deepEqual(await compareBinomial([expanded.replace("\t12\t13\t","\t11\t13\t")],["coefficient"]),[]);
  await review("im3",[expanded]);
  await review("transfer",[ap("884","08",1,"pascal,coefficient").replace("\t2\t3\t","\t1\t3\t")]);
  await confirm.check();
  assert.equal(await matches.count(),0,"Check the AP Pascal entry before the scaled coefficient");
  assert.match(await review("transfer", ids.map((id) => ap(id))), /attempts/);
  assert.match(await review("im3", examples.map((ex) => im3(ex))), /attempts/);
  assert.equal(await matches.count(), 0);
  assert.ok(await confirm.isVisible());
  await confirm.check();
  assert.deepEqual(await matches.evaluateAll((items) =>
    items.map((item) => item.closest("article").dataset.practiceRow).sort()), expected);
  assert.equal(await matches.locator("li").count(), shared.length);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await review("im3", [first, first]);
  assert.equal(await matches.count(), 0);
  assert.equal(await confirm.isChecked(), false);
  await review("transfer", [miss]);
  await confirm.check();
  assert.match(await matches.innerText(), /2\.4-2.*Partly correct/);
  assert.match(await matches.innerText(), /remainder.*both/is);
  assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-2.4-2.remainder");
  assert.equal(await matches.locator("li").count(), 1);
  await confirm.uncheck();
  assert.equal(await matches.count(), 0);
  // A skill can span several operations. Link only the fields missed in both courses.
  const pairs = [
    ...["2.4-2", "2.4-3", "2.4-6"].flatMap((task) => [
      ["767", task, "first-term", "first", "constant"],
      ["767", task, "first-row", "subtraction", "remainder"],
      ["767", task, "second-term", "constant", "first"],
      ["767", task, "remainder", "remainder", "subtraction"],
    ]),
    ["801", "6.1-5", "range", "range", "boundary"],
    ["801", "6.1-11", "first-direction", "direction", "curve"],
    ["805", "6.3-9", "independent-26-common-logs", "calculator", "root"],
    ...["first", "second"].flatMap((graph) => [
      ["801", "6.1-5", graph + "-direction", "direction", "curve"],
      ["801", "6.1-5", graph + "-left", "near", "far"],
      ["801", "6.1-5", graph + "-right", "far", "near"],
    ]),
    ...["f", "g"].flatMap((graph) => [
      ["801", "6.1-7", graph + "-boundary", "boundary", "range"],
      ["801", "6.1-7", graph + "-left", "near", "far"],
      ["801", "6.1-7", graph + "-right", "far", "near"],
    ]),
    ["805", "6.3-5", "independent-26-common-logs", "calculator", "root"],
    ["805", "6.3-5", "independent-26-change-base", "calculator", "power"],
    ["805", "6.3-6", "independent-28-common-logs", "calculator", "log"],
    ["850", "9.6-5", "i5-shift", "d", "a"],
    ["850", "9.6-5", "i5-phase", "h", "b"],
    ["850", "9.6-9", "i5-phase", "h", "b"],
    ["850", "9.6-10", "i5-shift", "d", "a"],
    ["920", "9.7-5", "independent-14-value", "composite", "leg"],
    ["920", "9.7-6", "independent-14-value", "composite", "leg"],
    ["879", "7.4-2", "rationalAlgebraicZero", "zero", "lower"],
    ["879", "7.4-7", "rationalAlgebraicZero", "zero", "lower"],
    ["879", "7.4-8", "rationalAlgebraicZero", "zero", "upper"],
    ["920", "9.7-2", "independent-14-value", "composite", "leg"],
  ];
  for (const [row, exercise, field, same, other] of pairs) {
    await review("im3", [im3(exercise, "02", 1, field)]);
    await review("transfer", [ap(row, "08", 1, other)]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0, field + " vs " + other);
    await review("transfer", [ap(row, "08", 1, same)]);
    await confirm.check();
    const link = matches.locator("a");
    assert.equal(await link.count(), 1, field);
    assert.equal(await link.getAttribute("href"), "#im3-step-" + exercise + "." + field);
    assert.ok((await link.innerText()).startsWith("Check "));
    assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
  }
  // Solving for an exponent does not isolate construction of an inverse rule.
  await review("im3", [im3("6.1-4", "02", 1, "graphConvertToLog")]);
  await review("transfer", [ap("904", "08", 1, "inverseF")]);
  await confirm.check();
  assert.equal(await matches.locator("li").count(), 1);
  assert.equal(await matches.locator("a").count(), 0);
  const many = (line, fields) => {
    const cells = line.split("\t");
    const score = cells[0] === "APPC" ? 5 : 4;
    cells[score] = String(Number(cells[score + 1]) - fields.length);
    cells[cells.length - 1] = fields.join(",");
    return cells.join("\t");
  };
  for (const [id, exercise, field, errors] of [
    ["920", "9.7-2", "independent-14-value", ["leg", "composite"]],
    ["767", "2.4-2", "remainder", ["first", "remainder"]],
  ]) {
    await review("im3", [im3(exercise, "02", 1, field)]);
    await review("transfer", [many(ap(id), errors)]);
    await confirm.check();
    assert.equal(await matches.locator("li").count(), 1);
    assert.equal(await matches.locator("a").count(), 0, "Check the earlier input first");
  }
  // A signed average rate uses the change in output and the elapsed time.
  // The AP speed question uses the total distance, even on the return trip.
  const compareRate = async (lines, errors) => {
    await review("im3", lines);
    await review("transfer", [many(ap("860"),errors)]);
    await confirm.check();
    return matches.locator("a").evaluateAll(links => links.map(a => a.hash).sort());
  };
  const rates = [im3("1.1-4","02",1,"average-rate"),im3("1.1-5","02",1,"average-rate"),im3("2.2-5","02",1,"polyRate")];
  assert.deepEqual(await compareRate(rates,["velocity"]), [
    "#im3-step-1.1-4.average-rate", "#im3-step-1.1-5.average-rate", "#im3-step-2.2-5.polyRate"
  ]);
  assert.match(await matches.innerText(), /signed change.*total distance.*no automatic credit/is);
  assert.equal(await page.locator('[data-practice-row="860"] a[href="#return-860"]').count(),1);
  await compareRate([rates[0], im3("1.1-11", "04"), im3("1.1-13","05")], ["velocity"]);
  assert.equal(await correct.count(), 1, "Only the equation example checks the same step");
  assert.match(await correct.innerText(), /1\.1-11.*signed average rate/is);
  await compareRate([rates[0], im3("1.1-11","04",1,"left-output")], ["velocity"]);
  assert.equal(await correct.count(), 0, "The rate depends on both endpoint values");
  await review("im3", [rates[0], im3("1.1-11", "04")], "k_2");
  assert.equal(await confirm.isVisible(), false);
  assert.equal(await correct.count(), 0);
  for (const errors of [["speed"],["displacement","velocity"],["displacement"]]) {
    assert.deepEqual(await compareRate(rates,errors),[]);
    assert.equal(await matches.count(),0);
  }
  for (const input of ["polyChange","polyElapsed"]) {
    const incomplete = many(rates[2],[input,"polyRate"]);
    assert.deepEqual(await compareRate([incomplete],["velocity"]),[]);
    assert.deepEqual(await compareRate([incomplete.replace(input+",","")],["velocity"]),[]);
    assert.deepEqual(await compareRate([incomplete],["displacement","velocity"]),
      input==="polyChange" ? ["#im3-step-2.2-5.polyChange"] : []);
  }
  assert.deepEqual(await compareRate([
    many(rates[0],["right-output","average-rate"]),many(rates[1],["left-output","average-rate"]),
    im3("2.2-5","08",1,"polyRate"),
  ],["velocity"]),[]);
  assert.deepEqual(await compareRate([rates[0],im3("1.1-4","03",2)],["velocity"]),[]);
  for (const task of ["2.2-10", "2.2-11"]) {
    const rate = im3(task, "02", 1, "polyRate");
    assert.deepEqual(await compareRate([rate], ["velocity"]), ["#im3-step-" + task + ".polyRate"]);
    const changed = many(rate, ["polyChange", "polyRate"]);
    assert.deepEqual(await compareRate([changed], ["velocity"]), []);
    assert.deepEqual(await compareRate([changed], ["displacement", "velocity"]), ["#im3-step-" + task + ".polyChange"]);
  }
  const extraRates = ["1.1-11", "1.1-12", "1.1-13", "1.1-14"];
  assert.deepEqual(
    await compareRate(extraRates.map(task => im3(task,"02",1,"average-rate")), ["velocity"]),
    extraRates.map(task => "#im3-step-" + task + ".average-rate"),
  );
  assert.deepEqual(await compareRate(
    extraRates.map(task => many(im3(task,"02",1,"average-rate"), ["left-output","average-rate"])),
    ["velocity"],
  ), []);
  const inverse = page.locator('[data-practice-row="920"]');
  await review("transfer", [many(ap("920","08",3), ["interval","principal","composite"])]);
  const angle = inverse.locator('[data-operation^="Select the matching angle"]');
  assert.match(await angle.innerText(), /Check part 1 first/);
  assert.doesNotMatch(await inverse.locator('[data-operation^="Feed the inner result"]').innerText(), /Check part 1 first/);
  await review("transfer", [ap("920","09",4,"principal")]);
  assert.doesNotMatch(await angle.innerText(), /Check part 1 first/);
  const quotient = "independent-28-common-logs";
  const model = im3("6.3-6", "02", 1, quotient);
  const base = "independent-26-change-base";
  const common = "independent-26-common-logs";
  await review("transfer", [ap("803", "08", 1, "base")]);
  const properties = page.locator('[data-practice-row="803"]');
  assert.match(await properties.innerText(), /Integrated Math 3, Lesson 6\.3/);
  const checkBase = properties.locator("[data-step-check]");
  assert.equal(await checkBase.getAttribute("href"), "#prerequisites-803-805");
  const [sheet] = await Promise.all([page.waitForEvent("popup"), checkBase.click()]);
  assert.equal(await sheet.inputValue("#target"), "803");
  assert.match(await sheet.innerText('[data-check="805"]'), /change of base/i);
  assert.equal(await sheet.locator(".key:visible").count(), 0);
  await sheet.click("#showKey");
  assert.match(await sheet.innerText('[data-check="805"] .key'), /ln\(11\).*ln\(6\)/);
  await sheet.close();
  assert.equal(await properties.locator('a[href="#return-803"]').count(), 1);
  for (const [task, field] of [["6.3-5", common], ["6.3-9", base], ["6.3-6", quotient]]) {
    await review("im3", [im3(task, "02", 1, field)]);
    await confirm.check();
    assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + "." + field);
    assert.match(await matches.innerText(), /change of base.*no automatic credit/is);
  }
  await review("im3", [many(model, ["independent-28-isolate", quotient])]);
  await confirm.check();
  assert.equal(await matches.count(), 0, "Check the model setup before blaming the quotient");
  await review("im3", [im3("6.3-5", "02", 1, common)]);
  await review("transfer", [ap("803", "08", 1, "denominator")]);
  await confirm.check();
  assert.equal(await matches.count(), 0, "A quotient rule error is separate from a change of base");
  await review("transfer", [ap("805", "08", 1, "calculator")]);
  const calculator = page.locator('[data-practice-row="805"]');
  // A reversed quotient can cost two points. Both fields open the same diagnostic question.
  assert.deepEqual(bank["6.3-5"][1][base], bank["6.3-5"][1][common]);
  await review("im3", [many(im3("6.3-5", "02", 1, base), [base, common])]);
  await confirm.check();
  assert.match(await matches.innerText(), /IM3 6\.3-5.*Partly correct/);
  assert.deepEqual(await matches.locator("a").evaluateAll(links => links.map(a => a.hash)), [
    "#im3-step-6.3-5." + base,
  ]);
  assert.equal(await page.locator("#im3-review-list [data-im3-step]").count(), 2);
  for (const input of ["population-target", "isolate", "unknown", "calendar-year"]) {
    const row = many(model, ["independent-28-" + input, quotient]);
    await review("im3", [row.replace("independent-28-unknown,", "")]);
    await confirm.check();
    assert.match(await matches.innerText(), /IM3 6\.3-6.*Partly correct/);
    assert.match(await calculator.innerText(), /Attempt 1 · Partly correct/);
    assert.equal(await calculator.locator("[data-step-check]").getAttribute("href"), "#entry-805");
    assert.equal(await calculator.locator('a[href="#return-805"]').count(), 1);
    if (input === "calendar-year") {
      assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-6.3-6." + quotient);
    } else {
      assert.equal(await matches.locator("a").count(), 0, input);
    }
  }
  for (const task of ["7.4-7","7.4-8"]) {
    const missed = im3(task, "02", 1, "rationalAlgebraicZero");
    await review("transfer", [ap("879", "08", 1, "zero")]);
    for (const input of ["rationalCostRule", "rationalAlgebraicDomain", "rationalCountDomain"]) {
      await review("im3", [many(missed, [input, "rationalAlgebraicZero"])]);
      await confirm.check();
      assert.equal(await matches.locator("a").count(), Number(input === "rationalCountDomain"), task + input);
    }
  }
  const zero = im3("7.4-2", "02", 1, "rationalAlgebraicZero");
  await review("transfer", [ap("879", "08", 1, "zero")]);
  for (const input of ["rationalCostRule", "rationalAlgebraicDomain", "rationalCountDomain"]) {
    const record = many(zero, [input, "rationalAlgebraicZero"]);
    await review("im3", [record]);
    await confirm.check();
    assert.equal(await matches.locator("li").count(), 1);
    assert.equal(await matches.locator("a").count(), Number(input === "rationalCountDomain"), input);
  }
  await review("im3", [zero.replace("\t14\t15\t", "\t13\t15\t")]);
  await confirm.check();
  assert.equal(await matches.locator("li").count(), 1);
  assert.equal(await matches.locator("a").count(), 0, "An unreported error could be the original rule");
  await review("im3", [zero]);
  for (const [n, canceled, other, part] of [[1, "lower", "upper", 2], [2, "upper", "lower", 3]]) {
    const before = n === 1 ? [] : [ap("879", "07", 1, "zero")];
    const current = ap("879", "08", n);
    await review("transfer", [...before, many(current, ["zero", canceled])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0);
    assert.match(await page.innerText("#transfer-list"), new RegExp("Check part " + part + " first"));
    await review("transfer", [...before, many(current, ["zero", other])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 1);
  }
  for (const task of ["6.1-5","6.1-11"]) for (const [graph, other] of [["first", "second"], ["second", "first"]]) {
    const limits = [graph + "-left", graph + "-right"];
    const log = im3(task, "02", 1, limits[0]);
    const rule = graph === "first" ? "independent-25-rule" : "independent-27-rule";
    await review("transfer", [many(ap("801"), ["near", "far"])]);
    await review("im3", [many(log, [...limits, rule])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0, "Incorrect rule on this curve");
    await review("im3", [many(log, [other + "-left", rule])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 1, "Keep the other curve separate");
    await review("im3", [many(log, [...limits, graph + "-direction"])]);
    await review("transfer", [many(ap("801"), ["near", "far"])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0);
    const partial = many(log, [...limits, graph + "-direction"]).replace("," + graph + "-direction", "");
    await review("im3", [partial]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0, "Direction unknown");
    await review("im3", [many(log, [...limits, other + "-direction"])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 2);
    await review("transfer", [many(ap("801"), ["direction", "near", "far"])]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 1);
    assert.match(await matches.innerText(), /Check the direction/);
    assert.equal((await page.innerText("#transfer-list")).match(/Check part 3 first/g)?.length, 2);
  }
  // Each typed rule draws one graph. A reversed base swaps both limits of g.
  const logPair = im3("6.1-7", "02", 1, "g-left");
  await review("transfer", [many(ap("801"), ["boundary", "near", "far"])]);
  for (const [input, blocked, kept, advice] of [
    ["g-base", ["g-left", "g-right"], ["g-boundary", "f-left"], "the base of g"],
    ["g-rule", ["g-boundary", "g-left", "g-right"], ["f-right"], "the rule for g"],
    ["f-rule", ["f-boundary", "f-left", "f-right"], ["g-left"], "the rule for f"],
  ]) {
    const line = many(logPair, [input, ...blocked, ...kept]);
    await review("im3", [line]);
    await confirm.check();
    const links = matches.locator("a");
    assert.deepEqual(await links.evaluateAll(as => as.map(a => a.hash)), kept.map(id => "#im3-step-6.1-7." + id));
    assert.match(await page.innerText("#im3-review-list"), new RegExp("Check " + advice + " first"));
    await review("im3", [line.replace(input + ",", "")]);
    await confirm.check();
    assert.equal(await links.count(), 0, "The missing code could be either rule");
    assert.equal(await matches.locator("li").count(), 1);
  }
  await review("im3", [many(logPair, ["g-base", "g-rule", "g-left", "g-right"])]);
  await confirm.check();
  assert.match(await matches.innerText(), /IM3 6\.1-7.*Partly correct/);
  assert.equal(await matches.locator("a").count(), 0);
  for (const task of ["2.4-2", "2.4-3", "2.4-6"]) {
    for (const [prior, field, part] of [
      ["first-term", "first-row", "subtraction"],
      ["first-product", "first-row", "subtraction"],
      ["first-row", "second-term", "constant"],
      ["second-term", "remainder", "remainder"],
      ["second-product", "remainder", "remainder"],
    ]) {
      await review("im3", [many(im3(task, "02", 1, field), [prior, field])]);
      await review("transfer", [ap("767", "08", 1, part)]);
      await confirm.check();
      assert.match(await matches.innerText(), /Partly correct/);
      assert.equal(await matches.locator("a").count(), 0, task + " " + prior + " affects " + field);
    }
    const linked = many(im3(task, "02", 1, "remainder"), ["second-product", "remainder"]);
    await review("im3", [linked.replace("second-product,", "")]);
    await confirm.check();
    assert.equal(await matches.locator("a").count(), 0, "One missed input is unknown");
    const retry = many(im3(task, "04", 2, "remainder"), ["remainder", "restriction"]);
    await review("im3", [linked, retry]);
    await confirm.check();
    assert.match(await matches.innerText(), /Correction 1.*Partly correct/);
    assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + ".remainder");
  }
  await review("im3", [many(im3("6.1-5", "02", 1, "first-left"), ["first-left", "first-right", "second-left"])]);
  await review("transfer", [many(ap("801"), ["near", "far"])]);
  await confirm.check();
  const stepLinks = matches.locator("a");
  assert.equal(await stepLinks.count(), 3);
  assert.equal(new Set(await stepLinks.allInnerTexts()).size, 3);
  const [probe] = await Promise.all([page.waitForEvent("popup"), stepLinks.first().click()]);
  await probe.waitForLoadState();
  assert.equal(await probe.innerText("#sheet article > p"), bank["6.1-5"][1]["first-left"][1]);
  assert.equal(await probe.locator(".key:visible").count(), 0);
  await probe.click("#im3-return");
  assert.equal(await probe.inputValue("#target"), "801");
  assert.equal(await probe.inputValue("#component"), "return");
  await probe.close();
  await review("im3", [first]);
  await review("transfer", [miss]);
  await review("im3", [im3("2.4-2", "01"), im3("2.4-2", "16", 2), im3("2.4-2", "17", 3)]);
  await confirm.check();
  assert.match(await matches.innerText(), /First attempt · Correct/);
  await review("im3", [first, im3("2.4-2", "05", 2)]);
  await confirm.check();
  assert.match(await matches.innerText(), /Correction 1 · Correct/);
  assert.doesNotMatch(await matches.innerText(), /remainder.*both/is);
  for (const lines of [[first, im3("2.4-2", "16", 3)], [im3("2.4-2", "08")], [im3("2.4-2", "10")],
    [first, im3("2.4-2", "11", 3)], [im3("2.4-2", "03", 2)]]) {
    await review("im3", lines);
    await confirm.check();
    assert.equal(await matches.count(), 0);
  }
  await review("im3", [first]);
  for (const lines of [[miss, ap("767", "10", 2, "")], [miss, ap("767", "18", 3)],
    [ap("767", "08", 2)], [ap("767", "01")]]) {
    await review("transfer", lines);
    await confirm.check();
    assert.equal(await matches.count(), 0);
  }
  await review("transfer", [miss], "k_1", "14");
  assert.equal(await confirm.isVisible(), false);
  assert.match(await review("transfer", [miss], "K_1"), /review key/);
  assert.equal(await confirm.isVisible(), false);
  await review("transfer", [miss]);
  await confirm.check();
  assert.equal(await matches.count(), 1);
  await page.click("#im3-clear");
  assert.equal(await matches.count(), 0);
  assert.equal(await confirm.isVisible(), false);
  await page.click("#clear-student");
  await review("im3", [first], "");
  await review("transfer", [miss], "");
  assert.equal(await confirm.isVisible(), false);
  assert.equal(await matches.count(), 0);
});

test("compare AP 919, 911, 913, 942 and 918 with matching IM3 unit circle and tangent errors", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  page.setDefaultTimeout(4000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.fill("#review-key", "k_1");
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const im3 = (task, error = "tangent", n = 1, day = "02") => {
    const max = bank[task][0];
    return ["2026-12-" + day + "T12:00:00.000Z", ...task.split("-"), n,
      max - Number(error !== ""), max, "F-TF.A.2", "component", 0, ...(error ? [error] : [])];
  };
  const ap = (part, n = 1, day = "08", row = 919) => {
    const max = row === 942 ? 4 : row === 918 ? 7 : row === 913 ? 5 : 6;
    return ["APPC", "transfer.v1", "2026-12-" + day + "T12:00:00.000Z", row, n,
      max - (part ? part.split(",").length : 0), max, part || "-"];
  };
  const compare = async (prior, current) => {
    for (const [course, rows] of [["im3", prior], ["transfer", current]]) {
      const panel = page.locator("#" + course + "-review");
      if (!(await panel.evaluate((el) => el.open))) await panel.locator("summary").first().click();
      await page.fill("#" + course + "-earlier", "2026-12-01");
      await page.fill("#" + course + "-current", "2026-12-15");
      await page.fill("#" + course + "-evidence", rows.map((row) => ["@k_1", ...row].join("\t")).join("\n"));
      await panel.locator('button[type="submit"]').click();
      assert.match(await page.innerText("#" + course + "-message"), /attempt/);
    }
    const confirm = page.locator("#compare-accounts");
    assert.equal(await matches.count(), 0);
    await confirm.check();
  };
  const matches = page.locator("[data-im3-context]");
  // IM3 uses degrees and no phase shift. AP asks for coefficients of π on a shifted branch.
  const scaled = (task, missed, n = 1, day = "02") =>
    im3(task, missed, n, day).with(6, "F-IF.C.7e").with(4, 8 - (missed ? missed.split(",").length : 0));
  const transformed = (parts, n = 1, day = "08") => ap(parts, n, day, 918);
  for (const task of ["9.5-1", "9.5-2", "9.5-6"]) {
    for (const [field, part] of [["period", "period"], ["left-pole", "left"], ["right-pole", "right"]]) {
      await compare([scaled(task, field)], [transformed(part)]);
      assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + "." + field);
      assert.match(await matches.innerText(), /degrees.*radians.*no automatic credit/is);
    }
    await compare([scaled(task, "period,left-pole,right-pole")], [transformed("period,left,right")]);
    assert.equal(await matches.locator("a").count(), 1);
    assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + ".period");
    // Both IM3 branches cross the horizontal axis at the center. A misplaced
    // center can move both poles even when the student uses half a period.
    for (const side of ["left", "right"]) {
      const pole = side + "-pole";
      const shifted = scaled(task, pole + ",x-intercept");
      await compare([shifted], [transformed(side)]);
      assert.equal(await matches.count(), 0, task + " " + side + " with an incorrect center");
      await compare([shifted, scaled(task, pole, 2, "06")], [transformed(side)]);
      assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + "." + pole);
      await compare([scaled(task, pole), scaled(task, pole + ",x-intercept", 2, "06")], [transformed(side)]);
      assert.equal(await matches.count(), 0, "Use the center from the latest attempt");
    }
    await compare([scaled(task, "period,left-pole,right-pole,x-intercept")], [transformed("period,left,right")]);
    assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + ".period");
    for (const [earlier, later] of [
      [[scaled(task, "period,left-pole")], [transformed("left")]],
      [[scaled(task, "left-pole").with(4, 6)], [transformed("left")]],
      [[scaled(task, "right-pole")], [transformed("left")]],
      [[scaled(task, "right-pole")], [transformed("shift,right")]],
      [[scaled(task, "left-pole")], [transformed("period,left")]],
      [[scaled(task, "period")], [transformed("direction")]],
      [[scaled(task, "period"), scaled(task, "", 2, "06")], [transformed("period")]],
      [[scaled(task, "period")], [transformed("period"), transformed("", 2, "10")]],
      [[scaled(task, "period", 1, "08")], [transformed("period")]],
      [[scaled(task, "left-pole")], [ap("left")]],
    ]) {
      await compare(earlier, later);
      assert.equal(await matches.count(), 0);
    }
  }
  await compare([scaled("9.5-1", "left-pole,midline"), scaled("9.5-2", "right-pole")],
    [transformed("left,right,direction")]);
  assert.deepEqual(await matches.locator("a").evaluateAll((links) => links.map((a) => a.hash).sort()),
    ["#im3-step-9.5-1.left-pole", "#im3-step-9.5-2.right-pole"]);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const circleSteps = [
    [911, "9.2-9", "radius", "radius"],
    [911, "9.2-9", "cosine", "cosine"],
    [911, "9.3-6", "sine", "sine"],
    [913, "9.2-10", "reference-angle", "reference"],
    [913, "9.2-11", "trig-value", "cosine"],
    [911, "9.2-3", "radius", "radius"],
    [911, "9.2-3", "sine", "sine"],
    [911, "9.2-3", "cosine", "cosine"],
    [911, "9.3-1", "sine", "sine"],
    [911, "9.3-1", "cosine", "cosine"],
    [913, "9.2-6", "reference-angle", "reference"],
    [913, "9.2-6", "trig-value", "cosine"],
    [913, "9.3-2", "sine", "sine"],
    [913, "9.3-2", "cosine", "cosine"],
    [913, "9.3-2", "tangent", "tangent"],
  ];
  for (const [row, task, field, part] of circleSteps) {
    await compare([im3(task, field)], [ap(part, 1, "08", row)]);
    assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-" + task + "." + field);
    assert.match(await matches.innerText(), /unit circle.*no automatic credit/is);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const multi = (task, fields) => im3(task,fields).with(4,bank[task][0] - fields.split(",").length);
  await compare([multi("9.2-3","radius,sine,cosine")], [ap("radius,sine,cosine",1,"08",911)]);
  assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-9.2-3.radius");
  for (const [task, field, later, row, gap] of [
    ["9.2-9","radius,sine","sine",911],
    ["9.2-10","quadrant,reference-angle","reference",913],
    ["9.2-11","reference-angle,trig-value","cosine",913],
    ["9.2-3","radius,cosine","cosine",911],
    ["9.2-3","sine","sine",911,true],
    ["9.2-3","cosine","radius,cosine",911],
    ["9.2-3","cosine","sine",911],
    ["9.2-4","radius","radius",911],
    ["9.3-1","sine","sine",913],
    ["9.2-6","quadrant,reference-angle","reference",913],
    ["9.2-6","coterminal-angle,trig-value","cosine",913],
    ["9.2-6","reference-angle,trig-value","cosine",913],
    ["9.3-2","cosine","reference,cosine",913],
    ["9.3-2","sine","leg,sine",913],
    ["9.3-2","cosine,tangent","tangent",913],
    ["9.3-2","tangent","cosine,tangent",913],
  ]) {
    const source = multi(task,field);
    if (gap) source[4]--;
    await compare([source],[ap(later,1,"08",row)]);
    assert.equal(await matches.count(),0,task + "." + field + " → " + row + "." + later);
  }
  const cosine = im3("9.2-3","cosine");
  const trig = ap("cosine",1,"08",911);
  for (const [prior,current] of [
    [[cosine,im3("9.2-3","",2,"05")],[trig]],
    [[cosine],[trig,ap("",2,"09",911)]],
    [[im3("9.2-3","cosine",1,"08")],[trig]],
  ]) {
    await compare(prior,current);
    assert.equal(await matches.count(),0);
  }
  const slope = im3("9.2-3");
  const changed = (errors) => ap(errors, 2, "09").with(5, 8 - errors.split(",").length).with(6, 8);
  await compare([slope], [ap("slope"), changed("x,slope")]);
  assert.equal(await matches.count(), 0, "Check the new coordinate before inferring a slope error.");
  await compare([slope], [ap("slope"), changed("slope")]);
  assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-9.2-3.tangent");
  const axis = im3("9.2-4");
  const circle = im3("9.3-2");
  const correct = matches.locator("[data-im3-correct]");
  const success = im3("9.2-9", "", 1, "05");
  await compare([success, slope], [ap("slope")]);
  assert.equal(await correct.count(), 1);
  assert.match(await correct.innerText(), /IM3 9\.2-9.*2026-12-05.*First attempt · Correct.*signed ratio y\/x/is);
  assert.match(await matches.innerText(), /correct.*before the AP error.*without help.*no automatic credit/is);
  assert.doesNotMatch(await matches.innerText(), /Both answers need review/);
  assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-9.2-3.tangent");
  assert.equal(await page.innerText("#standard-summary"), "");
  await page.locator("#compare-accounts").uncheck();
  assert.equal(await correct.count(), 0);
  await compare([slope, im3("9.2-9", "tangent", 1, "03"), im3("9.2-9", "radius", 2, "05")], [ap("slope")]);
  assert.match(await correct.innerText(), /Correction 1.*Partly correct.*signed ratio y\/x/is, "The radius cancels");
  await compare([slope, im3("9.3-2", "sine", 1, "05")], [ap("slope")]);
  assert.equal(await correct.count(), 0, "The special-angle ratio requires both coordinates");
  await compare([slope, im3("9.3-2", "cosecant", 1, "05")], [ap("slope")]);
  assert.match(await correct.innerText(), /9\.3-2.*signed ratio y\/x/is);
  await compare([cosine, im3("9.2-9", "radius", 1, "05")], [trig]);
  assert.equal(await correct.count(), 0, "Cosine requires the radius");
  await compare([cosine, im3("9.2-9", "tangent", 1, "05")], [trig]);
  assert.match(await correct.innerText(), /signed horizontal coordinate/i);
  await compare([cosine, im3("9.3-1", "", 1, "05")], [trig]);
  assert.equal(await correct.count(), 0, "Reading a unit coordinate does not require division by the radius");
  await compare([scaled("9.5-1", "left-pole"), scaled("9.5-6", "x-intercept", 1, "05")], [transformed("left")]);
  assert.equal(await correct.count(), 0, "The angle needs a valid center");
  await compare([scaled("9.5-1", "left-pole"), scaled("9.5-6", "right-pole", 1, "05")], [transformed("left")]);
  assert.match(await correct.innerText(), /left asymptote/i);
  for (const other of [
    im3("9.2-4", "", 1, "05"), // The horizontal ray is a different operation.
    im3("9.2-9", "tangent", 1, "05"),
    im3("9.2-9", "radius", 1, "05").with(4, 6), // Missing code.
    im3("9.2-9", "", 2, "05"), // Missing attempt.
    ...["01", "02", "08", "09", "16"].map(day => im3("9.2-9", "", 1, day)),
  ]) {
    await compare([slope, other], [ap("slope")]);
    assert.equal(await correct.count(), 0, other.join(" "));
  }
  await compare([slope, success, im3("9.2-9", "tangent", 2, "06")], [ap("slope")]);
  assert.equal(await correct.count(), 0, "Use only the latest result for each exercise");
  await compare([success], [ap("slope")]);
  assert.equal(await matches.count(), 0, "A success alone does not establish a shared error");
  await compare([slope, success], [ap("slope"), ap("", 2, "09")]);
  assert.equal(await matches.count(), 0);
  await compare([slope, circle, axis], [ap("slope"), ap("slope", 2, "09")]);
  assert.equal(await matches.count(), 1);
  assert.deepEqual(await matches.locator("a").evaluateAll((links) =>
    links.map((a) => a.hash).sort()), ["#im3-step-9.2-3.tangent", "#im3-step-9.3-2.tangent"]);
  assert.match(await matches.innerText(), /signed ratio y\/x.*no automatic credit/is);
  assert.doesNotMatch(await matches.innerText(), /on this skill/i);
  const target = page.locator('[data-practice-row="919"]');
  const earlier = target.locator('a[href="#prerequisites-919-942"]');
  const [sheet] = await Promise.all([page.context().waitForEvent("page"),earlier.click()]);
  await sheet.waitForLoadState();
  const prompt = await sheet.locator('[data-check="942"] > p').innerText();
  for (const ex of ["9.2-3","9.2-9","9.3-2"]) {
    const point = bank[ex][1].tangent[1].match(/\(−?\d+, −?\d+\)/)[0];
    assert.ok(!prompt.includes(point), "Do not give the IM3 tangent problem again.");
  }
  assert.match(prompt,/\(−5, 8\).*vertical ray/);
  await sheet.click("#showKey");
  assert.match(await sheet.locator('[data-check="942"] .key').innerText(), /−8\/5.*undefined/);
  await sheet.selectOption("#component","return");
  assert.equal(await sheet.inputValue("#target"),"919");
  assert.equal(await sheet.locator(".key:visible").count(),0);
  assert.match(await sheet.innerText("#return"),/tangent|tan θ/);
  await sheet.close();
  await compare([slope, circle, axis], [ap("axes")]);
  assert.equal(await matches.locator("a").getAttribute("href"), "#im3-step-9.2-4.tangent");
  assert.match(await matches.innerText(), /horizontal ray only/i);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Topic 3.2 alternates vertical and horizontal. Topic 3.8 asks for both on each form.
  const history = [];
  const ratios = ["#im3-step-9.2-3.tangent", "#im3-step-9.3-2.tangent"];
  const rays = [...ratios, "#im3-step-9.2-4.tangent"].sort();
  for (let n = 1; n <= 12; n++) {
    const day = String(n + 2).padStart(2, "0");
    history.push(ap("tangent,axis", n, day, 911), ap("slope,axes", n, day, 942), ap("slope,axes", n, day));
    await compare([slope, circle, axis], history);
    for (const row of [911, 942, 919]) {
      const links = page.locator('[data-practice-row="' + row + '"] [data-im3-context] a');
      assert.deepEqual(await links.evaluateAll((items) => items.map((a) => a.hash).sort()),
        row === 919 || n % 2 === 0 ? rays : ratios, "Row " + row + ", attempt " + n);
    }
  }
  await compare([slope, circle], [ap("radius,tangent",1,"08",911)]);
  assert.equal(await matches.locator("a").count(),2,"The radius cancels");
  await compare([slope, circle, axis], [ap("",1,"08",911),ap("sine,tangent,axis",2,"09",911)]);
  assert.equal(await matches.locator("a").getAttribute("href"),"#im3-step-9.2-4.tangent");
  for (const [prior, current] of [
    [[slope, circle], [ap("sine,cosine,tangent",1,"08",911)]],
    [[slope, circle], [ap("cosine,tangent",1,"08",911)]],
    [[slope, axis, circle], [ap("axis", 1, "08", 911), ap("axes", 1, "08", 942)]],
    [[slope, axis, circle], [ap("cosine", 1, "08", 911), ap("reflection", 1, "08", 942)]],
    [[axis], [ap("tangent", 1, "08", 911), ap("slope", 1, "08", 942)]],
    [[im3("9.3-2", "cosine,tangent").with(4, 4)], [ap("tangent", 1, "08", 911), ap("slope", 1, "08", 942)]],
    [[slope], [ap("tangent", 1, "08", 911), ap("", 2, "09", 911), ap("slope", 2, "09", 942)]],
    [[axis, im3("9.3-1", "cosine"), im3("9.3-2", "sine"), im3("9.2-3", null)], [ap("slope")]],
    // In 9.3-2 the student must first find both coordinates. Missing codes leave them uncertain.
    [[im3("9.3-2", "sine,tangent").with(4, 4)], [ap("slope")]],
    [[im3("9.3-2", "cosine,tangent").with(4, 4)], [ap("slope")]],
    [[circle.with(4, 4)], [ap("slope")]],
    [[slope, circle], [ap("axes")]],
    [[slope, circle, axis], [ap("left")]],
    [[slope, im3("9.2-3", "", 2, "05")], [ap("slope")]],
    [[slope], [ap("slope"), ap("", 2, "09")]],
    [[im3("9.2-3", "tangent", 2), im3("9.3-2", "tangent", 1, "08")], [ap("slope")]],
  ]) {
    await compare(prior, current);
    assert.equal(await matches.count(), 0);
  }
});

test("keep paper results on their checkpoint and withhold later recordings", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  page.setDefaultTimeout(4000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.fill("#review-key", "A_12");
  const manual = page.getByLabel("Standard results");
  await manual.fill("G-CO.C.11 U D");
  for (const [course, row] of Object.entries({
    im1: "@A_12\tIM1\t2026-12-01T00:00:00.000Z\tmodule-3-lesson-3\t1\tspecific\tcorrect\tnone\t2026-12-01T01:00:00.000Z\t-",
    im2: "@A_12\tIM2\t2026-12-01T00:00:00.000Z\tmodule-2-lesson-5\t1\t1",
  })) {
    const panel = page.locator("#" + course + "-review");
    await panel.locator("summary").first().click();
    const at = (id) => page.locator("#" + course + "-" + id);
    await at("earlier").fill("2026-12-01");
    await at("current").fill("2026-12-15");
    const run = async (...lines) => {
      await at("evidence").fill(lines.join("\n"));
      await panel.locator('button[type="submit"]').click();
      return at("list").innerText();
    };
    const paper = row + "\tpaper.v1\t2026-12-15T23:59:59.999Z\tindependent";
    const result = await run(paper, paper);
    assert.match(result, /Earlier.*Attempt 1.*Paper result · Correct without help · Recorded in the current period · 2026-12-15T23:59:59.999Z/s);
    assert.match(result, course === "im1" ? /Not correct yet.*Correct before a hint/s : /Correct\. First try/);
    assert.match(await at("message").innerText(), /1 attempt.*1 duplicate/);
    assert.doesNotMatch(result, /latest checkpoint has an error/);
    const advice = at("list").locator("[data-paper-review]");
    assert.equal(await advice.count(), 1);
    assert.match(await advice.innerText(), /Attempt 1.*Check when the student did the work.*save date.*same method/s);
    assert.match(await advice.innerText(), /without help.*different problem.*advance/s);
    const confirmation = at("list").locator('a[href^="#confirm-"]');
    assert.equal(await confirmation.count(), 1);
    const miss = row.split("\t").slice(0, 5).join("\t").replace("12-01", "12-02") +
      (course === "im1" ? "\tspecific" : "\t0\tspecific") + "\tnone\tnone";
    const paperResult = miss + paper.slice(paper.indexOf("\tpaper.v1"));
    const review = await run(paperResult);
    assert.match(review, /Not correct yet/);
    assert.equal(await advice.count(), 1);
    assert.doesNotMatch(review, /Ask for the earlier step before deciding what to teach/);
    assert.equal(await at("list").locator("[data-follow-up]").count(), 1);
    assert.equal(await confirmation.count(), 1);
    await run(paperResult.replace("independent", "assisted"));
    assert.match(await advice.innerText(), /without help/);
    await run(paperResult.replace("independent", "retry"));
    assert.match(await advice.innerText(), /Check the earlier step/);
    const next = miss.replace("12-02", "12-03").replace("\t1\t", "\t2\t");
    const olderThird = next.replace("\t2\t", "\t3\t");
    const restart = miss.replace("12-02", "12-08");
    const observation = paper.slice(paper.indexOf("\tpaper.v1"));
    const second = next.replace("12-03", "12-09");
    const third = olderThird.replace("12-03", "12-10");
    const corrected = row.split("\t").slice(0, 4).join("\t").replace("12-01","12-03") +
      (course === "im1" ? "\t2\tcorrect\tnone\tnone" : "\t2\t1");
    const pending = at("list").locator("[data-paper-pending]");
    for (const status of ["assisted","retry"]) {
      const marked = paperResult.replace("independent",status);
      await run(corrected,marked);
      assert.equal(await advice.count(),0);
      assert.match(await pending.innerText(),/Attempt 1.*without help/s);
      assert.match(await pending.innerText(),status==="assisted" ? /with help/ : /more work/);
      assert.doesNotMatch(await at("list").innerText(),/latest checkpoint has an error/);
      assert.equal(await confirmation.count(),1);
      await run(marked,corrected+observation.replace("independent","withdrawn"));
      assert.equal(await pending.count(),1);
      await run(marked.replace("12-15","12-02"),corrected);
      assert.equal(await pending.count(),1);
      for (const rows of [
        [marked, corrected.replace("\t2\t", "\t3\t")],
        [marked, corrected, corrected.replace("12-03", "12-05") + observation],
        [marked, corrected.replace("12-03", "12-02"), third + observation],
      ]) {
        assert.match(await run(...rows), /Missing attempt|Check the attempt order/);
        assert.equal(await pending.count(), 0);
        assert.equal(await advice.count(), 0);
        assert.equal(await confirmation.count(), 0);
      }
      for (const rows of [
        [marked,corrected+observation.replace("12-15","12-04")],
        [marked,corrected.replace("\t2\t","\t1\t")],
        [marked,corrected.replace("\t2\t","\t3\t")],
        [marked,corrected.replace("12-03","12-02")],
        [marked.replace("12-15","12-16"),corrected],
        [marked.replace(status,"withdrawn"),corrected],
        [marked,corrected,third.replace("12-10","12-16").replace("\t3\t","\t4\t")],
      ]) {
        await run(...rows);
        assert.equal(await pending.count(),0,rows.join("\n"));
      }
    }
    for (const fresh of [[restart + observation], [second + observation, restart]]) {
      const restarted = await run(...fresh, olderThird, miss);
      assert.equal(await advice.count(), 1, "A gap before a new assignment does not hide its paper result");
      assert.doesNotMatch(restarted, /Missing attempt|Ask for the earlier step before deciding/);
      assert.equal(await confirmation.count(), 1);
    }
    const incomplete = await run(miss, olderThird, restart, third + observation);
    assert.match(incomplete, /Correct without help.*Missing attempt.*assignment.*paper result/s);
    assert.doesNotMatch(incomplete, /Ask for the earlier step before deciding|latest checkpoint has an error/);
    assert.equal(await advice.count(), 0);
    assert.equal(await confirmation.count(), 0);
    await run(miss, olderThird, restart, second, third + observation);
    assert.match(await advice.innerText(), /Attempt 3/);
    await run(miss, olderThird, restart, second.replace("12-09", "12-08"), third + observation);
    assert.equal(await advice.count(), 0, "A tied timestamp cannot establish an assignment restart");
    const afterCutoff = await run(miss, olderThird, restart + observation, third.replace("12-10", "12-16"));
    assert.match(afterCutoff, /Missing attempt/);
    assert.equal(await advice.count(), 0);
    assert.equal(await confirmation.count(), 0);
    for (const rows of [
      [paperResult, next],
      [paperResult, next.replace("12-03", "12-02") + paper.slice(paper.indexOf("\tpaper.v1"))],
      [paperResult.replace("\t1\t", "\t3\t")],
      [paperResult.replace("\tnone\tnone", "\tcorrect\tnone")],
      [paperResult.replace("\tnone\tnone", "\tcorrect\tnone\t2026-12-12T00:00:00.000Z\t-").replace("12-15", "12-11")],
      [paperResult.replace("independent", "withdrawn")],
      [paperResult.replace("12-15", "12-16")],
      [paper.replace("12-15", "12-01")],
    ]) {
      assert.match(await run(...rows), /Attempt/);
      assert.equal(await advice.count(), 0, rows.join("\n"));
    }
    await run(paper);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const late = paper.replace("15T23:59:59.999", "16T00:00:00.000");
    const text = await run(late);
    assert.match(text, /Attempt 1/);
    assert.doesNotMatch(text, /Paper result|Correct without help/);
    assert.match(await run(paper.replace("15T", "01T").replace("independent", "assisted")), /Correct with help · Recorded in the earlier period/);
    assert.match(await run(paper.replace("independent", "retry")), /Method needs more work/);
    const withdrawn = paper.replace("independent", "withdrawn");
    assert.match(await run(withdrawn), /Result withdrawn/);
    assert.equal(await run(paper, withdrawn), "");
    assert.match(await at("message").innerText(), /Conflicting/);
    for (const bad of [
      late.replace("independent", "constructor"), paper.replace("12-15", "11-30"),
      paper.replace(".999Z", "Z"), paper.replace("paper.v1", "other"), paper + "\t1",
    ]) {
      assert.equal(await run(bad), "");
      assert.match(await at("message").innerText(), /Check row 1/);
    }
    assert.equal(await run(paper.replace("A_12", "B")), "");
    assert.match(await at("message").innerText(), /review key/i);
    await run(paper);
    await panel.locator('button[type="reset"]').click();
    assert.equal(await at("list").innerText(), "");
    assert.equal(await manual.inputValue(), "G-CO.C.11 U D");
    assert.equal(await page.locator("#standard-summary").innerText(), "");
  }
});

test("compare dated IM1 steps with current IM2 errors only for the reviewed operation", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 845 } });
  page.setDefaultTimeout(3500);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const db = JSON.parse(await page.textContent("#data"));
  const start = "2026-12-01T10:00:00.000Z";
  const step = "2026-12-02T10:00:00.000Z";
  const next = "2026-12-03T10:00:00.000Z";
  const end = "2026-12-04T10:00:00.000Z";
  const key = page.locator("#review-key");
  const check = page.locator("#checkpoint-accounts");
  const matches = page.locator("[data-im1-context]");
  const run = async (course, lines, alias = "C_1", day = "15") => {
    const panel = page.locator("#" + course + "-review");
    if (!(await panel.evaluate((node) => node.open))) await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-12-01");
    await page.fill("#" + course + "-current", "2026-12-" + day);
    await page.fill("#" + course + "-evidence", lines.map((s) => (alias ? "@" + alias + "\t" : "") + s).join("\n"));
    await panel.locator('button[type="submit"]').click();
    return page.innerText("#" + course + "-message");
  };
  const earlier = "IM1\t" + start + "\tmodule-9-lesson-4\t1\tgeneral\tassisted\tnone";
  const dated = earlier + "\t" + step + "," + next + "\t-";
  const error = "IM2\t" + end + "\tmodule-6-lesson-1\t1\t0\tgeneral\tnone\tnone";
  await key.fill("C_1");
  // Show the question for direct entry with no IM1 history and no follow-up answer.
  await run("im2", [error.replace("module-6-lesson-1", "module-6-lesson-2")]);
  const checkOnly = page.locator("#im2-list [data-step]");
  assert.match(await checkOnly.innerText(), /A triangle has a base of 7 cm/);
  assert.match(await checkOnly.innerText(), /Ask for the earlier step/);
  assert.equal(await matches.count(), 0);
  assert.equal(await check.isVisible(), false);
  assert.equal(await page.innerText("#standard-summary"), "");
  // The two graph rows match, but reading x is not evidence for reading y.
  await run("im2", [error.replace("module-6-lesson-1", "module-8-lesson-1")]);
  await run("im1", [dated.replace("module-9-lesson-4", "module-3-lesson-5")]);
  await check.check();
  assert.equal(await matches.count(), 0, "Do not compare an input with an output");
  // The actual output question is a current IM1 lesson step with no earlier referral.
  await run("im1", [dated.replace("module-9-lesson-4", "module-3-lesson-1")]);
  await check.check();
  assert.equal(await matches.count(), 1, "Compare the output questions");
  assert.match(await matches.innerText(), /IM1 3.1.*The ordered pair.*output/s);
  assert.equal(await matches.locator("a").count(), 0);
  assert.equal(await page.innerText("#standard-summary"), "");
  await run("im2", [error]);
  await run("im1", [dated, dated]);
  assert.equal(await matches.count(), 0);
  assert.ok(await check.isVisible());
  await check.check();
  assert.match(await matches.innerText(), /IM1 9.4.*Attempt 1.*Average the squared deviations.*Correct after a hint/s);
  assert.match(await matches.innerText(), /2026-12-03T10/);
  assert.match(await matches.locator("..").innerText(), /Average the parallel bases/);
  assert.match(await matches.innerText(), /The squared deviations for a population/);
  assert.match(await matches.locator("..").innerText(), /Two boards are 7 cm and 15 cm long/);
  assert.match(await matches.innerText(), /arithmetic mean/);
  assert.match(await matches.innerText(), /no automatic credit/i);
  assert.equal(await matches.locator("li").count(), 1);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await check.uncheck();
  assert.equal(await matches.count(), 0);
  const future = "2026-12-16T00:00:00.000Z";
  const laterPractice = "IM1\t" + future + "\tmodule-9-lesson-4\t3\tcorrect\tnone\tnone";
  const third = laterPractice.replace(future, "2026-12-06T00:00:00.000Z");
  const second = laterPractice.replace(future, "2026-12-03T12:00:00.000Z").replace("\t3\t", "\t2\t");
  await run("im1", [third, dated]);
  await check.check();
  assert.equal(await matches.count(), 0, "The missing second attempt could precede the IM2 error");
  assert.match(await page.innerText("#im1-list"), /Attempt 1.*Correct after a hint.*Attempt 3.*Correct\./s);
  const priorThird = third.replace("12-06", "11-30");
  await run("im1", [priorThird, dated, priorThird.replace("11-30", "11-29").replace("\t3\t", "\t1\t")]);
  await check.check();
  assert.equal(await matches.count(), 0, "A new assignment does not fill an earlier gap for cross-course comparisons");
  await run("im1", [third, dated, second]);
  await check.check();
  assert.equal(await matches.count(), 1, "The second attempt completes the history");
  const repeated = second.replace("12:00:00","13:00:00");
  for (const rows of [[dated, second, repeated], [dated, second, third.replace("12-06","12-03").replace("00:00:00","12:30:00"), repeated],
    [dated, second, laterPractice.replace("\t3\t","\t2\t")]]) {
    await run("im1", rows);
    await check.check();
    assert.equal(await matches.count(),0,"A missing assignment start can hide earlier help");
    assert.match(await page.innerText("#im1-list"), /Missing attempt/);
  }
  await run("im1",[dated, second, repeated.replace("13:00:00","12:30:00").replace("\t2\t","\t1\t"), repeated]);
  await check.check();
  assert.equal(await matches.count(),1,"A complete second assignment is valid");
  await run("im1",[dated,second.replace("12-03","12-05"), repeated.replace("12-03","12-05")]);
  await check.check();
  assert.equal(await matches.count(),1,"A repeat after the error does not obscure the earlier history");
  await run("im1", [dated, third.replace("\t3\t", "\t1\t")]);
  await check.check();
  assert.equal(await matches.count(), 1, "An assignment restart does not imply a missing attempt");
  await run("im1", [dated, second.replace("12-03", "12-05"), third.replace("\t3\t", "\t4\t")]);
  await check.check();
  assert.equal(await matches.count(), 1, "A gap after the IM2 error does not affect earlier evidence");
  const fourth = laterPractice.replace("\t3\t", "\t4\t");
  await run("im1", [fourth, dated, second.replace("12-03", "12-05")]);
  await check.check();
  assert.equal(await matches.count(), 1, "Moving attempt 4 past the cutoff cannot hide attempt 1");
  assert.match(await matches.innerText(), /Attempt 1.*Correct after a hint/s);
  assert.doesNotMatch(await matches.innerText(), /Attempt [24]|2026-12-(05|16)/);
  assert.match(await page.innerText("#im1-list"), /Missing attempt.*error occurred before the gap/i);
  assert.doesNotMatch(await page.innerText("#im1-list"), /Attempt 4|2026-12-16/);
  assert.equal(await page.locator("#im1-list [data-step], #im1-list a[href^='#confirm-']").count(), 0);
  await run("im1", [laterPractice, dated]);
  await check.check();
  assert.equal(await matches.count(), 0);
  assert.match(await page.innerText("#im1-list"), /Missing attempt/i);
  assert.match(await page.innerText("#im1-list"), /Correct after a hint/);
  assert.equal(await page.locator("#im1-list [data-step], #im1-list a[href^='#confirm-']").count(), 0);
  await run("im1", [dated, laterPractice.replace("\t3\t", "\t1\t")]);
  await check.check();
  assert.equal(await matches.count(), 1, "A new assignment can restart at attempt 1");
  const laterCheckpoint = "IM2\t" + future + "\tmodule-6-lesson-1\t3\t1";
  await run("im2", [laterCheckpoint, error]);
  await check.check();
  assert.equal(await matches.count(), 0);
  assert.match(await page.innerText("#im2-list"), /Missing attempt/i);
  assert.equal(await checkOnly.count(), 0);
  await run("im2", [laterCheckpoint, error, laterCheckpoint.replace("\t3\t", "\t2\t")]);
  await check.check();
  assert.equal(await matches.count(), 1, "The first attempt after the cutoff is adjacent");
  assert.doesNotMatch(await page.innerText("#im2-list"), /Missing attempt/i);
  await run("im1", [dated.replace(next, end)]);
  await check.check();
  assert.match(await matches.innerText(), /Incorrect, hint given/);
  assert.doesNotMatch(await matches.innerText(), /Correct after a hint/);
  for (const row of [earlier, dated.replace(step, end).replace(next, end),
    dated.replace("general", "specific"), earlier.replace("assisted", "none"),
    earlier.replace("general\tassisted", "correct\tnone") + "\tpaper.v1\t" + step + "\tindependent"]) {
    assert.match(await run("im1", [row]), /1 attempt/);
    assert.equal(await check.isChecked(), false);
    await check.check();
    assert.equal(await matches.count(), 0);
  }
  await run("im1", [dated]);
  for (const rows of [[error.replace("general", "specific")], [error.replace(end, start)],
    [error, "IM2\t2026-12-07T00:00:00.000Z\tmodule-6-lesson-1\t2\t1"]]) {
    await run("im2", rows);
    await check.check();
    assert.equal(await matches.count(), 0);
  }
  // A new miss on the earlier step reopens the comparison. Keep the original checkpoint date.
  const oldError = error.replace(end, "2026-12-01T22:00:00.000Z");
  const delayed = oldError.replace("general\tnone\tnone", "general\thint\tnone\t" + end + "\t-");
  const prior = dated.replace(step, "2026-12-01T11:00:00.000Z").replace(next, "2026-12-01T12:00:00.000Z");
  await run("im1", [prior]);
  await run("im2", [delayed]);
  await check.check();
  assert.equal(await matches.count(), 1, "Use earlier IM1 work for a current miss on the IM2 step");
  for (const line of [oldError, delayed.replace("hint", "correct"),
    delayed.replace("hint\tnone", "correct\thint").replace(end + "\t-", "2026-12-01T23:00:00.000Z\t" + end),
    delayed.replace("hint\tnone", "assisted\tnone").replace(end, "2026-12-01T23:00:00.000Z," + end)]) {
    await run("im2", [line]);
    await check.check();
    assert.equal(await matches.count(), 0, "Do not report a new error on the step");
  }
  await run("im1", [dated]);
  await run("im2", [delayed]);
  await check.check();
  assert.equal(await matches.count(), 0, "Do not backdate later IM1 work");
  await run("im2", [error], "C_1", "13");
  assert.equal(await check.isVisible(), false);
  assert.match(await page.innerText("#checkpoint-message"), /same two cutoff/);
  assert.match(await run("im2", [error], "c_1"), /review key/);
  assert.equal(await check.isVisible(), false);
  // A local squared-distance question can share a method without a skill referral.
  const priorLength = dated.replace("module-9-lesson-4", "module-14-lesson-7").replace("general", "specific");
  const distance = error.replace("module-6-lesson-1", "module-4-lesson-3").replace("general", "specific");
  await run("im1", [priorLength]);
  await run("im2", [distance]);
  assert.equal(await matches.count(), 0);
  await check.check();
  assert.match(await matches.innerText(), /positive square root.*PQ² = 225.*Correct after a hint/s);
  assert.match(await matches.innerText(), /does not establish a prerequisite or determine placement.*no automatic credit/s);
  assert.equal(await checkOnly.locator("[data-step-check]").count(), 0);
  await run("im1", [priorLength.replace(step, end).replace(next, end)]);
  await check.check();
  assert.equal(await matches.count(), 0, "The prior step must predate the checkpoint");
  await run("im1", [priorLength], "C_1", "13");
  assert.equal(await check.isVisible(), false);
  assert.match(await run("im2", [distance], "c_1"), /review key/);
  assert.equal(await check.isVisible(), false);
  const groups = { specific: "Specific check", general: "General check", outer: "Outer check", root: "Root check", equation: "Equation check" };
  const lines = { IM1: [], IM2: [] };
  // Supply every dated IM1 step, including the ones on the same row with a different operation.
  const load = (path) => JSON.parse(readFileSync(new URL("../../../apps/" + path, import.meta.url), "utf8"));
  const im1 = load("integrated-math-1/curriculum/lesson-practice.json");
  const im2 = load("integrated-math-2/curriculum/checkpoint-review.json");
  // A checkpoint can supply relevant earlier work even if IM1 never assigned a follow-up.
  const im1Checkpoint = (lesson, time = start, score = "correct\tnone\tnone", n = 1) =>
    ["IM1", time, "module-" + lesson.replace(".", "-lesson-"), n, score].join("\t");
  const im2Miss = (lesson) => error.replace("module-6-lesson-1", "module-" + lesson.replace(".", "-lesson-"));
  const context = page.locator("[data-im1-checkpoint]");
  const cases = {
    "8.2": ["3.4"], "9.1": ["2.3"], "9.2": ["2.5"], "9.3": ["4.2"],
    "9.4": ["7.1"], "9.5": ["7.2","7.3"], "9.9": ["2.5"],
  };
  const links = [...new Set(Object.values(cases).flat())];
  await run("im1", links.map((id) => im1Checkpoint(id)));
  await run("im2", [...Object.keys(cases), "9.6", "9.7", "9.8"].map(im2Miss));
  assert.equal(await context.count(), 0);
  await check.check();
  assert.equal(await context.count(), 7);
  for (const [id, earlier] of Object.entries(cases)) {
    const block = page.locator('[data-im1-checkpoint="' + id + '"]');
    assert.equal(await block.locator("li").count(), earlier.length);
    assert.match(await block.innerText(), /no automatic credit/i);
    for (const name of earlier) {
      const item = im1["module-" + name.replace(".", "-lesson-")];
      assert.ok((await block.innerText()).includes(item.checkpoint.prompt));
      assert.match(await block.innerText(), /Checkpoint.*Attempt 1 · Correct/s);
    }
  }
  assert.match(await page.locator('[data-im1-checkpoint="9.2"]').innerText(), /smaller.*larger/is);
  assert.match(await page.locator('[data-im1-checkpoint="9.5"]').innerText(), /substitution.*elimination/is);
  await check.uncheck();
  assert.equal(await context.count(), 0);
  const late = "2026-12-06T10:00:00.000Z";
  const retry = "specific\tcorrect\tassisted\t" + step + "\t" + next + "," + late;
  await run("im1", links.map((id) => im1Checkpoint(id, start, retry)));
  await check.check();
  for (const [id, earlier] of Object.entries(cases)) {
    const block = page.locator('[data-im1-checkpoint="' + id + '"]');
    for (const name of earlier) {
      const item = im1["module-" + name.replace(".", "-lesson-")];
      assert.ok((await block.innerText()).includes(item.review.retry.prompt));
    }
    assert.match(await block.innerText(), /Not correct yet.*Retry problem.*Incorrect, hint given/s);
    assert.doesNotMatch(await block.innerText(), /Correct after a hint|2026-12-06/);
  }
  await run("im2", [im2Miss("9.3").replace(end, "2026-12-07T10:00:00.000Z")]);
  await check.check();
  assert.match(await context.innerText(), /Correct after a hint/);
  // A y-value in place of x calls for a separate check of substitution.
  const substitution = im2Miss("9.5").replace("general", "equation");
  await run("im1", ["7.2", "7.3"].map(id => im1Checkpoint(id)));
  await run("im2", [substitution]);
  assert.equal(await checkOnly.count(), 1);
  assert.equal(await checkOnly.locator("q[data-follow-up]").textContent(),
    im2["module-9-lesson-5"].equation.prompt);
  assert.equal(await checkOnly.locator('a[href="#skills-246"]').count(), 1);
  assert.match(await checkOnly.innerText(), /IM2 9.5 · Solve a system by substitution/);
  assert.doesNotMatch(await page.innerText("#im2-list"), /variables on both sides/);
  await check.check();
  assert.equal(await context.locator("li").count(), 1);
  assert.match(await context.innerText(), /IM1 7\.2.*substitution.*requested variable/is);
  assert.doesNotMatch(await context.innerText(), /IM1 7\.3/);
  await run("im2", [im2Miss("9.5").replace("general", "specific")]);
  await check.check();
  assert.equal(await context.locator("li").count(), 1);
  assert.match(await context.innerText(), /IM1 7\.3.*3x.*12/s);
  assert.doesNotMatch(await context.innerText(), /IM1 7\.2/);
  await run("im2", [substitution, ["IM2", late, "module-9-lesson-5", 2, 1].join("\t")]);
  await check.check();
  assert.equal(await context.count(), 0);
  assert.equal(await checkOnly.count(), 0);
  // A checkpoint can also test a single earlier method. Keep the other error path separate.
  for (const [target, kind, earlier, method] of [
    ["1.1", "equation", "2.4", /both sides.*perpendicular bisector/is],
    ["5.5", "equation", "2.4", /both sides.*tangent/is],
    ["9.1", "general", "1.4", /constant term.*sign/i],
    ["9.6", "general", "6.5", /boundary.*included/i],
    ["9.8", "specific", "7.3", /elimination.*substitut/i],
    ["9.9", "general", "4.7", /vertex.*intersections/i],
    ["12.7", "general", "7.2", /substitution.*parabola/i],
    ["12.8", "specific", "7.4", /both sides.*eliminate.*leading coefficient/is],
  ]) {
    const item = im1["module-" + earlier.replace(".", "-lesson-")];
    const miss = im2Miss(target).replace("general", kind);
    const guide = im2["module-" + target.replace(".", "-lesson-")];
    await run("im1", ["1.4", "2.4", "4.7", "6.5", "7.2", "7.3", "7.4"].map((id) => im1Checkpoint(id)));
    await run("im2", [miss]);
    assert.equal(await checkOnly.count(), 1, target);
    const selected = kind === "general" ? guide : guide[kind];
    assert.equal(selected.source, "Integrated Math 1, Lesson " + earlier);
    assert.equal(await checkOnly.locator("q[data-follow-up]").textContent(), (selected.step ?? selected).prompt);
    if (kind === "equation") assert.equal(await checkOnly.locator('a[href="#skills-19"]').count(), 1);
    await check.check();
    const block = page.locator('[data-im1-checkpoint="' + target + '"]');
    assert.equal(await block.count(), 1, "Missing earlier checkpoint on " + target + " " + kind);
    assert.equal(await block.locator("li").count(), 1);
    assert.ok((await block.innerText()).includes(item.checkpoint.prompt));
    assert.match(await block.innerText(), method);
    assert.match(await block.innerText(), /no automatic credit/i);
    await run("im1", [im1Checkpoint(earlier, start, retry)]);
    await check.check();
    assert.ok((await block.innerText()).includes(item.review.retry.prompt));
    assert.match(await block.innerText(), /Incorrect, hint given/);
    assert.doesNotMatch(await block.innerText(), /Correct after a hint|2026-12-06/);
    await run("im2", [miss.replace(kind, kind === "specific" ? "general" : "specific")]);
    await check.check();
    assert.equal(await context.count(), 0, "Different error on " + target);
    if (kind === "equation") {
      await run("im2", [im2Miss(target)]);
      await check.check();
      assert.equal(await context.count(), 0, "Do not reinterpret an old general check");
      await run("im2", [im2Miss("1.2").replace("general", "equation")]);
      assert.equal(await checkOnly.count(), 0, "Reject unknown equation checks");
    }
    await run("im2", [miss, ["IM2", late, "module-" + target.replace(".", "-lesson-"), 2, 1].join("\t")]);
    await check.check();
    assert.equal(await context.count(), 0, "Correction on " + target);
    await run("im1", [im1Checkpoint(earlier, late)]);
    await run("im2", [miss]);
    await check.check();
    assert.equal(await context.count(), 0, "Later work on " + earlier);
  }
  await run("im2", [im2Miss("9.3")]);
  for (const answer of [im1Checkpoint("4.2",end),im1Checkpoint("4.2",late),im1Checkpoint("4.2",start,"correct\tnone\tnone",2)]) {
    await run("im1", [answer]);
    await check.check();
    assert.equal(await context.count(), 0);
  }
  await run("im1", [im1Checkpoint("4.2")]);
  await run("im2", [im2Miss("9.3"), "IM2\t" + late + "\tmodule-9-lesson-3\t2\t1"]);
  await check.check();
  assert.equal(await context.count(), 0);
  assert.equal(await page.innerText("#standard-summary"), "");
  const source = (data, code) => {
    const slug = "module-" + code.slice(0, -1).replace(".", "-lesson-");
    const review = data === im1 ? data[slug].review : data[slug];
    if (code.endsWith("e")) return review.equation;
    if (code.endsWith("r")) return review.root;
    return code.endsWith("s") ? review.specific : code.endsWith("o") ? review.outer : review.step;
  };
  const graph = new Map();
  const pairs = new Set();
  const targets = new Set();
  const previous = new Set();
  let sameRow = 0, localStep = 0, localPairs = 0;
  const localTargets = new Set();
  for (const [kind, name] of Object.entries(groups)) {
    for (const course of ["IM1", "IM2"]) {
      const rows = [];
      for (const lesson of db.lessons.filter((l) => l.Lesson.startsWith(course + "."))) {
        if (!lesson[name]) continue;
        const id = lesson[name + " skill rows"];
        graph.set(lesson.Lesson + kind[0], id);
        const slug = "module-" + lesson.Lesson.slice(4).replace(".", "-lesson-");
        if (course === "IM1") {
          const [at, ordinal, answered] = kind === "specific" ? [start, 1, step] : [next, 2, "2026-12-03T11:00:00.000Z"];
          lines.IM1.push([course, at, slug, ordinal, kind, "correct", "none", answered, "-"].join("\t"));
        } else {
          rows.push([course, end, slug, 1, 0, kind, "none", "none"].join("\t"));
        }
      }
      if (course === "IM2") lines.IM2.push(rows);
    }
  }
  await run("im1", lines.IM1);
  for (const rows of lines.IM2) {
    await run("im2", rows);
    await check.check();
    const repeated = matches.locator('[data-im1-step="4.2g"]');
    if (rows[0].includes("equation")) {
      const step = page.locator('[data-im1-context="9.5e"]');
      assert.equal(await step.locator('[data-im1-step="7.2s"]').count(), 1);
      assert.match(await step.innerText(), /recover x.*given value.*expression/i);
      assert.equal(await context.count(), 3);
      assert.equal(await matches.count(), 4, "Three earlier checkpoints and one matching follow-up");
    } else if (rows[0].includes("root")) {
      const length = page.locator('[data-im1-context="4.2r"]');
      assert.equal(await length.count(), 1);
      assert.match(await length.innerText(), /positive square root.*different number.*PQ² = 225/s);
      assert.equal(await matches.count(), 1, "Do not compare the choice of a quadratic root to a length");
    } else if (rows[0].includes("outer")) {
      const step = page.locator('[data-im1-context="12.9o"]');
      assert.equal(await step.count(), 1);
      assert.match(await step.innerText(), /outer function.*11 − 2t/s);
      assert.equal(await step.locator('[data-im1-step="3.2g"]').count(), 0);
    } else if (rows[0].includes("general")) {
      const horizontal = page.locator('[data-im1-context="4.3g"]');
      assert.match(await horizontal.innerText(), /same x-coordinates.*different numbers/s);
      assert.equal(await repeated.count(), 2);
      for (const target of ["3.2g", "3.4g", "3.6g"]) {
        const factor = page.locator(`[data-im1-context="${target}"]`);
        assert.equal(await factor.count(), 1, target);
        assert.match(await factor.innerText(), /new length by the original length.*enlargement.*reduction/s);
        for (const code of ["2.6g", "8.1g"])
          assert.equal(await factor.locator(`[data-im1-step="${code}"]`).count(), 1, target + "/" + code);
      }
      assert.match(await page.locator('[data-im1-context="1.5g"]').innerText(), /coefficient.*variable/);
      const chord = page.locator('[data-im1-context="5.3g"]');
      assert.equal(await chord.locator('[data-im1-step="12.10s"]').count(), 1);
      assert.match(await chord.innerText(), /missing leg.*positive square root.*half the chord/s);
      assert.match(await page.locator('[data-im1-context="2.5g"]').innerText(), /Halve.*bisect.*does not prove/s);
      assert.match(await page.locator('[data-im1-context="4.2g"]').innerText(), /Add the squares.*squared length/s);
      const halves = page.locator('[data-im1-context="2.3g"]');
      assert.equal(await halves.locator('[data-im1-step="2.7s"]').count(), 1);
      assert.match(await halves.innerText(), /half of 26 cm.*different length/s);
    } else {
      assert.match(await page.locator('[data-im1-context="9.2s"]').innerText(), /right endpoint.*whole interval/s);
      assert.doesNotMatch(await page.locator('[data-im1-context="2.5s"]').innerText(), /half of 26 cm/);
      assert.match(await page.locator('[data-im1-context="3.6s"]').innerText(), /ratios are 9.*different ratio/s);
      assert.match(await page.locator('[data-im1-context="11.7s"]').innerText(), /constant term is negative.*square root of 144/s);
      assert.match(await page.locator('[data-im1-context="12.9s"]').innerText(), /inner function.*order.*outer/s);
    }
    const results = await page.locator("[data-step] [data-im1-context]").evaluateAll((sections) => sections.map((section) => ({
      target: section.dataset.im1Context,
      question: section.closest("[data-step]").querySelector("q[data-follow-up]").textContent,
      title: section.closest("article").querySelector("h4").textContent,
      items: Array.from(section.querySelectorAll("li"), (li) => [
        li.dataset.im1Step, li.querySelector("q").textContent, li.textContent, li.closest("ul").previousElementSibling.textContent,
      ]),
    })));
    for (const { target, question, title, items } of results) {
      assert.ok(title.startsWith("IM2 " + target.slice(0, -1) + " · "), title);
      assert.equal(source(im2, target).prompt, question, target);
      targets.add(target);
      for (const [code, prompt, text, guidance] of items) {
        const pair = target + "/" + code;
        assert.ok(!pairs.has(pair), pair);
        if (pair==="9.3s/3.3g") assert.match(guidance,/20 ÷ 4.*different.*18 ÷ 3/s);
        else if (target==="9.3s") assert.doesNotMatch(guidance,/20 ÷ 4/);
        if (pair==="9.4s/7.1s") assert.match(guidance,/same input.*−6.*\(−8, 5\)/s);
        else if (target==="9.4s") assert.doesNotMatch(guidance,/same input.*−6/s);
        pairs.add(pair);
        previous.add(code);
        assert.equal(source(im1, code).prompt, prompt, pair);
        assert.ok(text.includes("IM1 " + code.slice(0, -1) + " · Attempt"), pair);
        const a = graph.get("IM1." + code);
        const b = graph.get("IM2." + target);
        if (!b) {
          localPairs++;
          localTargets.add(target);
        } else if (!a) localStep++;
        else if (a === b) sameRow++;
      }
    }
    for (const width of [360, 390, 1366]) {
      await page.setViewportSize({ width, height: 845 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  for (const pair of ["1.5g/3.2g", "12.9s/3.2g", "3.6s/8.3s", "11.7s/14.7s", "11.7s/8.3g", "11.7s/9.4s"])
    assert.ok(pairs.has(pair), pair);
  for (const pair of ["11.7s/3.2g", "1.5g/9.4s", "12.9s/14.7s"])
    assert.ok(!pairs.has(pair), pair);
  assert.ok(pairs.has("12.9o/3.2s"));
  assert.ok(pairs.has("9.2s/6.4s"), "Compare the right endpoint of the distance interval");
  assert.ok(!pairs.has("9.2s/6.4g"), "The left endpoint does not test the same signed change");
  assert.ok(pairs.has("9.5e/7.2s"));
  assert.ok(!pairs.has("9.5e/7.3s"));
  assert.equal(pairs.size, 197);
  assert.equal(localStep, 43);
  // IM1 row 4 checks substitution. IM2 row 32 checks evaluation of a function.
  assert.notEqual(graph.get("IM1.3.2s"), graph.get("IM2.12.9o"));
  assert.equal(sameRow, 66);
  assert.equal(localPairs, 33);
  assert.equal(localTargets.size, 15);
  assert.equal(targets.size, 93);
  assert.equal(previous.size, 96);
  for (const target of ["2.4s", "4.1g", "4.2r", "4.3s", "5.7g", "5.7s", "10.5s", "11.7g", "12.3s"]) {
    for (const code of ["14.7s", "8.3g", "9.4s"]) assert.ok(pairs.has(target + "/" + code), target);
    assert.ok(!pairs.has(target + "/3.2g"), "Squaring is not extracting a root");
  }
  for (const pair of ["2.5g/11.7g", "2.6s/2.7s", "3.6s/8.3g", "4.2g/14.7g",
    "5.2g/13.6s", "5.3s/11.1s", "6.4s/11.6s", "6.6s/11.5s", "6.7s/11.7g",
    "6.7g/3.2g", "6.7s/3.2g", "12.5s/3.2g"]) assert.ok(pairs.has(pair), pair);
  for (const pair of ["4.2g/14.7s", "5.3g/14.5g", "6.6g/11.5s", "6.7s/14.7s",
    "10.4g/14.7s", "10.5g/14.7s", "12.5g/3.2g"]) assert.ok(!pairs.has(pair), pair);
  for (const pair of ["4.3g/4.2g", "8.2g/3.4g", "12.8s/7.4s", "1.1s/14.5s", "3.5s/12.5g", "6.5g/11.4g", "8.2s/3.4s",
    "8.5g/5.1g", "9.5s/7.3s", "10.6s/2.4g", "12.9g/3.2g"]) assert.ok(pairs.has(pair), pair);
  for (const pair of ["6.6g/11.6g", "1.3s/10.3s", "8.1g/3.5g", "8.2s/4.3g",
    "9.6s/7.5s", "12.3g/3.4s", "12.6g/5.1g", "5.3s/11.7g"]) assert.ok(!pairs.has(pair), pair);
  assert.equal(await page.innerText("#standard-summary"), "");
  await page.locator('#im1-review button[type="reset"]').click();
  assert.equal(await matches.count(), 0);
  assert.equal(await check.isVisible(), false);
  await page.click("#clear-student");
  await run("im1", [dated], "");
  await run("im2", [error], "");
  assert.equal(await check.isVisible(), false);
});

test("offer independent work when no earlier lesson or prior course covers the full prerequisite", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 810 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#prerequisites-690-8");
  const pairs = await page.evaluate(() => prerequisiteLinks.map(([a, b,,status]) => {
    const source = db.skills[a - 1];
    const first = source["First lesson"], target = db.skills[b - 1]["First lesson"];
    const cross = first.split(".")[0] !== target.split(".")[0];
    const index = name => db.lessons.findIndex(row => row.Lesson === name);
    const prior = source["All lessons and evidence status"].split(" | ").some(entry => {
      const [lesson,scope] = entry.split(" ");
      return scope === "direct" && index(lesson) < index(target) &&
        (!cross || lesson.split(".")[0] !== target.split(".")[0]);
    });
    const need = prior ? "" : cross ? "course" : first === target ? "same" : "partial";
    return [a, b, sharedIds.includes(String(a)) ? "shared" : "entry",need,status];
  }));
  const links = page.locator("#relation [data-independent-source]");
  const missing = [];
  const checks = new Map();
  const totals = {draft: {course:0,same:0,partial:0}, reviewed: {course:0,same:0,partial:0}};
  for (const [a, b, kind, need, status] of pairs) {
    await page.selectOption("#target", String(b));
    await page.selectOption("#component", String(a));
    assert.equal(await links.count(),Number(!!need),a + " → " + b);
    if (!need) continue;
    totals[status][need]++;
    if (need==="course") missing.push([a,b]);
    const hash = "#" + kind + "-" + a;
    assert.equal(await links.getAttribute("href"), hash);
    assert.equal(await links.getAttribute("target"), "_blank");
    const message = await page.innerText("#relation");
    const instruction = {course:/The graph lists no direct check in an earlier course/,
      same:/Both skills start in (?:IM[123]|APPC) \d+\.\d+\./,partial:/The graph lists no direct check in an earlier lesson/};
    assert.match(message, instruction[need]);
    assert.match(message,/Offer direct entry first/);
    assert.match(message,/A missing score does not show an error/);
    assert.doesNotMatch(await page.innerText("#sheet"), /The graph lists no direct check|Open independent work/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    checks.set(a,hash);
  }
  // Row 780 has partial work in IM2 and direct work in IM3. Its AP target can use the latter.
  assert.deepEqual(missing.sort((a,b) => a[1]-b[1]), [
    [218,658], [205,667], [8,690], [638,740], [708,755], [714,756], [32,774], [780,782],
    [675,783], [32,814], [868,878], [70,891], [141,898], [942,919], [32,983], [753,872],
  ].sort((a,b) => a[1]-b[1]));
  assert.deepEqual(totals,{draft:{course:14,same:38,partial:11},reviewed:{course:2,same:7,partial:6}});
  assert.equal(checks.size,57);
  assert.equal(checks.get(1005),"#entry-1005");
  for (const [a,hash] of checks) {
    await page.goto(url + hash);
    await page.reload();
    assert.equal(await page.inputValue("#target"), String(a));
    assert.equal(await page.inputValue("#component"), "entry");
    assert.equal(await page.locator(".key:visible").count(), 0);
    assert.ok((await page.innerText("#sheet")).length > 25);
  }
});

test("identify direct prerequisite work before a later target lesson", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 810 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#prerequisites-913-911");
  for (const [from, to, first, later, direct, status] of [
    [911, 913, "IM3 9.3", "APPC 3.3", "APPC 3.2", "Reviewed"],
    [464, 463, "IM1 11.7", "IM1 11.8", "IM1 11.7", "Reviewed"],
    [414, 407, "IM1 9.7", "IM2 7.8", "IM1 9.7", "Draft"],
    [415, 407, "IM1 9.7", "IM2 7.8", "IM1 9.7", "Draft"],
    [416, 408, "IM1 9.7", "IM2 7.8", "IM1 9.7", "Draft"],
    [417, 408, "IM1 9.7", "IM2 7.8", "IM1 9.7", "Draft"],
  ]) {
    await page.selectOption("#target", String(to));
    await page.selectOption("#component", String(from));
    const message = await page.innerText("#relation");
    assert.ok(message.includes(`${from} → ${to} · ${status}`), message);
    assert.ok(message.includes(`Both skills start in ${first}.`), message);
    assert.ok(message.includes(
      `For ${later}, check the student's independent work on skill ${from} in ${direct}.`,
    ), message);
    assert.match(message, /Offer direct entry first\. A missing score does not show an error\./);
    assert.equal(await page.locator("#relation [data-independent-source]").count(), 1);
    assert.doesNotMatch(await page.innerText("#sheet"), /Both skills start|independent work on skill/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  // IM3 7.4 covers only part of skill 879. APPC 1.8 teaches it with the target.
  await page.selectOption("#target", "880");
  await page.selectOption("#component", "879");
  assert.doesNotMatch(await page.innerText("#relation"), /For APPC 1\.8, check/);
});

test("match every cross-course teacher guide link to its first lessons and earlier worksheet", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const pairs = await page.evaluate(() => {
    const first = (n) => db.skills[n - 1]["First lesson"].replace(".", " ");
    return prerequisiteLinks
      .filter(([a,b]) => first(a).split(" ")[0] !== first(b).split(" ")[0])
      .map(([a,b,,status]) => [first(a), a, first(b), b, status]);
  });
  const guide = readFileSync(new URL("./hs-curricular-coherence-review.md", import.meta.url), "utf8");
  const section = guide.split("### Teacher guide to the 44 cross-course prerequisites")[1]?.split("\n### ")[0];
  assert.ok(section, "Missing the current teacher guide");
  const rows = section.split("\n").filter((line) => line.startsWith("| ["));
  assert.equal(rows.length, new Set(pairs.map(([, , , b]) => b)).size);
  assert.equal(section.match(/#prerequisites-\d+-\d+\)/g)?.length, pairs.length);
  for (const [source, earlier, target, id, status] of pairs) {
    const row = rows.find((s) => s.startsWith("| [" + target + " · " + id + "]("));
    const href = "../../../outputs/hs-curriculum-review.html#prerequisites-" + id;
    assert.ok(row?.includes("](" + href + ")"), target + " " + id);
    assert.equal(row.split("|")[3].trim().toLowerCase(), status);
    assert.ok(row.includes("[" + source + " · " + earlier + "](" + href + "-" + earlier + ")"), row);
  }
});

test("limit IM3 rate and lower-index checks to the matching missed steps", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  await page.getByText("Review IM3 work", { exact: true }).click();
  await page.fill("#im3-earlier", "2026-12-01");
  await page.fill("#im3-current", "2026-12-15");
  const credit = JSON.parse(
    readFileSync(
      new URL(
        "../../../apps/math/curriculum/im3/skill-graph/im3-independent-practice-credit.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const bank = JSON.parse(await page.locator("#im3-checks").textContent());
  const list = page.locator("#im3-review-list");
  const methods = list.locator("a[data-method]");
  async function review(task, parts) {
    const { code, scope, plus } = credit.standards[credit.assigned[task]][0];
    const max = bank[task][0];
    await page.fill(
      "#im3-evidence",
      [
        "2026-12-05T12:30:00.000Z", ...task.split("-"), 1, max - parts.length, max,
        code, scope, Number(Boolean(plus)), parts.join(","),
      ].join("\t"),
    );
    await page.getByRole("button", { name: "Review pasted evidence", exact: true }).click();
    assert.equal(await list.locator("a[data-im3-step]").count(), parts.length);
    assert.equal(await list.locator("option[value=M]").count(), 0);
  }
  // These two IM2 methods have independent worksheets and no prerequisite targets.
  await review("4.4-2", ["reflection", "vertical", "horizontal"]);
  assert.equal(await methods.count(), 2);
  for (const [id, questions] of [
    [646, ["(9, 3)", "(2, −6)", "(4, 16)"]],
    [647, ["(−2, 5)", "(8, 1)", "both shifts"]],
  ]) {
    const method = list.locator('a[data-method="4.4-2"][href$="-' + id + '"]');
    const [sheet] = await Promise.all([page.waitForEvent("popup"), method.click()]);
    await sheet.waitForLoadState();
    assert.equal(await sheet.locator("#target").count(), 1, sheet.url());
    for (const [index, stage] of ["entry", "return", "confirm"].entries()) {
      if (index) await sheet.selectOption("#component", stage);
      assert.equal(await sheet.inputValue("#target"), String(id));
      assert.equal(await sheet.inputValue("#component"), stage);
      assert.ok((await sheet.innerText("#return > p")).includes(questions[index]), stage);
      assert.equal(await sheet.locator(".key:visible, [data-check]").count(), 0);
    }
    await sheet.close();
  }
  for (const [task, fields, expected] of [
    ["4.6-1", ["independent-isolated","independent-candidate"], [15]],
    ["4.6-1", ["independent-squared","independent-candidate"], []],
    ["4.6-4", ["independent-candidate"], [17]],
    ["4.6-6", ["exact-intersection-x"], [19]],
    ["4.6-8", ["independent-isolated"], [15]],
    ["4.6-9", ["independent-squared","independent-candidate"], []],
    ["4.6-11", ["exact-intersection-x"], [19]],
    ["4.6-12", ["squared-equation","exact-intersection-x"], []],
    ["7.6-1", ["independent-4-candidates"], [15]],
    ["7.6-2", ["independent-9-candidate"], [19]],
    ["5.2-1", ["independent-5-solution"], [19]],
    ["5.2-1", ["independent-28-solution"], [19]],
    ["5.2-1", ["independent-5-rewrite","independent-5-solution"], []],
    ["5.2-1", ["independent-28-exponents","independent-28-solution"], []],
    ["5.2-1", ["independent-28-exponents","independent-5-solution"], [19]],
    ["7.6-3", ["independent-mixture-candidate"], [19]],
    ["7.6-3", ["independent-mixture-cleared-equation","independent-mixture-candidate"], []],
    ["7.6-3", ["independent-mixture-equation","independent-mixture-candidate"], []],
    ["7.6-3", ["independent-mixture-final-volume","independent-mixture-candidate"], []],
    ["7.6-3", ["independent-mixture-algebraic-exclusion","independent-mixture-candidate"], [19, 992]],
    ["7.6-2", ["independent-9-cleared-equation","independent-9-candidate"], []],
    ["4.4-5", ["curve", "center-x"], []],
    ["4.4-8", ["center-y"], [647]],
    ["4.4-9", ["curve", "center-y"], []],
    ["5.1-2", ["f-rule", "f-reflection", "g-horizontal"], [647]],
    ["5.1-7", ["scale", "vertical"], [646, 647]],
    ["5.3-2", ["independent-rule", "independent-scale"], []],
    ["7.3-4", ["graphReciprocalUpDown", "graphReciprocalCoefficient"], [646, 647]],
    ["7.3-4", ["graphReciprocalRule", "graphReciprocalLeftRight"], []],
    ["9.5-1", ["horizontal-factor"], [646, 918]],
    ["9.6-3", ["i3-phase", "i3-shift"], [647]],
  ]) {
    await review(task, fields);
    assert.deepEqual(await methods.evaluateAll((links) => links.map((a) => Number(a.hash.split("-").pop())).sort()), expected, task);
  }
  for (const [task, fields, advice] of [
    ["4.6-3", ["independent-candidate","independent-original-right"], /Check the candidate first/],
    ["4.6-8", ["independent-candidate","independent-check-left"], /Check the candidate first/],
    ["4.6-10", ["independent-candidate","independent-original-right"], /Check the candidate first/],
    ["4.6-10", ["independent-isolated","independent-candidate"], /Check the isolated square root first/],
    ["4.6-10", ["independent-extraneous","independent-set"], /Check the rejected candidate first/],
    ["4.6-3", ["independent-original-left","independent-extraneous"], /Check both sides of the original equation first/],
    ["4.6-3", ["independent-extraneous","independent-set"], /Check the rejected candidate first/],
    ["7.6-1", ["independent-4-check-left","independent-4-result"], /Check both sides of the original equation first/],
    ["7.6-2", ["independent-9-restrictions","independent-9-result"], /Check the original restrictions first/],
    ["7.6-2", ["independent-9-candidate","independent-9-check"], /Check the candidate first/],
    ["7.6-2", ["independent-9-check","independent-9-result"], /Check the original denominator first/],
    ["7.6-3", ["independent-mixture-start-active","independent-mixture-final-active"], /Check the two ingredient amounts first/],
    ["7.6-3", ["independent-mixture-added-active","independent-mixture-candidate"], /Check the two ingredient amounts first/],
    ["7.6-3", ["independent-mixture-final-volume","independent-mixture-algebraic-exclusion"], /Check the total volume first/],
    ["7.6-3", ["independent-mixture-candidate","independent-mixture-check"], /Check the candidate first/],
    ["7.6-3", ["independent-mixture-equation","independent-mixture-cleared-equation"], /Check the concentration equation first/],
  ]) {
    await review(task, fields);
    assert.match(await list.innerText(), advice, task);
  }
  await review("5.2-1", ["independent-5-solution", "independent-28-solution"]);
  assert.equal(await methods.count(), 1);
  assert.equal(await methods.getAttribute("href"), "#shared-19");
  const [linear] = await Promise.all([page.waitForEvent("popup"), methods.click()]);
  await linear.waitForLoadState();
  assert.ok((await linear.innerText("#return")).includes("Solve (3x − 2)/4 = (x + 3)/2."));
  assert.equal(await linear.inputValue("#target"), "19");
  assert.equal(await linear.locator(".key:visible").count(), 0);
  await linear.close();
  // A single question can check two different missed fields.
  await review("8.3-3", ["independent-8-class1-mean", "independent-8-class2-mean"]);
  assert.equal(await list.locator("[data-im3-probe]").count(), 1);
  for (const group of [1, 2]) {
    const link = list.locator('a[href="#im3-step-8.3-3.independent-8-class' + group + '-mean"]');
    assert.ok((await link.innerText()).includes("Class " + group));
  }
  const task = "4.1-4";
  const parts = Object.keys(bank[task][1]);
  await review(task, parts);
  assert.equal(await list.locator("[data-im3-probe]").count(), new Set(parts.map((id) =>
    JSON.stringify(bank[task][1][id]))).size);
  assert.equal(await list.locator("[data-im3-probe] details[open]").count(), 0);
  assert.equal(await list.locator("[data-im3-probe] a[data-im3-step]").count(), parts.length);
  for (const [task, unrelated, relevant, method] of [
    ["5.3-2", "independent-asymptote", ["independent-estimate", "independent-secant-setup", "independent-secant"], 741],
    ["5.4-9", "r-35", ["first-shift", "n-shift", "sum-shift", "shift-reason"], 987],
  ]) {
    await review(task, [unrelated]);
    assert.equal(await methods.count(), 0, task + " · " + unrelated);
    for (const part of relevant) {
      await review(task, [part]);
      assert.equal(await methods.getAttribute("href"), "#prerequisites-" + method);
    }
    await review(task, [unrelated, ...relevant]);
    assert.equal(await methods.count(), 1);
  }
});

test("open a matching IM3 method after one missed step and keep the assigned target", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  const examples = [
    ["4.4-5.center-x", 647, 785, /graph/i],
    ["4.4-9.center-y", 647, 785, /graph/i],
    ["5.1-2.g-reflection", 646, 272, /graph|point/i],
    ["5.1-2.g-rule", null, 272],
    ["5.3-2.independent-secant", 741, 272, /rate/i],
    ["5.3-3.substitution", 983, 291, /continuously/i],
    ["5.4-9.first-shift", 987, 798, /k =/],
    ["5.4-12.plot", 984, 299, /graph the first six terms/i],
    ["5.4-21.intervals", 985, 797, /every real common ratio/i],
    ["5.3-2.independent-asymptote", null, 272],
    ["5.4-9.r-35", null, 798],
  ];
  for (const [part, method, assigned, text] of examples) {
    await page.goto(url + "?part=" + part + "#im3-step-" + part);
    const practice = page.locator("[data-method-return]");
    assert.equal(await practice.count(), Number(!!method), part);
    if (method) {
      assert.equal(await practice.getAttribute("href"), "#return-" + method);
      const [sheet] = await Promise.all([page.waitForEvent("popup"), practice.click()]);
      await sheet.waitForLoadState();
      assert.equal(await sheet.inputValue("#target"), String(method));
      assert.equal(await sheet.inputValue("#component"), "return");
      assert.match(await sheet.innerText("#sheet article"), text);
      assert.equal(await sheet.locator(".key:visible").count(), 0);
      await sheet.close();
    }
    await page.click("#im3-return");
    assert.equal(await page.inputValue("#target"), String(assigned));
    assert.equal(await page.inputValue("#component"), "return");
  }
});

test("compare IM1 operations with current IM3 misses without an IM2 account", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const load = (name) => JSON.parse(readFileSync(new URL("../../../apps/" + name, import.meta.url), "utf8"));
  const credit = load("math/curriculum/im3/skill-graph/im3-independent-practice-credit.json");
  const questions = load("integrated-math-1/curriculum/lesson-practice.json");
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const start = "2026-12-01T10:00:00.000Z";
  const hint = "2026-12-02T10:00:00.000Z";
  const at = "2026-12-03T10:00:00.000Z";
  const later = "2026-12-04T10:00:00.000Z";
  const attempt = (task, fields, when = at, n = 1) => {
    const { code, scope, plus } = credit.standards[credit.assigned[task]][0];
    const max = bank[task][0];
    const row = [when, ...task.split("-"), n, max - fields.length, max, code, scope, Number(Boolean(plus))];
    if (fields.length) row.push(fields.join(","));
    return row.join("\t");
  };
  const show = async (course, lines, day = "15", key = "C_1") => {
    const panel = page.locator("#" + course + "-review");
    if (!(await panel.evaluate((node) => node.open))) await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-12-01");
    await page.fill("#" + course + "-current", "2026-12-" + day);
    await page.fill("#" + course + "-evidence", lines.map((line) => "@" + key + "\t" + line).join("\n"));
    await panel.locator('button[type="submit"]').click();
  };
  const check = page.locator("#im1-im3-accounts");
  const matches = page.locator("#im3-review-list [data-im1-context]");
  const slope = "IM1\t" + start + "\tmodule-4-lesson-2\t1\tspecific\tassisted\tnone\t" + hint + "," + later + "\t-";
  const error = attempt("1.1-5", ["average-rate"]);
  await page.fill("#review-key", "C_1");
  await show("im3", [error]);
  assert.equal(await matches.count(), 0);
  await show("im1", [slope, slope], "14");
  assert.match(await page.innerText("#im1-im3-message"), /same two cutoff dates for IM1 and IM3/);
  assert.ok(await check.isHidden());
  await show("im1", [slope, slope]);
  assert.equal(await matches.count(), 0);
  await check.check();
  assert.equal(await matches.count(), 1);
  assert.match(await matches.innerText(), /IM1 4.2.*Checkpoint.*Not correct yet.*Follow-up.*Incorrect, hint given/s);
  assert.doesNotMatch(await matches.innerText(), /Correct after a hint|2026-12-04/);
  assert.equal(await page.locator("#im3-review-list option[value=M]").count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await show("im3", [
    attempt("1.1-5", ["left-output", "average-rate"]),
    attempt("1.1-4", ["average-rate"]).replace("\t2\t3\t", "\t1\t3\t"),
    attempt("2.2-5", ["polyRate", "polyChange"]),
    attempt("2.2-10", ["polyRate", "polyElapsed"]),
  ]);
  assert.ok(!await check.isChecked());
  await check.check();
  assert.equal(await matches.count(), 0, "A missed or unreported input could explain the rate");
  await show("im3", [error, attempt("1.1-5", [], later, 2)]);
  await check.check();
  assert.equal(await matches.count(), 0);
  await show("im3", [error, attempt("1.1-5", [], later, 3)]);
  await check.check();
  assert.equal(await matches.count(), 0);
  await show("im3", [error]);
  for (const line of [
    slope.replace(start, at).split("\tspecific")[0]+"\tcorrect\tnone\tnone",
    slope.replace("module-4-lesson-2","module-9-lesson-4"),
    slope.replace("\t1\tspecific", "\t2\tspecific"),
  ]) {
    await show("im1", [line]);
    await check.check();
    assert.equal(await matches.count(), 0);
  }
  assert.match(bank["8.3-1"][1]["independent-2-standard-deviation"][1], /variance is 49/);
  for (const [task, prefix] of [["8.3-2","4"], ["8.3-3","8-class1"], ["8.3-3","8-class2"]]) {
    const field = "independent-" + prefix + "-standard-deviation";
    const [source, question, options, answer] = bank[task][1][field];
    assert.equal(source, "IM1 Lesson 9.4");
    assert.match(question, /Five scores.*squared deviations.*80.*population standard deviation/);
    assert.deepEqual(options, ["16.00", "4.00", "4.47"]);
    assert.match(answer, /^4\.00\. Divide by 5.*variance, 16.*√16.*sample standard deviation.*4\.47/);
    await show("im3", [attempt(task, [field])]);
    assert.ok((await page.innerText("#im3-review-list")).includes(question));
  }
  const variance = "IM1\t"+start+"\tmodule-9-lesson-4\t1\tgeneral\tcorrect\tnone";
  await show("im1", [variance]);
  await show("im3", [attempt("8.3-1", ["independent-2-variance"])]);
  await check.check();
  assert.equal(await matches.count(), 0, "Do not compare an undated variance check");
  await show("im1", [variance+"\t"+hint+"\t-"]);
  await check.check();
  assert.match(await matches.innerText(), /squared deviations.*Correct before a hint/s);
  await show("im3", [attempt("8.3-1", ["independent-2-standard-deviation"])]);
  await check.check();
  assert.equal(await matches.count(), 0, "Finding a square root is a different operation");
  await show("im1", [slope]);
  await show("im2", ["IM2\t"+start+"\tmodule-4-lesson-5\t1\t0"]);
  await show("im3", [error]);
  await check.check();
  await page.locator("#bridge-accounts").check();
  assert.equal(await matches.count(), 1);
  await page.getByRole("button", { name: "Clear IM2 review" }).click();
  assert.equal(await matches.count(), 1);
  await page.fill("#im1-evidence","");
  assert.equal(await matches.count(), 0);
  assert.ok(await check.isHidden());
  assert.equal(await page.innerText("#standard-summary"), "");
  const slopeRetry = questions["module-4-lesson-2"].review.retry.prompt;
  const datedRetry = ["IM1",start,"module-4-lesson-2",1,"general","correct","correct",hint,at].join("\t");
  await show("im1", [datedRetry]);
  await show("im3", [attempt("1.1-4", ["average-rate"]), attempt("1.1-5", ["average-rate"], later)]);
  await check.check();
  assert.equal(await matches.count(), 2);
  assert.ok(!(await matches.nth(0).innerText()).includes(slopeRetry), "Exclude same-time answers");
  assert.ok((await matches.nth(1).innerText()).includes(slopeRetry));
  assert.match(await matches.nth(1).innerText(), /Retry problem.*Correct before a hint.*2026-12-03/s);
  await show("im3", [attempt("1.1-4", ["left-output", "average-rate"], later)]);
  await check.check();
  assert.equal(await matches.count(), 0);
  const linear = ["IM1",start,"module-2-lesson-4",1,"correct","none","none"].join("\t");
  await show("im1", [linear]);
  for (const [part,other] of [[5,28],[28,5]]) {
    const prefix = "independent-" + part + "-";
    const solution = prefix + "solution";
    const showMiss = async (errors, incomplete = false) => {
      let result = attempt("5.2-1", errors);
      if (incomplete) result = result.replace("\t7\t8\t", "\t6\t8\t");
      await show("im3", [result]);
      await check.check();
    };
    await showMiss([solution]);
    assert.equal(await matches.count(), 1, "Only the linear equation remains for problem " + part);
    assert.ok((await matches.innerText()).includes(questions["module-2-lesson-4"].checkpoint.prompt));
    for (const input of ["rewrite", "exponents"]) {
      await showMiss([prefix + input, solution]);
      assert.equal(await matches.count(), 0, "Check the common base and exponent equation first");
      await showMiss(["independent-" + other + "-" + input, solution]);
      assert.equal(await matches.count(), 1, "Keep the two equations separate");
    }
    await showMiss([solution], true);
    assert.equal(await matches.count(), 0, "Missing fields cannot establish a correct setup");
  }
  await show("im3", [attempt("5.2-1", ["independent-5-solution"]),attempt("5.2-1", [], later, 2)]);
  await check.check();
  assert.equal(await matches.count(), 0, "Do not keep a corrected miss");
  const links = await page.evaluate(() => im1ToIm3);
  const pairs = new Set();
  for (const [lesson, kind, prompt, ids] of links) {
    const item = questions["module-"+lesson.replace(".", "-lesson-")];
    const source = kind === "checkpoint" ? item.checkpoint : kind === "general" ? item.review.step : item.review[kind];
    assert.equal(prompt, source.prompt);
    for (const id of ids) {
      const task = id.slice(0,id.lastIndexOf("."));
      assert.ok(credit.assigned[task] && bank[task][1][id.slice(task.length+1)], id);
      const pair = [lesson,kind,id].join("/");
      assert.ok(!pairs.has(pair));
      pairs.add(pair);
    }
  }
  for (const pair of ["2.4/specific/4.6-1.independent-isolated", "2.4/specific/4.6-4.independent-isolated",
    "2.4/specific/4.6-8.independent-isolated", "2.4/specific/4.6-9.independent-isolated",
    "2.4/checkpoint/4.6-11.exact-intersection-x", "2.4/checkpoint/4.6-12.exact-intersection-x",
    "4.2/general/2.2-10.polyElapsed", "10.6/general/2.2-11.polyChange", "4.2/specific/2.2-11.polyRate",
    "2.3/general/4.6-4.independent-candidate", "2.4/checkpoint/4.6-6.exact-intersection-x",
    "2.4/checkpoint/7.6-2.independent-9-candidate", "4.2/checkpoint/1.1-4.average-rate", "3.2/checkpoint/3.4-1.fnDirect",
    "3.2/checkpoint/3.4-4.fnDirect", "3.2/specific/3.4-4.fnInput",
    "8.5/general/5.4-6.intervals", "8.5/general/5.4-20.intervals", "8.5/general/5.4-21.intervals",
    "9.4/specific/8.3-1.independent-2-standard-deviation"])
    assert.ok(pairs.has(pair), pair);

  // Compare every supported operation at least once without using a course total.
  const studentsWork = [];
  const next = new Map();
  for (const [lesson, kind] of links) {
    if (kind === "retry") continue;
    const ordinal = (next.get(lesson) ?? 0) + 1;
    next.set(lesson, ordinal);
    const entry = kind === "checkpoint" ? "correct\tnone\tnone" : kind+"\tcorrect\tcorrect\t"+hint+"\t"+hint;
    studentsWork.push(["IM1",start,"module-"+lesson.replace(".", "-lesson-"),ordinal,entry].join("\t"));
  }
  await show("im1", studentsWork);
  const fields = new Map();
  for (const [, , prompt, ids] of links) {
    for (const id of ids) {
      const i = id.lastIndexOf(".");
      const task = id.slice(0, i);
      if (!fields.has(task)) fields.set(task, new Map());
      const part = id.slice(i+1);
      const taskFields = fields.get(task);
      taskFields.set(part, [...(taskFields.get(part) ?? []), prompt]);
    }
  }
  const seen = new Set();
  for (let i = 0; i < Math.max(...[...fields.values()].map((f) => f.size)); i++) {
    const rows = [];
    for (const [task, prompts] of fields) {
      const part = [...prompts.keys()][i];
      if (part) rows.push(attempt(task, [part]));
    }
    await show("im3", rows);
    await check.check();
    const displayed = await matches.evaluateAll((nodes) => nodes.map((node) =>
      [node.previousElementSibling.hash.slice("#im3-step-".length), node.textContent]));
    assert.equal(displayed.length, rows.length);
    for (const [id, text] of displayed) {
      const split = id.lastIndexOf(".");
      const prompts = fields.get(id.slice(0,split)).get(id.slice(split+1));
      for (const prompt of prompts) assert.ok(text.includes(prompt), id+" · "+prompt);
      seen.add(id);
    }
  }
  assert.equal(seen.size,53);
  await show("im3", [
    attempt("4.6-4", ["independent-radicand-equation","independent-candidate"]),
    attempt("4.6-6", ["squared-equation","exact-intersection-x"]),
    attempt("4.6-12", ["squared-equation","exact-intersection-x"]),
    attempt("7.6-2", ["independent-9-cleared-equation","independent-9-candidate"]),
  ]);
  await check.check();
  assert.equal(await matches.count(), 0, "Check the equation before the algebra");
  await show("im3", [
    attempt("8.3-1", ["independent-2-variance", "independent-2-standard-deviation"]),
    attempt("8.3-3", ["independent-8-class1-mean", "independent-8-class2-standard-deviation"]),
  ]);
  await check.check();
  assert.equal(await matches.count(), 2, "A different class has its own mean");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("compare earlier IM2 answers with only the reviewed IM3 operations", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 820 } });
  page.setDefaultTimeout(3000);
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const load = (name) => JSON.parse(readFileSync(new URL("../../../apps/" + name, import.meta.url), "utf8"));
  const credit = load("math/curriculum/im3/skill-graph/im3-independent-practice-credit.json");
  const questions = load("integrated-math-2/curriculum/questions.json");
  const steps = load("integrated-math-2/curriculum/checkpoint-review.json");
  const bank = JSON.parse(await page.textContent("#im3-checks"));
  const links = await page.evaluate(() => im2Comparisons);
  const pairs = new Set();
  const parts = new Set();
  for (const [lesson, kind, prompt, ids] of links) {
    const slug = "module-" + lesson.replace(".", "-lesson-");
    const source = kind === "checkpoint" ? questions[slug] :
      kind === "general" ? steps[slug].step : steps[slug][kind];
    assert.ok(["checkpoint", "specific", "general", "outer", "product", "retry"].includes(kind));
    assert.equal(prompt, source.prompt, lesson);
    for (const id of ids) {
      const task = id.slice(0, id.lastIndexOf("."));
      const field = id.slice(task.length + 1);
      const probe = bank[task]?.[1][field];
      assert.ok(probe && credit.assigned[task], id);
      if (kind === "checkpoint") assert.equal(probe[0], "IM2 Lesson " + lesson, id);
      const pair = [lesson, kind, id].join("/");
      assert.ok(!pairs.has(pair), pair);
      parts.add(id);
      pairs.add(pair);
    }
  }
  for (const pair of [
    "12.9/general/1.1-11.left-output",
    "12.9/general/1.1-12.left-output",
    "10.5/general/1.3-1.square-factor",
    "10.5/general/1.3-9.square-factor",
    "12.1/checkpoint/1.1-8.axis",
    "12.1/specific/1.2-7.axis",
    "8.1/specific/1.1-13.right-output",
    "12.1/specific/1.6-2.quotient",
    "9.3/specific/2.2-5.polyRate",
    "9.3/specific/2.2-10.polyRate",
    "9.3/general/2.2-11.polyElapsed",
    "11.2/checkpoint/2.3-10.polyMonomialRow",
    "11.2/specific/2.3-11.polyNegativeRow",
    "11.2/retry/2.4-6.first-product",
    "11.5/general/2.4-6.first-term",
    "12.4/general/2.4-6.restriction",
    "12.4/general/2.4-7.root",
    "12.4/general/2.4-7.excluded",
    "10.1/checkpoint/7.1-6.independent-12-product-numerators",
    "10.2/retry/7.1-7.independent-14-denominator",
    "12.4/specific/7.4-9.independent-14-zeros",
    "12.4/general/7.4-10.independent-14-restrictions",
    "12.4/checkpoint/7.4-11.independent-14-zeros",
    "12.4/specific/7.4-11.independent-14-zeros",
    "12.4/general/7.4-11.independent-14-restrictions",
    "12.4/checkpoint/7.6-8.independent-24-zeros",
    "12.4/general/7.6-8.independent-24-excluded",
    "11.6/checkpoint/3.2-7.negative-factor",
    "9.4/specific/3.1-3.solution-x",
    "11.6/checkpoint/3.2-9.negative-factor",
    "11.6/retry/3.2-10.positive-factor",
    "12.4/general/3.2-10.negative-u",
    "12.4/checkpoint/3.2-9.positive-u",
    "12.4/general/3.4-5.factor-independent-synthetic-value",
    "11.1/general/3.4-6.factor-independent-coefficient-2",
    "11.1/general/3.5-8.independent-cubic-coefficient-2",
    "11.1/general/3.5-9.independent-cubic-coefficient-2",
    "2.6/general/8.1-14.independent-18-engaged-mean",
    "6.1/general/8.1-14.independent-18-not-engaged-mean",
    "7.3/specific/8.5-7.independent-8-qhat",
    "7.3/specific/8.5-8.independent-8-qhat",
    "9.1/specific/4.6-1.independent-candidate",
    "9.1/specific/4.6-8.independent-candidate",
    "9.1/specific/4.6-9.independent-candidate",
    "12.7/general/4.6-11.exact-intersection-x",
    "12.7/general/4.6-12.exact-intersection-x",
    "9.4/general/4.2-13.fnEncode",
    "9.4/general/4.2-14.fnEncode",
    "10.3/general/4.3-9.fnFraction",
    "9.1/specific/7.6-1.independent-4-candidates",
    "12.7/general/7.6-2.independent-9-candidate",
    "10.7/checkpoint/5.2-1.independent-5-exponents",
    "12.9/general/6.2-2.independent-12-left-small",
    "11.1/specific/7.2-5.independent-18-top-combined",
    "5.3/general/9.2-1.graphAdjacentFromLengths",
    "4.5/general/9.2-1.graphSine",
    "4.5/general/9.2-8.graphSine",
    "4.2/checkpoint/9.2-9.radius",
    "4.5/specific/9.2-9.radius",
    "13.2/specific/9.2-8.graphTangentFromLengths",
    "5.3/general/9.2-8.graphAdjacentFromLengths",
    "4.5/retry/9.2-1.graphSine",
  ]) assert.ok(pairs.has(pair), pair);
  // The point (3,0) already gives the radius. No missing leg or square root is required.
  for (const i of [1, 2, 3, 4]) {
    const key = "4.1-4.independent-pairs-gf-second-" + i;
    assert.ok(pairs.has("12.9/outer/" + key), key);
    assert.ok(!parts.has(key.replace("-gf-", "-fg-")), "An undefined output checks the domain");
    assert.match(bank["4.1-4"][1]["independent-pairs-gf-second-" + i][1], /g\(f\(2\)\)/);
  }
  // A missed output is not evidence of a missed negative exponent at a positive input.
  for (const [example, fields] of [[9, ["y-neg2", "y-neg1"]], [10, ["y-neg2", "y-neg1"]],
    [16, ["y-2", "y-1"]], [17, ["y-2", "y-1"]]]) {
    for (const part of [...fields, "y0", "y1", "y2"]) {
      for (const kind of ["checkpoint", "retry", "specific"]) {
        const pair = "10.3/" + kind + "/5.1-" + example + "." + part;
        assert.equal(pairs.has(pair), fields.includes(part), pair);
      }
    }
  }
  for (const example of [18, 19]) {
    assert.ok(pairs.has("8.2/specific/5.1-" + example + ".zero-right"));
    assert.ok(!parts.has("5.1-" + example + ".zero-left"));
    for (const part of ["l0", "l1"]) assert.ok(pairs.has("8.5/specific/5.1-" + example + "." + part));
  }
  for (const example of [5, 6]) {
    for (const kind of ["checkpoint", "specific"]) {
      assert.ok(pairs.has("9.4/" + kind + "/5.2-" + example + ".crossing-x"));
      assert.ok(!pairs.has("9.4/" + kind + "/5.2-" + example + ".crossing-y"));
    }
    for (const [field, checks] of [["3", ["10.1/checkpoint", "10.1/retry", "10.2/general"]],
      ["9", ["10.2/checkpoint", "10.2/retry", "10.2/specific"]]]) {
      const id = "5.3-" + example + ".independent-" + field;
      for (const check of checks) assert.ok(pairs.has(check + "/" + id + "-exponents"));
      assert.ok(!parts.has(id + "-answer"));
    }
  }
  // Compare negative inputs only. A zero input and a table lookup are different operations.
  for (const [example, negative] of [[6, 5], [7, 0], [8, 1], [9, 0], [10, 0], [11, 2]]) {
    for (let i = 1; i <= (example < 10 ? 5 : 4); i++) {
      const id = "12.9/general/1.2-" + example + ".table-" + i;
      assert.equal(pairs.has(id), i <= negative, id);
    }
  }
  for (const id of ["1.1-11.right-output", "1.1-12.right-output", "1.1-13.left-output", "1.1-14.left-output"])
    assert.ok(!pairs.has("12.9/general/" + id), id);
  assert.ok(!parts.has("4.2-5.fnComposition"), "A combined composition miss does not isolate numerical order");
  assert.ok(!parts.has("9.2-4.radius"));
  assert.ok(!parts.has("7.1-3.independent-14-product-denominators"));
  assert.ok(!parts.has("2.2-5.polyEstimate"));
  assert.ok(!parts.has("6.2-2.independent-12-right-small"));
  assert.ok(!pairs.has("12.1/specific/1.6-2.denominator"));
  assert.ok(!parts.has("1.6-2.denominator"));
  assert.ok(!parts.has("5.3-4.crossing-y"));
  assert.deepEqual(new Set([...pairs].filter(pair => pair.startsWith("7.6/"))),
    new Set([3, 11, 12].map(n => "7.6/product/8.4-" + n + ".independent-fresh-over30")));
  const fractionsByPrize = new Set();
  for (const kind of ["checkpoint", "retry"]) {
    const prefix = "7.2/" + kind + "/";
    fractionsByPrize.add(prefix + "8.2-3.independent-15-first-draw");
    for (const n of [2, 9, 10]) {
      for (const prize of [0, 1, 5, 20])
        fractionsByPrize.add(prefix + "8.4-" + n + ".independent-fresh-p" + prize);
    }
  }
  assert.deepEqual(new Set([...pairs].filter(pair => pair.startsWith("7.2/"))), fractionsByPrize);
  assert.ok(!parts.has("9.2-1.graphCosineFromLengths"));
  assert.ok(!parts.has("4.5-6.simplified-numerator"));
  assert.ok(!parts.has("5.3-1.independent-3-answer"));
  assert.ok(!parts.has("5.3-1.independent-9-answer"));
  const start = "2026-12-01T10:00:00.000Z";
  const hint = "2026-12-02T10:00:00.000Z";
  const at = "2026-12-03T10:00:00.000Z";
  const later = "2026-12-04T10:00:00.000Z";
  const attempt = (task, fields, when = at, n = 1) => {
    const { code, scope, plus } = credit.standards[credit.assigned[task]][0];
    const max = bank[task][0];
    const row = [when, ...task.split("-"), n, max - fields.length, max, code, scope, Number(Boolean(plus))];
    if (fields.length) row.push(fields.join(","));
    return row.join("\t");
  };
  const show = async (course, lines, day = "15", key = "C_1") => {
    const panel = page.locator("#" + course + "-review");
    if (!(await panel.evaluate((node) => node.open))) await panel.locator("summary").first().click();
    await page.fill("#" + course + "-earlier", "2026-12-01");
    await page.fill("#" + course + "-current", "2026-12-" + day);
    await page.fill("#" + course + "-evidence", lines.map((line) => "@" + key + "\t" + line).join("\n"));
    await panel.locator('button[type="submit"]').click();
  };
  const consent = page.locator("#bridge-accounts");
  const matches = page.locator("[data-im2-context]");
  const before = "IM2\t" + start + "\tmodule-12-lesson-5\t1\t0";
  const dated = before + "\tspecific\tassisted\tnone\t" + hint + "," + later + "\t-";
  const slope = before.replace("module-12-lesson-5", "module-9-lesson-3") + "\tspecific\tcorrect\tnone\t" + hint + "\t-";
  const discriminant = "IM2\t" + hint + "\tmodule-12-lesson-6\t1\t1";
  const error = attempt("1.5-4", ["constant"]);
  const second = attempt("1.6-2", ["denominator", "discriminant"]);
  await page.fill("#review-key", "C_1");
  const disjoint = before.replace("module-12-lesson-5", "module-7-lesson-6") + "\tproduct\tcorrect\tnone\t" + hint + "\t-";
  const unionError = attempt("8.4-3", ["independent-fresh-over30", "independent-fresh-axis-start"]);
  await show("im2", [disjoint], "14");
  await show("im3", [unionError]);
  assert.ok(await consent.isHidden());
  await show("im2", [disjoint]);
  assert.equal(await matches.count(), 0);
  await consent.check();
  assert.equal(await matches.count(), 1);
  assert.match(await matches.innerText(), /IM2 7\.6.*blue or green.*disjoint groups/s);
  assert.match(await page.innerText("#bridge-message"), /no automatic credit/i);
  for (const line of [disjoint.replace(hint, later), disjoint.split("\t").slice(0, 8).join("\t"),
    disjoint.replace("product", "general"), disjoint.replace("product", "specific")]) {
    await show("im2", [line]);
    await consent.check();
    assert.equal(await matches.count(), 0, line);
  }
  await show("im2", [disjoint]);
  await show("im3", [unionError, attempt("8.4-3", [], later, 2)]);
  await consent.check();
  assert.equal(await matches.count(), 0);
  const draw = before.replace("module-12-lesson-5", "module-7-lesson-2") + "\tgeneral\tcorrect\tcorrect\t" + hint + "\t";
  await show("im3", [attempt("8.4-2", ["independent-fresh-p1", "independent-fresh-expected-value"])]);
  for (const time of [hint, at, later]) {
    await show("im2", [draw + time]);
    await consent.check();
    assert.equal(await matches.count(), 1);
    const text = await matches.innerText();
    assert.match(text, /IM2 7\.2.*Checkpoint.*Not correct yet.*fraction for one draw/s);
    assert.equal(text.includes(steps["module-7-lesson-2"].retry.prompt), time === hint);
    assert.doesNotMatch(text, /Follow-up/);
  }
  await show("im2", [slope]);
  for (const input of ["independent-rule", "independent-y-neg7", "independent-y-neg4", "independent-secant-setup"]) {
    await show("im3", [attempt("5.3-2", [input, "independent-secant"])]);
    await consent.check();
    assert.equal(await matches.count(), 0, input + " could explain the rate");
  }
  for (const rows of [
    [
      attempt("1.1-4", ["average-rate", "left-output"]),
      attempt("1.1-5", ["right-output", "average-rate"]),
      attempt("2.2-5", ["polyElapsed", "polyRate"]),
      attempt("2.2-11", ["polyElapsed", "polyRate"]),
    ],
    [
      attempt("1.1-5", ["average-rate"]).replace("\t2\t3\t", "\t1\t3\t"),
      attempt("2.2-5", ["polyRate"]).replace("\t5\t6\t", "\t4\t6\t"),
      attempt("5.3-2", ["independent-secant"]).replace("\t15\t16\t", "\t14\t16\t"),
    ],
  ]) {
    await show("im3", rows);
    await consent.check();
    assert.equal(await matches.count(), 0, "A missed or unreported input could explain the rate");
  }
  await page.locator('#im2-review button[type="reset"]').click();
  await show("im3", [error, second, second]);
  assert.ok(await consent.isHidden());
  await show("im2", [dated, discriminant], "14");
  assert.match(await page.innerText("#bridge-message"), /same two cutoff dates for IM2 and IM3/);
  assert.ok(await consent.isHidden());
  await show("im2", [dated, dated, discriminant, discriminant.replace(hint, later).replace(/\t1$/, "\t0")]);
  assert.equal(await matches.count(), 0);
  await consent.check();
  assert.equal(await matches.count(), 2);
  const match = (id) => page.locator('a[href="#im3-step-' + id + '"] + [data-im2-context]');
  const square = match("1.5-4.constant");
  assert.match(await square.innerText(), /IM2 12.5.*Not correct yet.*Incorrect, hint given/s);
  assert.ok((await square.innerText()).includes(questions["module-12-lesson-5"].prompt));
  assert.ok((await square.innerText()).includes(steps["module-12-lesson-5"].specific.prompt));
  assert.doesNotMatch(await square.innerText(), /Correct after a hint|2026-12-04/);
  assert.match(await match("1.6-2.discriminant").innerText(), /IM2 12.6.*Correct/s);
  assert.equal(await match("1.6-2.denominator").count(), 0);
  assert.equal(await page.locator("#im3-review-list option[value=M]").count(), 0);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await consent.uncheck();
  assert.equal(await matches.count(), 0);
  const afterCutoff = "IM2\t2026-12-16T00:00:00.000Z\tmodule-12-lesson-5\t3\t1";
  await show("im2", [afterCutoff, dated, discriminant]);
  await consent.check();
  assert.equal(await square.count(), 0);
  assert.equal(await match("1.6-2.discriminant").count(), 1, "Keep the complete lesson");
  assert.equal(await page.locator('#im2-list a[href="#confirm-IM2.12.5"]').count(), 0);
  await show("im2", [dated, afterCutoff.replace("\t3\t", "\t4\t"),
    "IM2\t2026-12-05T00:00:00.000Z\tmodule-12-lesson-5\t2\t1"]);
  await consent.check();
  assert.equal(await square.count(), 1, "The gap starts after the IM3 error");
  assert.match(await square.innerText(), /Attempt 1.*Incorrect, hint given/s);
  assert.doesNotMatch(await square.innerText(), /Correct after a hint|Attempt [24]|2026-12-(04|05|16)/);
  assert.equal(await page.locator('#im2-list a[href="#confirm-IM2.12.5"]').count(), 0);
  await show("im2", [dated, discriminant]);
  await show("im3", [
    attempt("1.5-12", ["constant"]), attempt("1.5-13", ["half", "constant"]),
    attempt("1.5-14", ["divide", "constant"]), attempt("1.5-16", ["constant"]),
    attempt("1.5-18", ["constant"]), attempt("1.6-7", ["discriminant"]),
    attempt("1.6-9", ["discriminant"]), attempt("1.6-10", ["discriminant"]),
  ]);
  await consent.check();
  for (const task of ["1.5-12", "1.5-16", "1.5-18"])
    assert.match(await match(task + ".constant").innerText(), /IM2 12.5/);
  for (const task of ["1.5-13", "1.5-14"])
    assert.equal(await match(task + ".constant").count(), 0, "Check the setup first");
  for (const task of ["1.6-7", "1.6-9", "1.6-10"])
    assert.match(await match(task + ".discriminant").innerText(), /IM2 12.6/);
  await show("im3", [attempt("1.5-4", ["half"])]);
  assert.ok(!(await consent.isChecked()));
  await consent.check();
  assert.equal(await matches.count(), 0);
  await show("im2", [before + "\tgeneral\tcorrect\tnone\t" + hint + "\t-"]);
  await consent.check();
  assert.match(await matches.innerText(), /Correct before a hint/);
  assert.doesNotMatch(await matches.innerText(), /Not correct yet/);
  await show("im3", [error]);
  assert.equal(await matches.count(), 0);
  await show("im2", [before + "\tspecific\tassisted\tnone\tpaper.v1\t" + hint + "\tindependent"]);
  await consent.check();
  assert.match(await matches.innerText(), /Not correct yet/);
  assert.doesNotMatch(await matches.innerText(), /after a hint|without help/);
  for (const rows of [
    [attempt("1.5-4", ["constant"], at, 2)],
    [error, attempt("1.5-4", [], later, 2)],
    [error, attempt("1.5-4", [], later.replace("-04T", "-21T"), 3)],
    [error.split("\t").slice(0, 9).join("\t")],
    [attempt("1.5-4", ["constant"], start)],
    [attempt("1.5-4", ["constant"], "2026-12-01T11:00:00.000Z")],
  ]) {
    await show("im3", rows);
    await consent.check();
    assert.equal(await matches.count(), 0, rows.join("\n"));
  }
  await show("im3", [error]);
  await show("im2", [dated.replace(later, hint)]);
  await consent.check();
  assert.match(await matches.innerText(), /Correct after a hint/);
  await page.fill("#im2-evidence", "");
  assert.ok(await consent.isHidden());
  assert.equal(await matches.count(), 0);
  await show("im2", [dated], "15", "B_2");
  assert.ok(await consent.isHidden());
  await show("im2", [dated]);
  await consent.check();
  await page.click("#im3-clear");
  assert.ok(await consent.isHidden());
  assert.equal(await matches.count(), 0);
  await show("im3", [attempt("1.5-4", ["constant"], hint), attempt("1.5-4", ["constant"], later, 2)]);
  await show("im2", [before.replace(start, at)]);
  await consent.check();
  assert.match(await square.innerText(), /Before IM3 correction 1 · 2026-12-04T.*IM2 12.5.*2026-12-03T/s);
  const triangle = steps["module-4-lesson-5"];
  const sine = match("9.2-1.graphSine");
  const row = ["IM2", start, "module-4-lesson-5", 1, 0, "general", "correct", "assisted"];
  const after = "2026-12-05T10:00:00.000Z";
  for (const [when, outcome] of [[at, ""], [later, "Incorrect, hint given"], [after, "Correct after a hint"]]) {
    await show("im2", [[...row,hint,at+","+later].join("\t")]);
    await show("im3", [attempt("9.2-1", ["graphSine","graphCosineFromLengths"], when)]);
    await consent.check();
    assert.equal(await matches.count(), 1, "An earlier sine check is not evidence for cosine");
    const text = await sine.innerText();
    assert.ok(text.includes(triangle.step.prompt));
    assert.ok(!text.includes(triangle.specific.prompt));
    assert.match(text, /Checkpoint.*Not correct yet.*Follow-up.*Correct before a hint/s);
    assert.equal(text.includes(triangle.retry.prompt), !!outcome);
    if (outcome) assert.ok(text.includes("Retry problem") && text.includes(outcome));
    if (when !== after) assert.doesNotMatch(text.split("IM2 4.5 · Checkpoint")[1], /Correct after a hint|2026-12-04/);
  }
  await show("im2", [[...row.slice(0, 5), "specific", "correct", "solution", hint, at+","+later].join("\t")]);
  await consent.check();
  const worked = await sine.innerText();
  assert.ok(worked.includes(triangle.retry.prompt));
  assert.match(worked, /solution/i);
  assert.ok(!worked.includes(triangle.step.prompt) && !worked.includes(triangle.specific.prompt));
  await show("im2", [row.join("\t")]);
  await consent.check();
  assert.doesNotMatch(await sine.innerText(), /Follow-up|Retry problem/);
  const grouped = new Map();
  const expected = new Map();
  for (const [lesson, kind, prompt, ids] of links) {
    if (!grouped.has(lesson)) grouped.set(lesson, new Set());
    if (kind !== "checkpoint" && kind !== "retry") grouped.get(lesson).add(kind);
    for (const id of ids) {
      if (!expected.has(id)) expected.set(id, []);
      expected.get(id).push(prompt);
    }
  }
  const history = [];
  for (const [lesson, kinds] of grouped) {
    if (!kinds.size) kinds.add("general");
    const prefix = "IM2\t" + start + "\tmodule-" + lesson.replace(".", "-lesson-") + "\t";
    history.push(prefix + "1\t1");
    let n = 2;
    for (const kind of kinds) history.push(prefix + n++ + "\t0\t" + kind + "\tcorrect\tcorrect\t" + hint + "\t" + hint);
  }
  await show("im2", history);
  // Exercise every supported field. Include the missed setup separately on the next pass.
  const exercises = Object.entries(bank).filter(([task]) => credit.assigned[task]);
  const rows = exercises.map(([task, [, checks]]) => {
    const fields = Object.keys(checks);
    return attempt(task, ["1.5-4", "1.5-5", "1.5-7", "1.5-8"].includes(task)
      ? ["constant"] : fields);
  });
  await show("im3", rows);
  await consent.check();
  const actual = () => matches.evaluateAll((nodes) => nodes.map((node) =>
    [node.previousElementSibling.hash.slice("#im3-step-".length), node.textContent]));
  const seen = new Map(await actual());
  // Keep earlier work on the inputs. Do not diagnose a later operation from a wrong input.
  const product = "independent-15-theoretical-probability";
  const factoring = ["1.4-1", "1.4-2", "1.4-5"];
  const rootTasks = ["1.4-2", "1.4-4", "1.4-5"];
  const roots = ["first-root", "second-root"];
  const draws = ["independent-15-second-draw", "independent-15-third-draw"];
  const outputs = [1, 2, 3, 4].map(i => "independent-pairs-gf-second-" + i);
  const dependencies = [
    ...["9.2-1", "9.2-8"].map(task => [task, "graphTangentFromLengths", ["graphAdjacentFromLengths"]]),
    ["5.2-1","independent-5-exponents",["independent-5-rewrite"]],
    ["5.2-1","independent-28-exponents",["independent-28-rewrite"]],
    ["6.1-3","independent-17-solution",["independent-17-common-base"]],
    ...["top","bottom"].map(side => ["7.2-5","independent-18-"+side+"-combined",
      ["first","second"].map(term => "independent-18-"+side+"-"+term+"-cleared")]),
  ];
  const rateTasks = ["1.1-4", "1.1-5", "1.1-11", "1.1-12", "1.1-13", "1.1-14"];
  const imaginaryTasks = ["1.3-1", "1.3-8", "1.3-9"];
  const formulaTasks = ["1.6-2", "1.6-3", "1.6-6", "1.6-7", "1.6-8", "1.6-9"];
  const squareTasks = ["1.5-12", "1.5-13", "1.5-14", "1.5-15", "1.5-16"];
  const cylinders = ["3.1-2", "3.1-3"];
  const inQuadraticForm = ["3.2-7", "3.2-9", "3.2-10"];
  const fractions = ["7.1-3", "7.1-6", "7.1-7"];
  const fractionProducts = ["independent-14-product-numerators"];
  const reduced = ["12","14"].flatMap(n=>["numerator","denominator"].map(side=>"independent-"+n+"-"+side));
  const slants = ["7.4-4", "7.4-9", "7.4-10", "7.4-11"];
  const signCharts = ["7.6-6", "7.6-8"];
  const dependent = [
    ...fractions.flatMap(task => [...fractionProducts,...reduced].map(id => task+"."+id)),
    ...slants.flatMap(task => ["zeros","restrictions"].map(id=>task+".independent-14-"+id)),
    ...signCharts.map(task => task+".independent-24-zeros"),
    ...cylinders.map(task => task + ".solution-x"),
    ...inQuadraticForm.flatMap(task => ["negative-factor", "positive-factor", "negative-u", "positive-u"].map(id => task + "." + id)),
    ...imaginaryTasks.map(task => task + ".imaginary-coefficient"),
    ...factoring.map(task => task + ".factorization"),
    ...rootTasks.flatMap(task => roots.map(root => task + "." + root)),
    ...dependencies.map(([task,field]) => task+"."+field),
    ...outputs.map(id => "4.1-4." + id),
    ...["4.6-1","4.6-4","4.6-8","4.6-9"].map(task => task + ".independent-candidate"),
    ...["4.6-6","4.6-11","4.6-12"].map(task => task + ".exact-intersection-x"),
    "7.6-1.independent-4-candidates", "7.6-2.independent-9-candidate",
    "7.6-3.independent-mixture-algebraic-exclusion",
    "8.3-2.independent-4-mean", "8.3-3.independent-8-class1-mean",
    "8.3-3.independent-8-class2-mean",
    ...["8.5-3","8.5-7","8.5-8"].map(task => task + ".independent-8-qhat"),
    ...draws.map((id) => "8.2-3." + id),
    ...rateTasks.map(task => task + ".average-rate"), "5.3-2.independent-secant",
    ...["2.2-5","2.2-10","2.2-11"].map(task => task + ".polyRate"),
    ...["2.4-2","2.4-3","2.4-6"].map(task => task + ".first-product"),
    ...["2.4-4","2.4-7"].map(task => task + ".excluded"),
    ...formulaTasks.flatMap(task => [task + ".radical", task + ".quotient"]),
    ...squareTasks.map(task => task + ".constant"),
    "8.2-3.independent-15-first-draw",
    "8.2-3." + product,
  ];
  for (const id of dependent) assert.ok(!seen.has(id), id);
  await show("im3", [
    ...imaginaryTasks.map(task => attempt(task, ["imaginary-coefficient", "imaginary-unit"])),
    ...factoring.map(task => attempt(task, ["factorization"])),
    ...fractions.map(task => attempt(task, fractionProducts)),
    ...slants.map(task => attempt(task, ["independent-14-zeros","independent-14-restrictions"])),
    ...signCharts.map(task => attempt(task, ["independent-24-zeros"])),
    ...cylinders.map(task => attempt(task, ["solution-x"])),
    ...inQuadraticForm.map(task => attempt(task, ["negative-factor", "positive-factor"])),
    attempt("4.1-4", outputs),
    attempt("5.2-1", ["independent-5-exponents","independent-28-exponents"]),
    attempt("6.1-3", ["independent-17-solution"]),
    ...["9.2-1", "9.2-8"].map(task => attempt(task, ["graphTangentFromLengths"])),
    attempt("7.2-5", ["independent-18-top-combined","independent-18-bottom-combined"]),
    ...["4.6-1","4.6-4","4.6-8","4.6-9"].map(task => attempt(task, ["independent-candidate"])),
    ...["4.6-6","4.6-11","4.6-12"].map(task => attempt(task, ["exact-intersection-x"])),
    attempt("7.6-1", ["independent-4-candidates"]),
    attempt("7.6-2", ["independent-9-candidate"]),
    attempt("7.6-3", ["independent-mixture-algebraic-exclusion"]),
    ...rateTasks.map(task => attempt(task, ["average-rate"])),
    ...["2.2-5","2.2-10","2.2-11"].map(task => attempt(task, ["polyRate"])),
    ...["2.4-2","2.4-3","2.4-6"].map(task => attempt(task, ["first-product"])),
    ...["2.4-4","2.4-7"].map(task => attempt(task, ["excluded"])),
    // g(-3) is outside the rate interval [-7, -4].
    attempt("5.3-2", ["independent-secant", "independent-y-neg3"]),
    ...formulaTasks.map(task => attempt(task, ["radical", "quotient"])),
    ...squareTasks.map(task => attempt(task, ["constant"])),
    attempt("8.3-2", ["independent-4-mean"]),
    attempt("8.3-3", ["independent-8-class1-mean", "independent-8-class2-mean"]),
    ...["8.5-3","8.5-7","8.5-8"].map(task => attempt(task, ["independent-8-qhat", "independent-8-assumption"])),
    attempt("8.2-3", [product, "independent-15-frequency"]),
  ]);
  await consent.check();
  const isolated = await actual();
  await show("im3", fractions.map(task => attempt(task, reduced)));
  await consent.check();
  isolated.push(...(await actual()));
  await show("im3", inQuadraticForm.map(task => attempt(task, ["negative-u", "positive-u"])));
  await consent.check();
  isolated.push(...(await actual()));
  await show("im3", [attempt("3.2-9", ["positive-factor", "positive-u", "negative-u"])]);
  await consent.check();
  assert.deepEqual((await actual()).map(([id]) => id).sort(), ["3.2-9.negative-u", "3.2-9.positive-factor"]);
  await show("im3", rootTasks.map(task => attempt(task, roots)));
  await consent.check();
  isolated.push(...(await actual()));
  await show("im3", [attempt("8.2-3", ["independent-15-first-draw", ...draws])]);
  await consent.check();
  isolated.push(...(await actual()));
  assert.deepEqual(isolated.map(([id]) => id).sort(), dependent.sort());
  await show("im3", [
    attempt("2.4-6", ["first-product"]).replace("\t7\t8\t", "\t6\t8\t"),
    attempt("2.4-7", ["excluded"]).replace("\t16\t17\t", "\t15\t17\t"),
  ]);
  await consent.check();
  assert.equal(await matches.count(), 0, "The first quotient term or synthetic value could be missing");
  // With x² + 2x − 8 = 0, (x + 4)(x − 2) = 0 and −4, 2 follow from the setup error.
  const setup = attempt("1.4-2", ["zero-form", "factorization", ...roots]);
  await show("im3", [setup, attempt("1.3-1", ["square-factor", "imaginary-coefficient", "radical-factor"])]);
  await consent.check();
  assert.deepEqual((await actual()).map(([id]) => id), ["1.3-1.square-factor"]);
  const advice = () => page.innerText("#im3-review-list");
  assert.match(await advice(), /Check the equation in zero form first/);
  assert.match(await advice(), /Check the largest perfect square factor first/);
  assert.equal(await page.locator("#im3-review-list a[data-im3-step]").count(), 7);
  const fixedSetup = attempt("1.4-2", ["factorization", ...roots], later, 2);
  await show("im3", [setup, fixedSetup]);
  await consent.check();
  assert.deepEqual((await actual()).map(([id]) => id), ["1.4-2.factorization"]);
  assert.match(await advice(), /Check the factorization first/);
  await show("im3", [setup, fixedSetup, attempt("1.4-2", ["first-root", "check-first", "check-second"], after, 3)]);
  await consent.check();
  assert.deepEqual((await actual()).map(([id]) => id), ["1.4-2.first-root"]);
  assert.match(await advice(), /Check the root used in the first substitution first/);
  assert.doesNotMatch(await advice(), /Check the root used in the second substitution first/);
  await show("im3", [attempt("1.4-1", ["first-factor-equation", "first-root", "check-first"]),
    attempt("1.4-6", ["root", "check"])]);
  await consent.check();
  assert.match(await advice(), /Check the equation for the first factor first/);
  assert.match(await advice(), /Check the repeated root first/);
  await show("im3", [attempt("1.4-2", ["first-root"]).replace("\t5\t6\t", "\t4\t6\t"),
    attempt("1.3-1", ["imaginary-coefficient"]).replace("\t3\t4\t", "\t2\t4\t")]);
  await consent.check();
  assert.equal(await matches.count(), 0, "An unreported setup error could explain both misses");
  for (const [task, field, inputs] of dependencies) {
    const other = dependencies.find(([name, id]) => name === task && id !== field)?.[1];
    for (const input of inputs) {
      await show("im3", [attempt(task, [input,field,...(other ? [other] : [])])]);
      await consent.check();
      const retained = input === "graphAdjacentFromLengths" ? input : other;
      assert.deepEqual((await actual()).map(([id]) => id), retained ? [task+"."+retained] : [], input);
    }
    const incomplete = attempt(task,[field]).split("\t");
    incomplete[4] = String(Number(incomplete[4]) - 1);
    await show("im3", [incomplete.join("\t")]);
    await consent.check();
    assert.equal(await matches.count(), 0, field);
  }
  await show("im3", [attempt("4.1-4", [...outputs, "independent-pairs-gf-first-1",
    "independent-pairs-fg-first-2", "independent-pairs-fg-second-2"])]);
  await consent.check();
  const outerMatches = (await actual()).filter(([id]) => id.includes("-second-"));
  assert.deepEqual(outerMatches.map(([id]) => id), outputs.slice(1).map(id => "4.1-4." + id));
  assert.match(await page.innerText("#im3-review-list"), /Check f\(−4\) first/);
  assert.match(await page.innerText("#im3-review-list"), /Check g\(−18\) first/);
  assert.ok(outerMatches.every(([, text]) => text.includes("Given g(2) = 5")));
  await show("im3", [attempt("4.1-4", outputs).replace("\t18\t22\t", "\t17\t22\t")]);
  await consent.check();
  assert.equal(await matches.count(), 0);
  // The wrong class list can explain its mean. It cannot explain the other class.
  for (const [bad, good] of [[1,2],[2,1]]) {
    await show("im3", [
      attempt("8.3-3", ["independent-8-class1-mean", "independent-8-class2-mean", "independent-8-class" + bad + "-list"]),
      attempt("8.3-2", ["independent-4-mean", "independent-4-list"]),
      attempt("8.5-3", ["independent-8-qhat", "independent-8-phat"]),
    ]);
    await consent.check();
    assert.deepEqual((await actual()).map(([id]) => id), ["8.3-3.independent-8-class" + good + "-mean"]);
    const list = page.locator("#im3-review-list");
    assert.ok((await list.innerText()).includes("Check the Class " + bad + " list first"));
    assert.match(await list.innerText(), /Check the population list first/);
    assert.match(await list.innerText(), /Check the sample proportion first/);
    assert.equal(await list.locator("a[data-im3-step]").count(), 7, "Keep every missed field");
    assert.equal(await list.locator("[data-im3-probe]").count(), 6, "Ask the shared mean question only once");
    assert.match(await matches.evaluate((node) => node.previousElementSibling.textContent), new RegExp("Class " + good));
  }
  // The second missed field could be the sample proportion. Check it before the reported margin error.
  for (const task of ["8.5-7", "8.5-8"]) {
    await show("im3", [attempt(task, ["independent-8-error"]).replace("\t7\t8\t", "\t6\t8\t")]);
    assert.match(await page.innerText("#im3-review-list"), /Check the sample proportion first/);
    assert.equal(await page.locator('#im3-review-list [data-method]').count(), 0);
  }
  await show("im3", [
    attempt("8.3-2", ["independent-4-mean"]).replace("\t2\t3\t", "\t1\t3\t"),
    attempt("8.3-3", ["independent-8-class1-mean"]).replace("\t7\t8\t", "\t6\t8\t"),
    attempt("8.5-7", ["independent-8-phat", "independent-8-qhat"]),
    attempt("8.5-8", ["independent-8-qhat"]).replace("\t7\t8\t", "\t6\t8\t"),
    attempt("8.5-3", ["independent-8-qhat"]).replace("\t7\t8\t", "\t6\t8\t"),
  ]);
  await consent.check();
  assert.equal(await matches.count(), 0, "Check unreported inputs before diagnosing a second error");
  assert.equal(await page.locator('#im3-review-list [data-method="8.3-2"]').count(), 0);
  for (const count of ["population", "basketball"]) {
    await show("im3", [attempt("8.2-3", ["independent-15-" + count, ...draws, product])]);
    await consent.check();
    assert.equal(await matches.count(), 0, count);
  }
  await show("im3", [attempt("8.2-3", draws).replace("\t10\t12\t", "\t9\t12\t")]);
  await consent.check();
  assert.equal(await matches.count(), 0, "Missing starting count");
  for (const input of ["population", "basketball", "prizes", "first-draw", "second-draw", "third-draw"]) {
    await show("im3", [attempt("8.2-3", ["independent-15-" + input, product])]);
    await consent.check();
    const ids = (await actual()).map(([id]) => id);
    assert.ok(!ids.includes("8.2-3." + product), input);
    if (["first-draw", "second-draw", "third-draw"].includes(input))
      assert.deepEqual(ids, ["8.2-3.independent-15-" + input]);
  }
  for (const input of ["negate", "denominator"]) {
    await show("im3", [
      attempt("1.6-2", [input, "quotient", "radical"]),
      attempt("1.6-3", ["discriminant", "radical", "quotient"]),
    ]);
    await consent.check();
    assert.deepEqual((await actual()).map(([id]) => id).sort(), [
      "1.6-2.radical", "1.6-3.discriminant", "1.6-3.quotient",
    ]);
  }
  await show("im3", [
    attempt("1.6-2", ["radical", "quotient"]).replace("\t6\t8\t", "\t5\t8\t"),
    attempt("8.2-3", [product]).replace("\t11\t12\t", "\t10\t12\t"),
  ]);
  await consent.check();
  assert.equal(await matches.count(), 0, "Some incorrect inputs might be missing from the export");
  for (const [id, text] of isolated) seen.set(id, text);
  assert.match(seen.get("7.6-1.independent-4-candidates"), /IM2 requires addition.*IM3 requires subtraction/s);
  assert.match(seen.get("4.6-1.independent-candidate"), /test the candidate in the original equation/);
  assert.doesNotMatch(seen.get("4.6-1.independent-candidate"), /IM3 requires subtraction/);
  assert.match(seen.get("1.6-2.radical"), /same square root.*different number/is);
  assert.doesNotMatch(seen.get("1.6-3.radical"), /same square root/i);
  assert.ok(seen.size >= 150);
  assert.equal(seen.size, expected.size - 1);
  for (const [id, prompts] of expected) {
    if (id === "1.5-4.half") continue;
    for (const prompt of prompts) assert.ok(seen.get(id)?.includes(prompt), id + " · " + prompt);
  }
  await show("im3", [
    attempt("1.5-4", ["constant", "half"]),
    attempt("1.5-5", ["constant", "move"]),
    attempt("1.5-7", ["constant", "divide"]),
    attempt("1.5-8", ["constant"]).replace("\t6\t7\t", "\t5\t7\t"),
  ]);
  await consent.check();
  assert.deepEqual((await actual()).map(([id]) => id), ["1.5-4.half"]);
  await page.locator('#im2-review button[type="reset"]').click();
  assert.equal(await matches.count(), 0);
  assert.ok(await consent.isHidden());
  const graph = "IM2\t" + start + "\tmodule-12-lesson-2\t1\t1";
  const paper = (date, result) => graph + "\tpaper.v1\t" + date + "\t" + result;
  const shifted = attempt("4.4-5", ["center-x","center-y"]);
  await show("im3", [shifted]);
  await show("im2", [paper(hint,"assisted")]);
  assert.equal(await matches.count(), 0);
  await consent.check();
  assert.equal(await matches.count(), 2);
  assert.match(await page.innerText("#bridge-message"), /Check the IM2 paper separately/);
  assert.match(await matches.first().innerText(), /IM2 12.2.*Paper result.*Correct with help.*does not identify the question/s);
  assert.doesNotMatch(await matches.first().innerText(), /Attempt \d+ · (?:Correct|Not correct yet) ·|1\/1|0\/1/);
  await consent.uncheck();
  assert.equal(await matches.count(), 0);
  for (const source of [graph, paper(at,"retry"), paper(later,"retry"), paper(hint,"withdrawn"),
    paper(hint,"retry").replace("\t1\t1\t", "\t2\t1\t")]) {
    await show("im2", [source]);
    await consent.check();
    assert.equal(await matches.count(), 0, source);
  }
  for (const lines of [
    [paper(hint,"retry"), graph.replace(start,hint).replace("\t1\t1", "\t2\t1")],
    [paper(hint,"independent"), graph.replace("\t1\t1", "\t2\t1")],
    [paper(hint,"retry"), graph.replace(start,later).replace("\t1\t1", "\t3\t1")],
  ]) {
    await show("im2",lines);
    await consent.check();
    assert.equal(await matches.count(), 0, lines.join("\n"));
  }
  await show("im2", [paper(hint,"independent")]);
  for (const target of [attempt("4.4-5",["curve","center-y"]), shifted.replace("\t7\t9\t","\t6\t9\t"),
    attempt("4.4-9",["curve","center-y"]), attempt("9.5-1",["horizontal-factor"]), attempt("4.4-5",["plot"])]) {
    await show("im3",[target]);
    await consent.check();
    assert.equal(await matches.count(), 0, target);
  }
});

test("reject year zero and identify the MAP field to correct", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick", "IM1 · Functions");
  await page.fill("#scope", "F-IF.B.6");
  await page.fill("#work", "A,0000-01-01,F-IF.B.6,M");
  const row = ["A", "2026-10-03", "IM1", "1.1", "Fall", "Functions", "215"];
  const check = async (cells, message) => {
    await page.fill("#scores", cells.join(","));
    await page.click("#calc");
    assert.match(await page.innerText("output"), message);
    assert.equal(await page.innerText("#matches"), "");
  };
  await check(row, /evidence row 1/);
  await page.fill("#work", "A,2026-09-01,F-IF.B.6,M");
  await check(row.slice(0,-1), /test row 1.*seven fields/i);
  for (const [i,value,error] of [
    [0,"",/row 1.*key/i], [1,"0000-01-01",/row 1.*date/i], [2,"IM3",/row 1.*course/i],
    [3,"1.0",/row 1.*version/i], [4,"Spring2024",/row 1.*term/i],
    [5,"Overall",/row 1.*field/i], [6,"201-211",/row 1.*point score/i],
  ]) await check(row.with(i,value), error);
});

test("print the matched MAP dates, earlier evidence and overlapping exclusion reasons without student rows", async (t) => {
  const page = await comparisonPage(t);
  await page.setViewportSize({width:360,height:810});
  await page.click("#match");
  for (const [kind, course, area] of [
    ["area","IM1","Functions"], ["range","IM2","Functions"], ["overall","IM3","Overall"],
  ]) {
    await page.selectOption("#score-kind", kind);
    await page.selectOption("#pick", course + " · " + area);
    const [a,b] = (await page.inputValue("#scope")).split(" ");
    await page.fill("#scope", [a,b].join(" "));
    const scores = [0,1,2,3,4,5].map(i => [
      "Key_" + i, "2026-10-" + (10+i), course, "1.1", "Fall", area,
      i===0 || i===5 ? "" : kind==="range" ? "182-191" : 181+i,
    ].join(","));
    const work = [
      "Key_0,2026-01-02," + a + ",U",
      "Key_1,2026-08-10," + a + ",M",
      "Key_2,2026-08-14," + b + ",D",
      "Key_4,2026-10-14," + a + ",M",
      "Key_4,2026-10-01," + b + ",U",
      "Key_5,2026-07-21," + a + ",M",
      "Key_5,2026-07-21," + b + ",M",
      ...[1,2,3].flatMap(i => [a,b].map((code,j) =>
        ["Key_" + i,"2026-09-19",code,i>j+1 ? "M":"D"].join(","))),
    ];
    await page.fill("#scores", scores.join("\n"));
    await page.fill("#work", work.join("\n"));
    await page.fill("#baseline","2026-09-01");
    await page.click("#calc");
    const summary = await page.innerText("output");
    assert.match(summary,/3 excluded tests/);
    assert.match(summary,kind==="range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1.000/);
    const cohort = await page.innerText("#cohort");
    assert.match(cohort,/Tests included 3 of 6/);
    assert.match(cohort,/Test dates used 2026-10-11 to 2026-10-13/);
    assert.match(cohort,/Earlier review records from 2026-08-10 to 2026-08-14/);
    assert.doesNotMatch(cohort,/2026-01-02|2026-07-21|Key_/);
    assert.match(summary,/2 missing score.*2 missing decision.*2 unknown decision.*more than one reason/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.emulateMedia({media:"print"});
    const printed = await page.evaluate(() => {
      let copy;
      window.print=()=>{copy=document.body.innerText};
      document.querySelector("#print-group").click();
      return copy;
    });
    await page.emulateMedia({media:"screen"});
    assert.ok(printed.includes("Growth: High School Integrated Math " + course[2] + " CCSS Intl 2010 1.1"));
    assert.ok(printed.includes(kind==="overall" ? "RIT Score" : "Mathematics: Functions"));
    assert.match(printed,/Test dates used 2026-10-11 to 2026-10-13/);
    assert.match(printed,/Earlier review records from 2026-08-10 to 2026-08-14/);
    assert.match(printed,/2 missing score.*2 missing decision.*2 unknown decision/s);
    assert.doesNotMatch(printed,/Key_|182-191|182 RIT|Review each interval below/);
    await page.fill("#scores",scores.slice(1,4).join("\n"));
    assert.equal(await page.innerText("#cohort"),"");
    await page.fill("#baseline","2026-08-01");
    await page.click("#calc");
    assert.match(await page.innerText("#cohort"),/No earlier review records/);
    assert.doesNotMatch(await page.innerText("output"),/Exclusion reasons/);
    await page.fill("#scores", scores[0]);
    await page.click("#calc");
    assert.equal(await page.innerText("#cohort"),"");
    assert.match(await page.innerText("output"),/1 excluded test .*1 missing score.*1 missing decision.*1 unknown decision/);
    assert.equal(await page.locator("#print-group").count(),0);
  }
});

test("distinguish missing MAP comparisons from unchanged mastery in group reports", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const [course, kind, field] of [
    ["IM1", "area", "Functions"],
    ["IM2", "range", "Functions"],
    ["IM3", "overall", "Overall"],
  ]) {
    await page.selectOption("#score-kind", kind);
    await page.selectOption("#pick", course + " · " + field);
    await page.fill("#scope", "F-IF.B.6");
    await page.fill("#baseline", "2026-09-01");
    const scores = kind === "range" ? ["185-195", "195-205", "195-205", ""] : [190, 200, 200, ""];
    await page.fill("#scores", scores.map((score, i) =>
      ["ABCD"[i], "2026-10-15", course, "1.1", "Fall", field, score].join(",")).join("\n"));
    // Only D has two known decisions. The missing test score excludes D.
    const work = [
      "A,2026-09-04,F-IF.B.6,D",
      "B,2026-08-31,F-IF.B.6,U", "B,2026-09-05,F-IF.B.6,M",
      "C,2026-08-31,F-IF.B.6,M",
      "D,2026-08-31,F-IF.B.6,D", "D,2026-09-08,F-IF.B.6,M",
    ].join("\n");
    await page.fill("#work", work);
    await page.click("#calc");
    const group = page.locator("#cohort");
    await group.locator("summary").click();
    const missing = /0 matched · No change can be measured · 1 missing earlier · 1 unknown earlier · 1 without a new decision/;
    for (const selector of ["summary", "dd"]) {
      const text = await group.locator(selector).innerText();
      assert.match(text, missing);
      assert.doesNotMatch(text, /0 gained|0 to recheck|→/);
    }
    await page.emulateMedia({ media: "print" });
    const printed = await page.evaluate(() => {
      let copy;
      window.print = () => { copy = document.body.innerText; };
      document.querySelector("#print-group").click();
      return copy;
    });
    await page.emulateMedia({ media: "screen" });
    assert.equal(printed.match(/0 matched · No change can be measured/g)?.length, 2, "Print both summaries");
    assert.match(printed, missing);
    assert.doesNotMatch(printed, /0 gained|0 to recheck/);
    await page.fill("#work", work + "\nA,2026-08-31,F-IF.B.6,D");
    await page.click("#calc");
    assert.match(await group.innerText(), /1 matched · 0 → 0 mastered · 0 gained · 0 to recheck/);
  }
});

test("compare strands against the selected MAP score for the same included students", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#score-kind", "overall");
  for (const course of ["IM1", "IM2", "IM3"]) {
    await page.selectOption("#pick", course + " · Overall");
    await page.fill("#scope", "A-CED.A.1 F-IF.B.6");
    const scores = ["A", "B", "C", "D"].map((key, i) =>
      [key, "2026-10-15", course, "1.1", "Fall", "Overall", 180 + 20 * i].join(","));
    await page.fill("#scores", scores.join("\n"));
    // D has no Functions decision. Including D in Algebra would give r = 0.258.
    await page.fill("#work", [
      "A,2026-09-10,A-CED.A.1,D", "A,2026-09-10,F-IF.B.6,M",
      "B,2026-09-10,A-CED.A.1,D", "B,2026-09-10,F-IF.B.6,M",
      "C,2026-09-10,A-CED.A.1,M", "C,2026-09-10,F-IF.B.6,D",
      "D,2026-09-10,A-CED.A.1,D",
    ].join("\n"));
    await page.click("#calc");
    assert.match(await page.innerText("output"), /1 excluded test .*3 pairs\. Both scores must vary/);
    const group = await page.innerText("#cohort");
    assert.match(group, /same students.*selected test score/i);
    assert.match(group, /Algebra.*3 pairs · Pearson r = 0\.866 · Very small sample\./s);
    assert.match(group, /Functions.*3 pairs · Pearson r = −0\.866 · Very small sample\./s);
    await page.fill("#scores", scores.slice(0, 2).join("\n"));
    await page.click("#calc");
    assert.equal((await page.innerText("#cohort")).match(/2 pairs\. Use at least three/g)?.length, 2);
    await page.fill("#scope", "A-CED.A.1");
    await page.fill("#scores", scores.join("\n"));
    await page.click("#calc");
    assert.match(await page.innerText("output"), /4 pairs · Pearson r = 0\.258/);
    assert.doesNotMatch(await page.innerText("#cohort"), /Pearson|selected test score/i);
  }
});

test("pair each student's strand percentage with an area point score only", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const kind of ["area", "range"]) {
    await page.selectOption("#score-kind", kind);
    await page.selectOption("#pick", "IM1 · Algebra and quantities");
    await page.fill("#scope", "A-CED.A.1 N-Q.A.1 N-Q.A.2");
    await page.fill("#scores", ["A", "B", "C"].map((key, i) =>
      [key, "2026-10-15", "IM1", "1.1", "Fall", "Algebra and quantities",
        kind === "area" ? 180 + 20 * i : "180-190"].join(",")).join("\n"));
    await page.fill("#work", ["A", "B", "C"].flatMap((key, i) =>
      ["A-CED.A.1", "N-Q.A.1", "N-Q.A.2"].map((code, j) =>
        [key, "2026-09-10", code, j > 0 && j <= i ? "M" : "D"].join(","))).join("\n"));
    await page.click("#calc");
    const group = await page.innerText("#cohort");
    assert.match(group, /Tests included 3 of 3/);
    if (kind === "range") {
      assert.doesNotMatch(group, /Pearson|selected test score|Both scores must vary/i);
    } else {
      assert.match(group, /Algebra.*3 pairs\. Both scores must vary/s);
      assert.match(group, /Number and Quantity.*3 pairs · Pearson r = 1\.000/s);
    }
  }
});

test("summarize matched Common Core decisions by strand without filling gaps", async (t) => {
  const page = await comparisonPage(t);
  await page.setViewportSize({ width: 390, height: 850 });
  await page.click("#match");
  await page.selectOption("#score-kind", "overall");
  await page.selectOption("#pick", "IM1 · Overall");
  await page.fill("#scope", "HSF-IF.B.6 F-IF.B.4 A-CED.A.1");
  const scores = ["Alpha","B","C","D","E","F"].map((key,i) =>
    [key, "2026-10-" + (10+i), "IM1", "1.1", "Fall", "RIT Score", i===4 ? "" : 200+i].join(","));
  await page.fill("#scores", scores.join("\n"));
  const work = ["Alpha","B","C","D","E","F"].flatMap(key => [
    [key,"2026-09-01","F-IF.B.4","D"],
    [key,"2026-09-02","F-IF.B.4","M"],
    [key,"2026-10-01","A-CED.A.1","D"],
  ]);
  work.push(
    ["Alpha","2026-09-02","F-IF.B.6","M"], ["Alpha","2026-09-01","F-IF.B.6","D"],
    ["Alpha","2026-10-10","F-IF.B.6","D"], ["B","2026-09-01","F-IF.B.6","M"],
    ["B","2026-10-10","F-IF.B.6","D"], ["C","2026-08-01","F-IF.B.6","M"],
    ["C","2026-09-01","F-IF.B.6","U"], ["C","2026-09-02","F-IF.B.6","D"],
    ["D","2026-09-01","F-IF.B.6","M"], ["E","2026-09-01","F-IF.B.6","M"],
    ["F","2026-09-05","F-IF.B.6","U"], ["Other","2026-09-01","F-IF.B.6","M"],
  );
  await page.fill("#work", work.map(r=>r.join(",")).join("\n"));
  await page.click("#calc");
  const original = await page.innerText("output");
  assert.match(original,/2 excluded tests.*4 pairs/);
  const group = page.locator("#cohort");
  assert.equal(await group.locator("details").count(),2);
  assert.match(await group.innerText(), /Totals use the latest decision for each standard before each student’s test/);
  assert.match(await group.innerText(),/Functions.*6 of 8 mastered/s);
  assert.doesNotMatch(await group.textContent(),/Alpha|Other|gained|to recheck/);
  await page.fill("#baseline","2026-09-01");
  assert.equal(await group.innerText(),"");
  await page.click("#calc");
  assert.equal(await page.innerText("output"), original);
  const strand = group.locator("details").filter({hasText:"Functions"});
  await strand.locator("summary").click();
  assert.match(await strand.locator("summary").innerText(), /6 of 8 mastered.*2 developing.*6 matched · 1 → 5 mastered.*5 gained.*1 to recheck/s);
  const standard = strand.locator("dt").filter({ hasText:"F-IF.B.6" }).locator("xpath=following-sibling::dd[1]");
  assert.match(await standard.innerText(),/2 of 4 mastered.*2 matched.*1 gained.*1 to recheck.*1 unknown earlier.*1 without a new decision/s);
  assert.match(await standard.innerText(), /1 without a new decision \(1 mastered, 0 developing\)/);
  assert.match(await standard.innerText(), /2 matched · 1 → 1 mastered/);
  assert.match(await group.textContent(),/Algebra.*0 of 4 mastered.*0 matched.*4 missing earlier/s);
  assert.doesNotMatch(await group.textContent(), /0 matched · 0 → 0 mastered/, "No paired decisions means no measured change");
  assert.match(await page.locator("#matches details").nth(2).textContent(),/Earlier.*Unknown.*2026-09-01/);
  assert.match(await page.locator("#matches details").nth(3).textContent(),/No new decision/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.equal(await page.locator("#print-group").count(),1);
  await page.emulateMedia({media:"print"});
  await page.evaluate(() => {
    window.print = () => { window.printedGroup = document.body.innerText; };
  });
  assert.equal(await page.locator("#scores").isVisible(),false,"Browser printing must hide test rows");
  assert.equal(await page.locator("#matches").isVisible(),false);
  await page.evaluate(() => document.querySelector("#print-group").click());
  const printed = await page.evaluate(() => window.printedGroup);
  assert.match(printed,/IM1 · Overall/);
  assert.match(printed,/Pearson r/);
  assert.match(printed,/2026-09-01/);
  assert.match(printed,/A-CED.A.1/);
  assert.match(printed,/6 matched · 1 → 5 mastered/);
  assert.doesNotMatch(printed,/Changing the test|Open a strand|0 missing earlier|0 unknown earlier/);
  assert.match(printed,/Do not interpret this result as a growth estimate/);
  assert.match(printed, /1 without a new decision \(1 mastered, 0 developing\)/);
  assert.doesNotMatch(printed,/Alpha|Other|Check individual|Core standards in scope|Print group/);
  assert.equal(await group.locator("details[open]").count(), 1);
  await page.emulateMedia({media:"screen"});
  assert.ok(await page.locator("#scores").isVisible());
  // The later baseline carries both outcomes in Functions and all four developing decisions in Algebra.
  await page.fill("#baseline", "2026-10-01");
  await page.click("#calc");
  assert.equal(await page.innerText("output"), original);
  const mixed = /3 without a new decision \(2 mastered, 1 developing\)/;
  const developing = /4 without a new decision \(0 mastered, 4 developing\)/;
  assert.match(await standard.textContent(), mixed);
  assert.match(await strand.locator("summary").innerText(), /7 without a new decision \(6 mastered, 1 developing\)/);
  assert.match(await group.textContent(), developing);
  await page.emulateMedia({media:"print"});
  assert.equal(await page.locator("#scores").isVisible(),false,"Browser printing must hide test rows");
  assert.equal(await page.locator("#matches").isVisible(),false);
  await page.evaluate(() => document.querySelector("#print-group").click());
  const later = await page.evaluate(() => window.printedGroup);
  assert.match(later, mixed);
  assert.match(later, developing);
  assert.match(later, /1 matched · 1 → 0 mastered/);
  assert.doesNotMatch(later, /1 → 5 mastered/);
  assert.doesNotMatch(later, /Alpha|Other|Check individual|Core standards in scope|Print group/);
  await page.emulateMedia({media:"screen"});
  await page.fill("#baseline","2026-10-10");
  await page.click("#calc");
  assert.match(await page.innerText("output"), /earlier review date.*before/i);
  assert.equal(await group.innerText(),"");
  await page.click("#clear");
  assert.equal(await page.inputValue("#baseline"),"");
  await page.fill("#scores",scores[0]);
  await page.click("#calc");
  assert.equal(await group.innerText(),"");
});

test("match IM2 tasks to their teaching lessons and keep component links out of direct credit", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const skills = (row) => data.skills[row - 1];
  const lesson = (name) => data.lessons.find((r) => r.Lesson === name);
  const standard = (code) => data.standards.find((r) => r["Common Core"] === code);
  for (const [row, first] of [[637, "8.1"], [638, "8.1"], [726, "13.2"], [728, "13.1"]]) {
    assert.equal(skills(row)["First lesson"], "IM2." + first);
    assert.ok(lesson("IM2." + first)["Skill rows"].split(" | ").includes(String(row)));
  }
  for (const row of [637, 638]) {
    assert.match(skills(row)["All lessons and evidence status"], /IM2.8.1 no_school_objective.*IM2.8.2 no_school_objective/);
  }
  for (const [row, code] of [[678, "N-RN.A.2"], [725, "F-TF.C.8"], [726, "F-TF.C.8"]]) {
    assert.equal(skills(row)["Direct Common Core"], "");
    assert.equal(skills(row)["Component Common Core"], "A-SSE.A.2");
    assert.equal(skills(row)["IM2 MAP area candidate"], "Algebra and number / A-SSE.A.2 / in sequence / component");
    assert.ok(!standard(code)["All component skill rows"].split(" | ").includes(String(row)));
    assert.ok(standard("A-SSE.A.2")["IM2 component rows"].split(" | ").includes(String(row)));
  }
  assert.equal(skills(725)["IM3 MAP area candidate"], "Algebra and number / A-SSE.A.2 / in sequence / component");
  assert.equal(standard("F-TF.C.8")["IM3 component rows"], "");
  assert.equal(skills(728)["Direct Common Core"], "F-TF.C.8");
  for (const [row, field, codes] of [
    [572, "component", ["8.G.B.6", "8.G.B.8"]],
    [602, "direct", ["7.G.B.6", "G-MG.A.1"]],
  ]) {
    for (const code of codes) {
      assert.ok(standard(code)["IM2 " + field + " rows"].split(" | ").includes(String(row)));
    }
  }
});

test("keep narrower IM2 tasks separate from full standards in lessons and MAP", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const ids = (r, k) => r[k].split(" | ").filter(Boolean);
  const byCode = (code) => data.standards.find((s) => s["Common Core"] === code);
  for (const [num, code] of [
    [40, "F-IF.B.4"], [576, "G-SRT.C.8"], [577, "G-SRT.C.6"], [581, "G-SRT.D.11"],
    [583, "G-SRT.D.11"], [590, "G-C.A.2"], [591, "G-C.A.2"], [597, "G-GPE.A.1"],
    [598, "A-REI.C.7"], [600, "G-GPE.A.2"], [607, "G-C.B.5"], [612, "G-GMD.B.4"],
    [620, "S-CP.A.1"], [710, "A-REI.B.4b"], [715, "A-REI.C.7"], [716, "A-REI.C.7"],
    [717, "A-REI.C.7"], [720, "S-ID.B.6a"], [723, "F-BF.A.1b"], [724, "F-BF.A.1b"],
    [727, "F-TF.C.8"], [791, "A-REI.A.2"],
  ]) {
    const skill = data.skills[num - 1];
    const standard = byCode(code);
    const row = String(num);
    assert.ok(ids(standard, "IM2 component rows").includes(row), row);
    assert.ok(!ids(standard, "IM2 direct rows").includes(row), row);
    if (![40, 791].includes(num)) {
      assert.ok(ids(skill, "Component Common Core").includes(code), row);
      assert.ok(!ids(skill, "Direct Common Core").includes(code), row);
    }
    for (const lesson of data.lessons.filter(l => l.Lesson.startsWith("IM2.") && ids(l, "Skill rows").includes(row))) {
      assert.ok(ids(lesson, "Component high school codes").includes(code), lesson.Lesson);
      const direct = ids(lesson, "Skill rows").some(id => ids(standard, "IM2 direct rows").includes(id));
      assert.equal(ids(lesson, "Direct high school codes").includes(code), direct, lesson.Lesson);
    }
    if ([576, 598, 607].includes(num)) assert.ok(ids(skill, "Direct Common Core").includes("G-MG.A.1"));
  }
  assert.ok(ids(byCode("F-IF.B.4"), "IM1 direct rows").includes("40"));
  assert.ok(ids(byCode("A-REI.A.2"), "IM3 direct rows").includes("791"));
  assert.deepEqual(ids(byCode("F-TF.C.8"), "IM2 direct rows"), ["728"]);
  assert.ok(ids(byCode("A-REI.B.4b"), "IM3 component rows").includes("710"));
  assert.deepEqual(ids(data.skills[709], "IM3 Independent examples"), ["IM3 1.5-5", "IM3 1.5-7", "IM3 1.5-14"]);
  assert.match(data.skills[660]["Reason or limit"], /vertices/);
  for (const n of [249, 255]) {
    assert.ok(ids(data.skills[n - 1], "All lessons and evidence status").includes("IM2.9.5 supported_step"));
    const goal = data.objectives.find(r => r.Objective === "IM2-M09-A6");
    assert.ok(ids(goal, "Other skill rows").includes(String(n)));
    assert.ok(!ids(goal, "Direct skill rows").includes(String(n)));
  }
  assert.ok(ids(data.skills[790], "All lessons and evidence status").includes("IM2.10.5 no_school_objective"));
});

test("return from the IM2 union check to the addition rule without transferring credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(report.href + "#entry-630");
  const data = await page.evaluate(() => db);
  const earlier = data.skills.find(s => s["Skill ID"] === "math.us-hs.skill.identify-unions-and-intersections");
  assert.equal(earlier?.["Review row"], "1012");
  assert.equal(earlier["First lesson"], "IM2.7.2");
  assert.equal(earlier["Direct Common Core"], "S-CP.A.1");
  const target = data.skills[629];
  assert.equal(target["Hard prerequisites"], earlier["Skill ID"]);
  assert.equal(target["Required operation rows"], "1012");
  assert.equal(target["Direct Common Core"], "S-CP.B.7");
  assert.equal(target["Conditional check rows"], "401 | 620");
  const lesson = data.lessons.find(l => l.Lesson === "IM2.7.2");
  assert.equal(lesson["Direct on Worked only"], "");
  assert.match(lesson["Direct on both"], /IM2-M07-A2/);
  const objective = data.objectives.find(o => o.Objective === "IM2-M07-A2");
  assert.equal(objective["Direct skill rows"], "949 | 1012");
  const map = data.map.find(m => m.Course === "IM2" && m["Common Core"] === "S-CP.A.1");
  assert.equal(map["Course decision"], "Direct skill and objective");
  assert.equal(map["Direct skill rows"], "1012");
  assert.equal(map["Component rows"], "620 | 621 | 622 | 949");
  assert.equal(await page.locator('#next a[href="#prerequisites-630"]').count(), 1);
  await page.goto(report.href + "#prerequisites-630");
  await page.reload();
  await page.selectOption("#component", "1012");
  assert.match(await page.innerText("#relation"), /Draft.*IM2 7.6/s);
  assert.match(await page.locator("[data-check]").innerText(), /intersection.*union/i);
  assert.match(await page.locator("#return").innerText(), /both|overlap/);
  assert.equal(await page.locator(".key:visible").count(), 0);
  await page.click("#showKey");
  assert.match(await page.locator("[data-check] .key").innerText(), /once/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.selectOption("#component", "return");
  assert.equal(await page.locator("[data-check]").count(), 0);
  assert.equal(await page.locator(".key:visible").count(), 0);
  await page.click("#showKey");
  assert.match(await page.locator("#return .key").innerText(), /0\.55.*0\.47/);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  assert.equal(await page.inputValue("#standard-results"), "");
});

test("keep IM1 boundary and statistics components out of direct standard and MAP evidence", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const has = (record, field, value) => record[field].split(" | ").includes(String(value));
  const byCode = (code) => data.standards.find((s) => s["Common Core"] === code);
  for (const [code, rows] of [
    ["6.EE.B.8", [168, 172, 173, 183]],
    ["8.G.A.5", [480]],
    ["6.SP.B.4", [327, 330]],
    ["S-ID.A.1", [326, 378]],
  ]) {
    const standard = byCode(code);
    for (const n of rows) {
      const skill = data.skills[n - 1];
      assert.ok(has(skill, "Component Common Core", code), String(n));
      assert.ok(!has(skill, "Direct Common Core", code), String(n));
      assert.ok(has(standard, "All component skill rows", n));
      assert.ok(!has(standard, "All direct skill rows", n));
      for (const course of n === 378 ? ["IM1", "IM3"] : ["IM1"]) {
        assert.ok(has(standard, course + " component rows", n));
        assert.ok(!has(standard, course + " direct rows", n));
      }
    }
  }
  const map = data.map.find((r) => r.Course === "IM1" && r["Common Core"] === "S-ID.A.1");
  for (const n of [326, 378]) {
    assert.ok(has(map, "Component rows", n));
    assert.ok(!has(map, "Direct skill rows", n));
    assert.match(data.skills[n - 1]["IM1 MAP area candidate"], /S-ID\.A\.1 .* component$/);
  }
  assert.ok(has(map, "Direct skill rows", 322));
  const objective = (id) => data.objectives.find((o) => o.Objective === id);
  for (const [id, code] of [
    ["IM1-M06-O01", "6.EE.B.8"],
    ["IM1-M12-O09", "8.G.A.5"],
  ]) {
    const item = objective(id);
    assert.ok(!has(item, "Direct Common Core on direct skills", code));
    assert.ok(has(item, "Other Common Core on direct skills", code));
  }
  for (const [id, code] of [
    ["IM1-M09-O03", "S-ID.A.1"],
    ["IM1-M09-O07", "S-ID.A.1"],
  ]) {
    assert.ok(has(objective(id), "Direct Common Core on direct skills", code));
    assert.ok(has(objective(id), "Other Common Core on direct skills", code));
  }
  assert.ok(has(objective("IM1-M09-O07"), "Direct skill rows", 378));
  assert.ok(has(objective("IM3-M08-O06"), "Other skill rows", 378));
  for (const id of ["IM1.9.2", "IM1.9.5", "IM3.8.4"]) {
    const lesson = data.lessons.find((r) => r.Lesson === id);
    assert.ok(has(lesson, "Component high school codes", "S-ID.A.1"));
    assert.equal(has(lesson, "Direct high school codes", "S-ID.A.1"), id.startsWith("IM1."));
  }
});

test("map literal equations and numerical plot construction to the work students perform", () => {
  const data = JSON.parse(
    readFileSync(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url), "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  );
  const has = (row, key, value) => row[key].split(" | ").includes(String(value));
  for (const [number, code] of [
    [25, "A-REI.B.3"],
    [314, "6.SP.B.4"],
    [355, "6.SP.B.4"],
    [366, "6.SP.B.4"],
  ]) {
    const skill = data.skills[number - 1];
    const standard = data.standards.find((s) => s["Common Core"] === code);
    const objective = data.objectives.find((o) => o.Objective === skill.Objectives);
    assert.ok(has(skill, "Direct Common Core", code), String(number));
    assert.ok(has(standard, "All direct skill rows", number));
    assert.ok(has(standard, "IM1 direct rows", number));
    assert.ok(!has(standard, "IM1 component rows", number));
    assert.ok(has(objective, "Direct Common Core on direct skills", code));
  }
  const lesson = data.lessons.find((r) => r.Lesson === "IM1.2.7");
  assert.ok(has(lesson, "Direct high school codes", "A-REI.B.3"));
  const algebra = data.map.find((r) => r.Course === "IM1" && r["Common Core"] === "A-REI.B.3");
  assert.ok(has(algebra, "Direct skill rows", 25));
  assert.equal(algebra["Method check row"], 17);
  assert.equal(data.skills[24]["Primary Common Core"], "A-CED.A.4");
  assert.ok(!data.map.some((r) => r["Common Core"] === "6.SP.B.4"));
});

test("shared 637 checks domain and range in four representations before skipping practice", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#shared-637", import.meta.url).href);
  const guidance = await page.innerText("#next");
  assert.match(guidance, /IM3 Lesson 4\.4, Example 1.*equation/);
  assert.doesNotMatch(guidance, /This exercise does not test tables/);
  const forms = [
    ["entry", "5 − x²", "programs", ["−4", "−1", "4", "0", "3", "0"],
      ["y ≤ 5", "{−4, −1, 4}", "{0, 3}", "−5 ≤ x ≤ 3", "−2 ≤ y ≤ 4", "{0, 1, 2, 3}", "{0, 2, 4, 6}"]],
    ["return", "2x − 1", "tank", ["−3", "0", "5", "2", "−1", "2"],
      ["all real numbers", "{−3, 0, 5}", "{−1, 2}", "−2 ≤ x ≤ 4", "−3 ≤ y ≤ 5", "0 ≤ t ≤ 6", "10 ≤ V ≤ 22"]],
    ["confirm", "√(12 − x) + 1", "guests", ["−4", "−2", "2", "0", "4", "2"],
      ["x ≤ 12", "y ≥ 1", "{−4, −2, 2}", "{0, 2, 4}", "−3 ≤ x ≤ 5", "−1 ≤ y ≤ 3", "{0, 1, 2, 3, 4}", "{9, 12, 15, 18, 21}"]],
  ];
  for (const [stage, rule, context, cells, expected] of forms) {
    await page.selectOption("#component", stage);
    const sheet = page.locator("#return");
    const prompt = await sheet.locator(":scope > p").innerText();
    for (const term of ["domain and range", rule, "table", "graph", context])
      assert.ok(prompt.includes(term), stage + " " + term);
    assert.deepEqual(await sheet.locator("table td").allTextContents(), cells);
    const graph = sheet.getByRole("img", { name: /Straight segments connect/ });
    assert.ok(await graph.isVisible());
    const description = await graph.getAttribute("aria-label");
    const points = [...description.replaceAll("−","-").matchAll(/\((-?\d+), (-?\d+)\)/g)];
    assert.ok(points.length >= 3);
    for (const [i, axis] of [[1,"x"], [2,"y"]]) {
      const values = points.map((p) => Number(p[i]));
      const bounds = [Math.min(...values),Math.max(...values)];
      const entries = cells.slice((i-1)*3,i*3).map((s) => Number(s.replace("−","-")));
      assert.notDeepEqual(bounds, [Math.min(...entries),Math.max(...entries)]);
      assert.equal(bounds.join(" ≤ "+axis+" ≤ ").replaceAll("-","−"),expected.slice(-4, -2)[i - 1]);
    }
    assert.ok(await sheet.locator(".key").isHidden());
    await page.click("#showKey");
    const answers = await sheet.locator(".key p").innerText();
    for (const term of expected) assert.ok(answers.includes(term), stage + " " + term);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("IM2 checks a fresh double angle and both half-angle signs after an identity error", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 820 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#return-730", import.meta.url).href);
  const sheet = page.locator("#return");
  const prompt = await sheet.locator(":scope > p").innerText();
  assert.match(prompt, /quadrant III.*cos θ = −20\/29/);
  const combined = await page.evaluate(() => objectiveQuestions["IM2-M13-A7"].map(([scenario]) => scenario));
  assert.ok(combined.every(text => !text.includes("20/29")));
  await page.click("#showKey");
  const answer = await sheet.locator(".key p").first().innerText();
  for (const value of ["−21/29", "840/841", "−41/841", "−41/400", "−840/41"])
    assert.ok(answer.includes(value), value);

  await page.selectOption("#target", "731");
  for (const [stage, angle, quadrant] of [["entry", 15, "I"], ["return", 105, "II"], ["confirm", 255, "III"]]) {
    await page.selectOption("#component", stage);
    assert.match(await sheet.locator(":scope > p").innerText(), /sine and cosine/i);
    assert.ok(await sheet.locator(".key").isHidden());
    await page.click("#showKey");
    const key = await sheet.locator(".key p").first().innerText();
    assert.match(key, new RegExp("quadrant " + quadrant + "\\b"));
    for (const fn of ["sin", "cos"]) {
      const value = Math[fn](angle * Math.PI / 180);
      const sign = value < 0 ? "−" : "";
      const inner = value ** 2 > 0.5 ? "+" : "−";
      assert.ok(key.includes(`${fn} ${angle}° = ${sign}√(2 ${inner} √3)/2`), stage + " " + fn);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("shared 850 requires a nonzero phase shift on each graph", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#shared-850", import.meta.url).href);
  for (const [stage, parent, a, b, h, d, equation] of [
    ["entry", "sin", 2, 1, 270, 1, "y = 1 + 2 sin(x − 270°)"],
    ["return", "cos", 3, 2, 45, -1, "y = −1 + 3 cos(2(x − 45°))"],
    ["confirm", "sin", 2, 3, 30, 2, "y = 2 + 2 sin(3(x − 30°))"],
  ]) {
    await page.selectOption("#component", stage);
    const sheet = page.locator("#return");
    const prompt = await sheet.locator(":scope > p").innerText();
    for (const term of [`y = d + a ${parent}(b(x − h))`, "a > 0", "b > 0", "0 ≤ h < T", "degrees"])
      assert.ok(prompt.includes(term), stage + " " + term);
    const graph = sheet.getByRole("img", { name: /A sinusoid/ });
    const label = await graph.getAttribute("aria-label");
    const [xs, ys] = label.split("marked heights at ")[1].split(" degrees are ");
    const numbers = (text) => text.replaceAll("−", "-").match(/-?\d+/g).map(Number);
    const inputs = numbers(xs);
    assert.equal(inputs.length, 6);
    const heights = numbers(ys);
    for (const [index, x] of inputs.entries()) {
      const y = d + a * Math[parent]((b * (x - h) * Math.PI) / 180);
      assert.ok(Math.abs(y - heights[index]) < 1e-9, stage + " at " + x);
    }
    assert.ok(await sheet.locator(".key").isHidden());
    await page.click("#showKey");
    const key = await sheet.locator(".key p").innerText();
    for (const term of [equation, `h = ${h}°`, `T = ${360 / b}°`])
      assert.ok(key.includes(term), stage + " " + term);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("route complex numbers to existing IM2 checks without credit for a real-number step", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", {name:"MAP alignment"}).click();
  await page.selectOption("#course", "IM2");
  await page.fill("#search","N-CN.");
  const cards = page.locator("#list details");
  assert.equal(await cards.count(), 5);
  for (const [code, step] of [
    ["N-CN.A.1", /a \+ bi.*radical/i],
    ["N-CN.A.2", /add.*subtract.*multiply.*distribut/i],
    ["N-CN.C.7", /both.*roots.*completing the square/i],
  ]) {
    const card = cards.filter({hasText:code});
    const text = await card.textContent();
    assert.doesNotMatch(text,/Add an IM2 task|deferral/);
    assert.match(text,step);
    assert.match(text,/Extra checks/);
    assert.match(text,/No exact link/);
  }
  for (const code of ["N-CN.C.8","N-CN.C.9"])
    assert.doesNotMatch(await cards.filter({hasText:code}).textContent(),/Extra checks/);
});

test("separate missing IM3 operations before assigning an earlier question", async (t) => {
  const page = await comparisonPage(t);
  const report = new URL(page.url());
  for (const [code, method, links] of [
    ["F-IF.C.8", "#shared-711", ["#standard-IM2-F-IF.C.8a", "#standard-IM2-F-IF.C.8b"]],
    ["G-GMD.B.4", "#entry-612", ["#entry-611"]],
  ]) {
    await page.goto("about:blank");
    report.hash = "#standard-IM3-" + code;
    await page.goto(report.href);
    const panel = page.locator("[data-entry-standard]");
    assert.equal(await panel.locator("[data-entry-skill]").count(),0);
    assert.match(await panel.innerText(), /No listed skill/);
    assert.equal(await panel.locator("[data-check-method]").getAttribute("href"),method);
    for (const href of links) {
      const target = panel.locator('a[href="' + href + '"]');
      assert.equal(await target.count(),1,href);
      const [other] = await Promise.all([page.context().waitForEvent("page"),target.press("Enter")]);
      if (href.startsWith("#standard")) {
        assert.match(await other.innerText("[data-core-check]"), /IM2 teacher dashboard/);
        assert.equal(await other.getAttribute("[data-entry-standard]","data-entry-standard"),href.slice(14));
      } else {
        assert.equal(await other.inputValue("#target"),"611");
        assert.equal(await other.inputValue("#component"),"entry");
        assert.equal(await other.locator(".key:visible").count(),0);
      }
      await other.close();
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("keep earlier mastery concerns in student progress when later work resolves them", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", {name:"Student progress",exact:true}).click();
  await page.click("#series-review summary");
  await page.fill("#series-key", "Case_A");
  await page.fill("#series-first", "2026-05-05");
  await page.fill("#series-last", "2026-05-14");
  await page.fill("#series-scope", "F-IF.C.8");
  await page.fill("#series-IM3", "Case_A,2026-05-08,F-IF.C.8,M\nCase_A,2026-05-01,F-IF.C.8,M");
  const run = async (latest) => {
    await page.fill("#series-IM2", [
      "Case_A,2026-05-12,F-IF.C.8b," + latest,
      "Case_A,2026-05-05,F-IF.C.8b,D",
    ].join("\n"));
    await page.getByRole("button",{name:"Compare course decisions"}).click();
    return page.innerText("#series-message");
  };
  const earlier = /Earlier review · Recheck F-IF\.C\.8.*2026-05-05.*Developing/;
  const resolved = await run("M");
  assert.match(resolved,earlier);
  assert.doesNotMatch(resolved,/Current review · Recheck/);
  assert.match(await page.innerText("#series-summary"), /1 → 1 mastered/);
  assert.equal((await page.inputValue("#series-export")).split("\n").length,2);
  const both = await run("U");
  assert.match(both,earlier);
  assert.match(both,/Current review · Recheck F-IF\.C\.8.*2026-05-12.*Unknown/);
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.querySelector("#student-copy").textContent; };
    document.querySelector("#print-student").click();
    return text;
  });
  assert.match(printed,earlier);
  assert.equal(printed.match(/Current review · Recheck/g)?.length, 1);
  assert.doesNotMatch(printed,/Case_A/);
});

test("separate pretest rows for excluded tests from unmatched or late MAP evidence", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick","IM1 · Functions");
  await page.fill("#scope","F-IF.B.6");
  await page.fill("#scores", "A,2026-05-15,IM1,1.1,Spring,Functions,210\nB,2026-05-15,IM1,1.1,Spring,Functions,");
  const rows = ["A,2026-05-01,F-IF.B.6,M","B,2026-05-01,F-IF.B.6,D","B,2026-05-02,F-IF.B.6,M"];
  await page.fill("#work",rows.join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"),/2 rows in scope for excluded tests.*1 pair/);
  await page.fill("#work",[...rows,"C,2026-05-02,F-IF.B.6,M","B,2026-05-15,F-IF.B.6,D","B,2026-05-01,F-IF.C.8,M"].join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"),/3 rows with no test, on or after the test, or outside the scope.*2 rows in scope for excluded tests.*1 pair/);
});

test("check whole decisions for both selected IM2 parts in MAP without inferring a failed part", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick","IM2 · Functions");
  await page.fill("#scope","F-IF.C.8a F-IF.C.8b");
  await page.fill("#baseline","2026-05-05");
  const keys = ["Case_A","Case_B","Case_C","Case_D"];
  await page.fill("#scores", keys.map((key,i) =>
    [key,"2026-05-15","IM2","1.1","Spring","Functions",[210,210,180,""][i]].join(",")).join("\n"));
  const work = [
    ...keys.flatMap((key,i) => ["a","b"].map(part => key+",2026-05-01,F-IF.C.8"+part+","+(i===2?"D":"M"))),
    "Case_A,2026-05-12,HSF-IF.C.8,M",
    "Case_A,2026-05-01,F-IF.C.8,U",
    "Case_B,2026-05-06,F-IF.C.8,D",
    "Case_B,2026-05-08,F-IF.C.8a,M",
    "Case_B,2026-05-15,F-IF.C.8,M",
    "Case_C,2026-05-02,F-IF.C.8,U",
    "Case_D,2026-05-02,F-IF.C.8,D",
  ];
  await page.fill("#work",work.join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"),/3 pairs · Pearson r = 1.000/);
  const cards = page.locator("#matches details");
  assert.match(await cards.first().innerText(),/100%.*Earlier review · Recheck F-IF\.C\.8/);
  assert.equal((await cards.first().locator("summary").innerText()).match(/Recheck/g)?.length,1);
  assert.doesNotMatch(await cards.first().textContent(),/Before the test · Recheck/);
  assert.match(await cards.first().locator("dd").first().textContent(),/F-IF.C.8 · Unknown · 2026-05-01/);
  assert.doesNotMatch(await cards.nth(1).locator("dd").first().textContent(),/Developing/);
  assert.match(await cards.nth(1).locator("dd").last().textContent(),/F-IF.C.8 · Developing · 2026-05-06/);
  assert.doesNotMatch(await cards.nth(2).textContent(),/Recheck/);
  assert.match(await cards.nth(3).textContent(),/Excluded.*Recheck/);
  await page.emulateMedia({media:"print"});
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.body.innerText; };
    document.querySelector("#print-group").click();
    return text;
  });
  assert.match(printed,/Earlier review · Recheck F-IF\.C\.8 for 1 included student\./);
  assert.match(printed,/Before the test · Recheck F-IF\.C\.8 for 1 included student\./);
  assert.match(printed,/does not identify a weak part/);
  assert.doesNotMatch(printed,/Case_|2026-05-06/);
  await page.emulateMedia({media:"screen"});
  await page.fill("#work",[...work,"Case_B,2026-05-06,HSF-IF.C.8,M"].join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"),/Duplicate decision/);
});

test("check earlier mastery concerns independently of the latest MAP comparison", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick", "IM3 · Functions");
  await page.fill("#scope", "F-IF.C.8");
  await page.fill("#baseline", "2026-05-05");
  await page.fill("#scores", ["Case_A","Case_B","Case_C","Case_D"].map((key,i) =>
    [key,"2026-05-15","IM3","1.1","Spring","Functions",[180,210,210,""][i]].join(",")).join("\n"));
  await page.fill("#work", [
    "Case_A,2026-05-08,F-IF.C.8,D",
    "Case_A,2026-05-04,F-IF.C.8b,D",
    "Case_A,2026-05-01,F-IF.C.8,M",
    "Case_B,2026-05-07,F-IF.C.8a,M",
    "Case_B,2026-05-05,F-IF.C.8a,U",
    "Case_B,2026-05-09,F-IF.C.8b,D",
    "Case_B,2026-05-05,F-IF.C.8,M",
    "Case_C,2026-05-01,F-IF.C.8a,D",
    "Case_C,2026-05-02,F-IF.C.8,M",
    "Case_D,2026-05-01,F-IF.C.8,M",
    "Case_D,2026-05-02,F-IF.C.8a,U",
  ].join("\n"));
  await page.click("#calc");
  assert.match(await page.innerText("output"), /3 pairs · Pearson r = 1.000/);
  const cards = page.locator("#matches details");
  const earlier = /Earlier review · Recheck F-IF\.C\.8/;
  assert.match(await cards.first().textContent(),earlier);
  assert.doesNotMatch(await cards.first().textContent(),/Before the test · Recheck/);
  assert.match(await cards.nth(1).textContent(), /F-IF\.C\.8a · Unknown · 2026-05-05/);
  assert.match(await cards.nth(1).textContent(), /F-IF\.C\.8b · Developing · 2026-05-09/);
  assert.doesNotMatch(await cards.nth(2).textContent(),/Recheck/);
  assert.match(await cards.nth(3).textContent(),earlier);
  await page.emulateMedia({media:"print"});
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.body.innerText; };
    document.querySelector("#print-group").click();
    return text;
  });
  assert.match(printed,/Earlier review · Recheck F-IF\.C\.8 for 2 included students/);
  assert.match(printed,/Before the test · Recheck F-IF\.C\.8 for 1 included student/);
  assert.doesNotMatch(printed,/Case_|2026-05-04|2026-05-09/);
  await page.emulateMedia({media:"screen"});
  await page.fill("#baseline","");
  await page.click("#calc");
  assert.doesNotMatch(await page.textContent("#cohort"),earlier);
  assert.doesNotMatch(await cards.first().textContent(),/Recheck/);
});

test("omit unresolved mastery warnings from the MAP comparison and strand totals on request", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  const checkbox = page.getByRole("checkbox", { name: "Exclude tests with an unresolved mastery warning" });
  const cards = page.locator("#matches details summary");
  const calculate = async () => {
    await page.click("#calc");
    return page.innerText("output");
  };
  for (const kind of ["area", "overall", "range"]) {
    for (const course of ["IM2", "IM3"]) {
      await page.selectOption("#score-kind", kind);
      const area = kind === "overall" ? "Overall" : "Functions";
      await page.selectOption("#pick", course + " · " + area);
      const parts = course === "IM2";
      const selected = parts ? ["F-IF.C.8a", "F-IF.C.8b"] : ["F-IF.C.8"];
      const other = parts ? "F-IF.C.8" : "F-IF.C.8b";
      const keys = ["Pending_A", "Resolved_B", "Developing_C", "Clear_D", "Missing_E"];
      const scores = keys.map((key, i) => [
        key, "2026-05-15", course, "1.1", "Spring", area,
        i === 4 ? "" : kind === "range" ? "190-201" : i % 2 ? 210 : 180,
      ].join(",")).join("\n");
      const evidence = [
        ...keys.flatMap((key, i) => selected.map(code =>
          [key, "2026-05-02", code, i === 2 ? "D" : "M"].join(","))),
        "Pending_A,2026-05-01," + selected[0] + ",D",
        "Pending_A,2026-05-12," + other + ",D",
        "Pending_A,2026-05-15," + other + ",M",
        "Resolved_B,2026-05-02," + other + ",U",
        "Resolved_B,2026-05-10," + other + ",M",
        "Clear_D,2026-05-01," + other + ",D",
        "Missing_E,2026-05-14," + other + ",U",
      ].join("\n");
      await page.fill("#scope", selected.join(" "));
      await page.fill("#scores", scores);
      await page.fill("#work", evidence);
      await page.fill("#baseline", "2026-05-05");
      assert.match(await calculate(), kind === "range" ? /4 ranges/ : /4 pairs · Pearson r = 0.577/);
      assert.equal(await checkbox.count(), 1);
      assert.equal(await checkbox.isChecked(), false);
      await checkbox.check();
      assert.equal(await page.innerText("output"), "");
      assert.equal(await cards.count(), 0);
      await page.check("#preceding-date");
      const result = await calculate();
      assert.match(result, /2 excluded tests.*2 mastery warnings/);
      assert.match(result, kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1.000/);
      assert.match(await cards.first().innerText(), /Excluded · mastery warning.*Before the test · Recheck/);
      assert.match(await cards.nth(1).innerText(), /Included.*Earlier review · Recheck/);
      assert.match(await cards.last().innerText(), /missing score, preceding date, mastery warning/);
      const group = await page.textContent("#cohort");
      assert.match(group, /Tests included 3 of 5/);
      assert.match(group, parts ? /4 of 6 mastered/ : /2 of 3 mastered/);
      assert.doesNotMatch(group, /Before the test · Recheck|Pending_A|Missing_E/);
      assert.match(group, /Earlier review · Recheck/);
      assert.equal(await page.inputValue("#scores"), scores);
      assert.equal(await page.inputValue("#work"), evidence);
      await checkbox.uncheck();
      assert.match(await calculate(), kind === "range" ? /4 ranges/ : /4 pairs · Pearson r = 0.577/);
    }
  }
});

test("flag later IM2 subpart decisions without changing IM3 MAP matches", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  const work = [
    "Case_A,2026-05-10,F-IF.C.8b,D",
    "Case_A,2026-05-01,F-IF.C.8,M",
    "Case_A,2026-05-01,HSF-IF.C.8a,U",
    "Case_B,2026-05-01,F-IF.C.8,M",
    "Case_C,2026-05-01,F-IF.C.8,D",
    "Case_C,2026-05-10,F-IF.C.8b,U",
    "Case_D,2026-05-01,F-IF.C.8,M",
    "Case_D,2026-05-11,F-IF.C.8a,D",
    "Case_E,2026-05-10,F-IF.C.8b,M",
  ];
  const calculate = async (rows) => {
    await page.fill("#work", rows.join("\n"));
    await page.click("#calc");
    return page.innerText("output");
  };
  const cards = page.locator("#matches details");
  for (const kind of ["area", "range", "overall"]) {
    await page.selectOption("#score-kind", kind);
    const field = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#pick", "IM3 · " + field);
    assert.match(await page.innerText("#format"), /F-IF\.C\.8a and F-IF\.C\.8b.*separately.*combined rows/i);
    await page.fill("#scope", "F-IF.C.8");
    await page.fill("#baseline", "2026-05-05");
    await page.fill("#scores", ["Case_A","Case_B","Case_C","Case_D","Case_E"].map((key,i) =>
      [key,"2026-05-15","IM3","1.1","Spring",field,i === 3 ? "" :
        kind === "range" ? "200-210" : i === 2 ? 180 : 210].join(",")).join("\n"));
    const summary = await calculate(work);
    assert.match(summary,/Decisions used 2026-05-01 · 1 standard .*2 excluded tests/);
    assert.match(summary,kind === "range" ? /3 ranges/ : /3 pairs · Pearson r = 1.000/);
    assert.match(await cards.first().locator("summary").innerText(), /100%.*Recheck F-IF.C.8/);
    const details = await cards.first().locator("dd").textContent();
    assert.match(details,/F-IF.C.8a · Unknown · 2026-05-01/);
    assert.match(details,/F-IF.C.8b · Developing · 2026-05-10/);
    assert.match(details,/No new decision/);
    assert.doesNotMatch(await cards.nth(1).textContent(),/Recheck/);
    assert.doesNotMatch(await cards.nth(2).textContent(),/Recheck/);
    assert.match(await cards.nth(3).textContent(),/Excluded.*missing score.*Recheck/);
    assert.match(await cards.nth(4).textContent(),/Excluded.*missing decision/);
    assert.match(await cards.nth(4).locator("dd").textContent(),/F-IF\.C\.8b · Mastered · 2026-05-10/);
    const group = await page.textContent("#cohort");
    assert.match(group,/Recheck F-IF.C.8 for 1 included student\./);
    assert.match(group,/2 of 3 mastered · 1 developing.*3 without a new decision/);
    assert.doesNotMatch(group,/Case_|2026-05-10/);
  }
  await calculate([...work,"Case_B,2026-05-09,F-IF.C.8a,D"]);
  await page.emulateMedia({media:"print"});
  await page.evaluate(() => {
    window.print = () => { window.printedGroup = document.body.innerText; };
  });
  assert.equal(await page.locator("#scores").isVisible(),false,"Browser printing must hide test rows");
  assert.equal(await page.locator("#matches").isVisible(),false);
  await page.evaluate(() => document.querySelector("#print-group").click());
  const printed = await page.evaluate(() => window.printedGroup);
  assert.match(printed,/Recheck F-IF.C.8 for 2 included students\./);
  assert.doesNotMatch(printed,/Case_|2026-05-10/);
  await page.emulateMedia({media:"screen"});
  await calculate([
    "Case_A,2026-05-12,F-IF.C.8b,M",
    "Case_B,2026-05-15,F-IF.C.8a,D",
    "Case_A,2026-05-03,F-IF.C.8,M",
    ...work,
  ]);
  assert.doesNotMatch(await cards.first().textContent(),/Recheck/);
  assert.doesNotMatch(await cards.nth(1).textContent(),/Recheck/);
  assert.doesNotMatch(await page.textContent("#cohort"),/Recheck F-IF.C.8/);
  assert.match(await calculate([...work,"Case_A,2026-05-10,HSF-IF.C.8b,M"]),/Duplicate decision/);
  assert.equal(await page.textContent("#cohort"),"");
  assert.equal(await cards.count(),0);
});

test("export related decisions alone by request and keep MAP matches incomplete", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4500);
  await page.setViewportSize({ width: 360, height: 850 });
  const click = (name) => page.getByRole("button", { name, exact: true }).click();
  await click("Student progress");
  await page.click("#series-review summary");
  await page.fill("#series-key","A");
  await page.fill("#series-first","2026-05-05");
  await page.fill("#series-last","2026-05-15");
  const rows = page.locator("#series-export");
  const option = page.locator("#series-include-parts");
  const parts = ["A\t2026-05-02\tF-IF.C.8a\tM","A\t2026-05-03\tF-IF.C.8b\tU",
    "A\t2026-05-08\tF-IF.C.8b\tD","A\t2026-05-15\tF-IF.C.8b\tM"].join("\n");
  for (const [scope,course,work] of [
    ["F-IF.C.8a F-IF.C.8b","IM3","A\t2026-05-10\tF-IF.C.8\tM"],
    ["F-IF.C.8","IM2",parts],
  ]) {
    await page.fill("#series-scope",scope);
    await page.fill("#series-"+course,work);
    await click("Compare course decisions");
    assert.match(await page.innerText("#series-message"),/No decisions in scope/);
    assert.equal(await page.locator("#print-student").isVisible(),false);
    assert.equal(await option.isVisible(),true,scope);
    assert.equal(await option.isChecked(),false);
    assert.equal(await rows.inputValue(),"");
    assert.equal(await rows.isVisible(),false);
    await option.check();
    assert.ok(await rows.isVisible());
    assert.equal(await rows.inputValue(),work);
    await option.uncheck();
    assert.equal(await rows.inputValue(),"");
    assert.equal(await rows.isVisible(),false);
    await option.check();
    await page.fill("#series-"+course,"");
    assert.ok(await option.isHidden());
    assert.equal(await rows.inputValue(),"");
  }
  await page.fill("#series-IM2",parts);
  await click("Compare course decisions");
  await option.check();
  const exported = await rows.inputValue();
  await click("Score comparison");
  await page.click("#match");
  await page.selectOption("#score-kind","area");
  await page.selectOption("#pick","IM3 · Functions");
  await page.fill("#scope","F-IF.C.8");
  await page.fill("#work",exported);
  await page.fill("#scores","A,2026-05-15,IM3,1.1,Spring,Functions,210");
  await page.click("#calc");
  const card = page.locator("#matches details");
  assert.match(await card.innerText(),/Excluded.*missing decision/);
  await card.locator("summary").click();
  const detail = await card.locator("dd").innerText();
  assert.match(detail,/No earlier decision.*no credit.*whole standard/is);
  assert.match(detail,/F-IF\.C\.8a · Mastered · 2026-05-02/);
  assert.match(detail,/F-IF\.C\.8b · Developing · 2026-05-08/);
  assert.match(detail,/Quadratic features/);
  assert.match(detail,/Exponential rates/);
  assert.doesNotMatch(detail,/2026-05-03|2026-05-15|Recheck/);
  assert.doesNotMatch(await page.innerText("#cohort"),/Mastered|Developing|A · /);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("carry dated IM2 parts into IM3 MAP review without changing the full-standard score", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4000);
  const click = (name) => page.getByRole("button", {name, exact:true}).click();
  await click("Student progress");
  await page.click("#series-review summary");
  await page.selectOption("#series-target","IM3");
  await page.fill("#series-key","A");
  await page.fill("#series-scope","F-IF.C.8");
  await page.fill("#series-first","2026-04-01");
  await page.fill("#series-last","2026-06-01");
  await page.fill("#series-IM3","A,2026-05-01,F-IF.C.8,M");
  await page.fill("#series-IM2",[
    "A,2026-05-20,F-IF.C.8b,M",
    "A,2026-05-10,F-IF.C.8b,D",
    "A,2026-05-10,HSF-IF.C.8b,D",
    "A,2026-06-02,F-IF.C.8a,U",
  ].join("\n"));
  const option = page.getByRole("checkbox",{name:/Include dated parts/i});
  const rows = page.locator("#series-export");
  await click("Compare course decisions");
  const full = "A\t2026-05-01\tF-IF.C.8\tM";
  assert.equal(await rows.inputValue(),full);
  await option.check();
  const copied = await rows.inputValue();
  assert.equal(copied,[full,"A\t2026-05-10\tF-IF.C.8b\tD","A\t2026-05-20\tF-IF.C.8b\tM"].join("\n"));
  assert.match(await page.textContent("#series-summary"),/Current scope of 1 · 1 mastered/);
  await option.uncheck();
  assert.equal(await rows.inputValue(),full);
  await option.check();
  await page.fill("#series-last","2026-05-18");
  assert.equal(await rows.inputValue(),"");
  assert.equal(await option.count(),0);
  await click("Compare course decisions");
  assert.equal(await option.isChecked(),false);
  await option.check();
  assert.doesNotMatch(await rows.inputValue(),/2026-05-20/);
  await click("Clear student work");
  assert.equal(await page.locator("#series-export").inputValue(),"");
  assert.equal(await option.count(),0);
  await click("Score comparison");
  await page.click("#match");
  await page.selectOption("#score-kind","area");
  await page.selectOption("#pick","IM3 · Functions");
  await page.fill("#scope","F-IF.C.8");
  await page.fill("#work",copied);
  for (const [date, warn] of [["2026-05-15",true],["2026-05-21",false]]) {
    await page.fill("#scores","A,"+date+",IM3,1.1,Spring,Functions,210");
    await page.click("#calc");
    const summary = await page.innerText("#matches details summary");
    assert.match(summary,/100%/);
    assert.equal(summary.includes("Recheck F-IF.C.8"),warn);
  }
});

test("draw and check all three IM3 probability distributions before interpreting the mean", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 360, height: 820 } });
  const report = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url);
  await page.goto(report.href + "#entry-832");
  for (const [stage, values, counts] of [
    ["entry", [1, 2, 3], [15, 25, 10]],
    ["return", [0, 1, 2], [9, 20, 11]],
    ["confirm", [0, 1, 2], [6, 9, 15]],
  ]) {
    if (stage !== "entry") await page.selectOption("#component", stage);
    const question = await page.innerText("#return > p");
    assert.match(question, /probability table.*bar graph.*total/i);
    assert.equal(await page.locator(".key:visible").count(), 0);
    await page.click("#showKey");
    const key = await page.innerText("#return .key");
    const total = counts.reduce((a, b) => a + b);
    const mean = values.reduce((sum, value, i) => sum + value * counts[i], 0) / total;
    const heights = counts.map(count => count + "/" + total);
    assert.ok(key.includes(values.join(", ")), stage);
    assert.ok(key.includes(heights.join(", ")), stage);
    assert.match(key, /bar heights.*zero.*sum to 1/i);
    assert.ok(key.includes(mean.toFixed(2)), stage);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const hint = await page.evaluate(() => objectiveQuestions["IM3-M08-O05"][1][1][3]);
  assert.match(hint, /any value.*interval/i);
  assert.doesNotMatch(hint, /whole number of minutes/i);
});

test("open only earlier direct lessons for all 44 cross-course prerequisites", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 810 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#prerequisites-782-780");
  const links = page.locator('#relation a[href^="#lessons-"]');
  const pairs = await page.evaluate(() => {
    const first = n => db.skills[n - 1]["First lesson"];
    return prerequisiteLinks.filter(([a,b]) => first(a).split(".")[0] !== first(b).split(".")[0])
      .map(([a,b]) => {
        const before = db.lessons.slice(0, db.lessons.findIndex(r => r.Lesson === first(b)));
        const scope = db.skills[a - 1]["All lessons and evidence status"].split(" | ");
        const direct = before.filter(r => r["Skill rows"].split(" | ").includes(String(a))
          && scope.includes(r.Lesson + " direct"));
        return [a,b,direct.map(r => r.Lesson)];
      });
  });
  assert.equal(pairs.length,44);
  let opened = 0;
  for (const [a,b,lessons] of pairs) {
    await page.selectOption("#target", String(b));
    await page.selectOption("#component", String(a));
    assert.deepEqual(await links.evaluateAll(nodes => nodes.map(n => n.hash)),
      lessons.map(id => "#lessons-" + id), a + " → " + b);
    if (a === 780) {
      assert.deepEqual(lessons, ["IM3.4.1"]);
      assert.equal(await page.locator("#relation [data-independent-source]").count(), Number(b === 782));
    }
    if (a === 40) assert.deepEqual(lessons, ["IM1.3.5","IM2.8.3"]);
    if (lessons.length) assert.match(await page.innerText("#relation"), /Check the student's work on skill /);
    for (const [i,id] of lessons.entries()) {
      const [lesson] = await Promise.all([page.context().waitForEvent("page"), links.nth(i).click()]);
      await lesson.waitForLoadState();
      assert.equal(await lesson.locator("#list summary").count(),1);
      assert.ok((await lesson.innerText("#list details[open] summary")).startsWith(id + " · "));
      await lesson.close();
      opened++;
    }
    assert.equal(await page.inputValue("#component"),String(a));
    assert.equal(await page.locator('#sheet a[href^="#lessons-"], .key:visible').count(),0);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.equal(opened,30);
});

test("check the reference angle only on the IM3 task that asks for it", async t => {
  const page = await comparisonPage(t);
  const graph = await page.evaluate(() => ({
    links: checkLinks.filter(([a]) => a === 1005).map(row => row.slice(0, 4)),
    target: db.skills[839],
    earlier: db.skills[1004],
  }));
  assert.deepEqual(graph.links, [[1005, 840, 1, "draft"], [1005, 851, null, "draft"], [1005, 913, null, "draft"]]);
  assert.equal(graph.target["Hard prerequisites"], graph.earlier["Skill ID"]);
  assert.equal(graph.earlier["Direct Common Core"], "");
  assert.equal(graph.earlier["Component Common Core"], "F-TF.A.3");
  await page.getByRole("button", { name: "Prerequisites", exact: true }).click();
  await page.selectOption("#target", "840");
  await page.selectOption("#component", "entry");
  assert.equal(await page.locator("[data-check]").count(), 0);
  assert.match(await page.innerText("#return"), /240°/);
  await page.selectOption("#component", "1005");
  assert.match(await page.innerText("#relation"), /1005 → 840.*Draft.*Weight 1/);
  assert.match(await page.innerText("[data-check]"), /248°/);
  assert.match(await page.innerText("#return"), /−5π\/6/);
  await page.selectOption("#component", "confirm");
  assert.match(await page.innerText("#return"), /23π\/4/);
  assert.equal(await page.locator(".key:visible").count(), 0);
});

test("offer instruction for every prerequisite and keep optional support separate", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#prerequisites-530-448",import.meta.url).href);
  const { links, examples, prompts, extra } = await page.evaluate(() => {
    const keys = prerequisiteLinks.map(([a,b]) => a + ">" + b);
    const extra = checkLinks.filter(([a,b,w]) => w === null && !keys.includes(a + ">" + b) && teachingLink(a,b));
    return { links:keys, examples:Object.keys(workedSteps), prompts:Object.values(workedSteps).flatMap(x => [x[1],x[3]]), extra };
  });
  assert.equal(links.length,139);
  assert.deepEqual(extra,[]);
  assert.deepEqual(examples.sort(),links.sort());
  assert.equal(new Set(prompts).size,278);
});

test("teach the missed operation on all 139 prerequisite links with or without earlier records", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 820 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url + "#prerequisites-891-70");
  const pairs = await page.evaluate(() => prerequisiteLinks.map(([a,b]) => [a,b]));
  const cases = {
    "2>4": [/square.*left to right/is, /36 ÷ 3 × 2.*35 − 24 = 11/],
    "2>7": [/parentheses.*multiply.*add/is, /18.*9.*27/],
    "4>10": [/substitute.*inside.*absolute value/is, /5\(−3\) \+ 2\(4\).*−7.*7/],
    "15>16": [/divide.*both sides/is, /7c = 84.*12.*7 × 12 = 84/],
    "4>17": [/replace.*parentheses.*compare/is, /4\(−5 \+ 2\) − 1.*−13.*yes/i],
    "15>17": [/both sides.*divide/is, /t\/3 = 6.*t = 18.*6 − 8 = −2/],
    "17>19": [/subtract.*both sides.*divide/is, /5x − 7 = 18.*x = 5.*33/],
    "4>32": [/parentheses.*square/is, /3 − 2\(−6\)².*36.*−69/],
    "59>57": [/slope.*intercept/is, /C = 7h \+ 11.*32/],
    "59>106": [/slope.*intercept.*point/is, /−1 = −2\(4\) \+ b.*y = −2x \+ 7/],
    "52>107": [/vertical change.*horizontal change/is, /12\/8 = 3\/2.*undefined.*zero/i],
    "116>113": [/known point.*rate.*subtract/is, /−8.*d − 120 = −8\(t − 6\)/],
    "52>117": [/same order.*slope/is, /−6\/9 = −2\/3.*6\/\(−9\).*−2\/3/],
    "116>117": [/subtract.*negative/is, /y \+ 5 = 3\(x \+ 6\).*12 = 12/],
    "121>129": [/left to right.*trend/is, /negative.*\(3, 8\).*\(4, 9\)/i],
    "107>132": [/slope.*intercept/is, /−2.*y = −2x \+ 31.*25.*13/],
    "137>135": [/association.*both/is, /association.*rain.*both/i],
    "158>164": [/input.*output.*inverse/is, /36 meters.*9 seconds/i],
    "154>166": [/swap.*every.*keep/is, /\(−3, 2\).*\(−3, 8\).*\(5, −6\).*not a function/i],
    "173>172": [/endpoint.*shade/is, /open circle.*−9.*right.*filled circle.*−9.*left/i],
    "181>182": [/at most.*equality/is, /9n \+ 14 ≤ 86.*9n \+ 14 < 86/],
    "192>203": [/both.*at least one/is, /−5 ≤ x < 3.*all real/i],
    "200>210": [/either.*union/is, /\(−∞, −7\) ∪ \[5, ∞\).*−7.*5/],
    "199>211": [/overlap/i, /−8 < x ≤ −1.*exclude.*include/i],
    "220>224": [/whole.*next/is, /4.*36.*5.*45.*6 cm/],
    "180>225": [/positive.*direction/is, /y ≥ −7.*−35/],
    "221>225": [/boundary.*strict/is, /\(0, 6\).*\(2, 0\).*solid.*below/i],
    "218>226": [/off the line/i, /7 > 5.*5 > 5.*boundary.*excluded/i],
    "56>227": [/intercept.*slope/is, /\(0, 5\).*\(2, 2\).*\(0, 9\).*\(6, 0\)/],
    "230>237": [/crossing.*both/is, /\(4, 7\).*3\(4\) − 5 = 7.*11 − 4 = 7.*x = 4/],
    "248>249": [/opposite.*equal/is, /add.*6x − 6x = 0.*subtract.*6x − 6x = 0/i],
    "249>256": [/add.*substitute/is, /7x = 14.*x = 2.*y = 3.*\(2, 3\)/],
    "255>256": [/common multiple/i, /3.*2.*24y.*−24y.*5.*−40y/],
    "218>257": [/both inequalities/i, /5 ≤ 5.*3 < 3.*fails/i],
    "33>271": [/input.*output/is, /8 hours.*96 milligrams/i],
    "286>293": [/subtract 1/i, /1\.3225 − 1 = 0\.3225.*32\.25%/],
    "329>358": [/right.*number line/i, /−0\.4.*closest to zero/i],
    "312>360": [/middle.*mean/is, /8, 12.*\(8 \+ 12\).*10/],
    "399>405": [/denominator.*group/i, /35.*21\/35.*60%/],
    "401>406": [/entire sample/i, /150.*33\/150.*22%/],
    "414>407": [/reference group/i, /62% of.*violin.*morning/i],
    "415>407": [/joint.*marginal/is, /16%.*joint.*44%.*marginal/i],
    "416>408": [/row.*column.*intersection/is, /17.*large.*blue/i],
    "417>408": [/column total/i, /14 \+ 18 = 32.*both days/i],
    "414>412": [/each group/i, /56%.*morning.*41%.*evening.*15 percentage points/i],
    "1012>630": [/intersection.*union/is, /4, 8.*2, 4, 6, 8, 10.*5\/10/],
    "422>427": [/distinct.*one line/is, /R.*S.*both.*line RS/],
    "435>433": [/between.*add/is, /3x.*2x.*5x.*6.*19.*11/],
    "436>437": [/square.*root/is, /−12.*5.*169.*13.*65/],
    "464>463": [/half.*lower.*upper/is, /4\.15 ≤ w < 4\.25.*4\.25.*4\.3/],
    "474>478": [/given.*subtract/is, /180°.*given.*subtract.*congruent/i],
    "52>481": [/change.*same order/is, /−15.*3.*−5.*liters per minute.*undefined/i],
    "106>482": [/slope.*intercept/is, /−2.*3.*9.*−2x.*9/],
    "493>492": [/horizontal.*vertical/is, /−3.*7.*\(−8, 9\).*\(1, 6\)/],
    "474>509": [/corresponding.*sum/is, /∠N.*∠V.*180°.*△LMN ≅ △TUV/],
    "474>511": [/midpoint.*shared/is, /KP = PL.*midpoint.*MP.*reflexive.*three sides/i],
    "476>511": [/arrows.*meet/is, /AD = CD.*BD = ED.*vertical angles.*side-angle-side/i],
    "512>511": [/meet.*included/is, /∠DEF.*∠VWX.*△DEF ≅ △VWX.*∠DFE/],
    "474>515": [/between.*angle-side-angle/is, /∠R.*∠T.*RT = XZ.*angle-side-angle.*angle-angle-side/i],
    "476>515": [/branches.*join/is, /∠D.*∠K.*∠E.*∠L.*DF = KM.*angle-angle-side/i],
    "474>518": [/right.*hypotenuse/is, /AC.*DF.*right angles.*BC.*EF.*hypotenuse.*leg/i],
    "474>519": [/opposite.*base angles/is, /∠Q.*∠R.*given.*PR = PQ.*converse/i],
    "578>579": [/opposite.*adjacent.*degree/is, /15.*17.*8.*61\.9°.*28\.1°/],
    "634>631": [/restrict.*denominator/is, /3, 6, 9, 12.*6, 12.*2\/4/],
    "656>662": [/solid.*overlap/is, /dashed.*solid.*\(2, 5\).*excluded.*\(0, 3\)/i],
    "678>677": [/same.*radicand/is, /−3√7.*2√2/],
    "680>677": [/every term.*product/is, /√300.*√100.*10√3 − 10/],
    "678>681": [/simplify.*coefficients/is, /6√2.*5√2.*3√2.*8√2/],
    "708>709": [/half.*square/is, /−9\/2.*81\/4.*\(x − 9\/2\)²/],
    "706>710": [/isolate.*both signs/is, /25.*±5.*−8.*2/],
    "708>710": [/both sides.*balance/is, /49.*49.*64.*−15.*1/],
    "708>711": [/inside.*outside/is, /16.*32.*2\(x \+ 4\)² − 29.*−4/],
    "721>723": [/subtract.*whole/is, /11x.*3x.*10.*25/],
    "745>735": [/negative sign.*per minute/is, /−5.*decreased.*5 liters per minute.*2 to 9/i],
    "750>751": [/i² = −1.*imaginary terms/is, /12i² = −12.*9 − 4i² = 13/],
    "750>754": [/difference of squares.*i²/is, /9i.*\(x − 9i\)\(x \+ 9i\).*−9i/],
    "750>755": [/principal square root.*both signs/is, /2i√5.*7 ± 2i√5.*−20/],
    "750>757": [/discriminant.*denominator/is, /6i√2.*\(−5 ± 3i√2\)\/7/],
    "753>760": [/zero.*boundary.*once/is, /repeated factor gives −2.*linear factor gives 7.*positive.*Neither zero.*strict/i],
    "753>771": [/each factor.*multiplicity/is, /−8.*multiplicity 2.*0.*multiplicity 3.*3\/4.*multiplicity 1/i],
    "767>819": [/leading terms.*subtract.*remainder/is, /3x \+ 11.*remainder.*14.*y = 3x \+ 11/i],
    "859>862": [/tangent.*horizontal change.*negative/is, /−5\/3.*−1\/4.*A.*B.*C/],
    "853>866": [/left to right.*flat.*negative/is, /negative.*zero.*positive.*decreas/i],
    "868>867": [/combine.*highest.*coefficient/is, /−4x⁵.*degree.*5.*coefficient.*−4.*left.*up.*right.*down/i],
    "879>880": [/original denominator.*cancel.*zero/is, /−7.*hole.*4.*vertical asymptote.*6.*zero/i],
    "800>904": [/base.*exponent.*argument/is, /log₇\(1\/49\) = −2.*4³ = 64/],
    "911>913": [/cosine.*sine.*y\/x/is, /−√3\/2.*1\/2.*−√3.*undefined/],
    "860>926": [/signed radius.*absolute value.*angle/is, /−14\/π.*4\/π.*per radian/i],
    "860>929": [/elapsed time.*horizontal change/is, /3 meters per second.*−2 meters per second.*−2\/3/],
    "939>940": [/basis.*first column.*second column/is, /\(−1, 3\).*\(2, 1\).*\(8, −3\)/],
    "955>956": [/shared binomial.*distributive property/is, /\(4x − 7\)\(3x \+ 2\).*12x² − 13x − 14/],
    "954>960": [/every term.*exponents/is, /−12x³ \+ 21x² − 6x.*−12x³.*cancel/i],
    "937>968": [/2 × 2.*2 × 1.*row/is, /39 \+ 3 = 42.*21 \+ 17 = 38.*80/],
    "777>982": [/degree.*multiplicity.*subtract/is, /9.*3 \+ 2 = 5.*4 nonreal.*2 conjugate pairs/i],
    "448>530": [/bisector.*equal.*add/is, /47°.*94°.*cannot/i],
    "445>574": [/average.*x-coordinates.*y-coordinates/is, /\(3, −2\).*8.*6/],
    "41>640": [/rises.*falls.*rises/is, /minimum.*\(−2, −4\).*maximum.*\(1, 3\).*endpoint/is],
    "173>652": [/open circle.*filled circle/is, /filled circle.*left.*open circle.*right/is],
    "230>655": [/horizontal.*vertical.*both/is, /\(6, −2\).*6 − 8.*4 − 6/],
    "246>655": [/whole expression.*parentheses/is, /4\(2y − 5\) − 3y = −30.*\(−9, −2\)/],
    "49>741": [/same order/i, /−18.*6.*−3.*meters per second/i],
    "954>767": [/every term/i, /−15t⁶.*6t⁴.*− 21t²/],
    "946>978": [/subtract.*exponent/i, /b ≠ 0.*b⁸.*b¹³/],
    "944>981": [/multiply the exponents/i, /v¹⁸.*v¹⁷.*v⁹/],
    "721>779": [/subtract.*both terms/i, /7t − 6.*3t \+ 12.*6/],
    "780>782": [/inner.*outer/i, /x ≥ −6.*x ≥ 0.*−3.*undefined/i],
    "676>783": [/principal square root/i, /7\|m\|√5.*28√5/],
    "680>786": [/outside factor.*both terms/i, /√180.*√225.*6√5 − 15/],
    "681>786": [/like radicals/i, /7√6.*4√6.*3√6.*8√6 \+ √7/],
    "298>987": [/lower index/i, /a₁ = 5.*4 − 1 = 3.*−135/],
    "745>860": [/change in height.*elapsed time/is, /−3.*descended.*3 meters per second.*5 to 9/i],
    "776>870": [/real coefficients.*imaginary part/is, /−4 − 2i.*twice.*degree.*4.*complex/i],
    "40>873": [/left.*x → −∞.*right.*x → \+∞/is, /x → −∞.*y → −∞.*x → \+∞.*y → −∞/],
    "818>883": [/original denominator.*cancel/is, /hole.*\(−2, −3\).*vertical asymptote.*x = 1/i],
    "290>963": [/divide.*two steps.*positive/is, /1\/8.*1\/2.*48.*12/],
    "780>899": [/inner.*outer.*domain/is, /√\(22 − 2t\).*2 ≤ t ≤ 11.*undefined/],
    "157>902": [/exchange.*coordinates.*fixed/is, /\(5, −3\).*\(2, 2\).*x = −6/],
    "52>929": [/vertical change.*horizontal change/is, /−8\/6.*8\/\(−6\).*−4\/3.*undefined.*zero/i],
    "345>825": [/pressure.*response/is, /wasteful.*oppose.*support or oppose/i],
    "347>825": [/population.*selection/is, /walk.*cycling.*random/i],
    "311>831": [/repeated.*each/is, /42.*6.*7.*−3/],
    "356>831": [/squared.*population/is, /80.*4.*√20.*3.*√\(80\/3\)/],
    "1005>840": [/quadrant II.*180°.*25°/is, /quadrant IV.*positive.*360° − 322° = 38°/is],
    "577>838": [/hypotenuse.*opposite/is, /21\/29.*20\/29.*21\/20.*20\/21/],
    "70>891": [/later term/i, /−6.*−13/],
    "218>658": [/boundary/i, /10.*strict/i],
    "205>667": [/nonnegative/i, /all real.*no real/i],
    "8>690": [/like terms/i, /−7p \+ 24/],
    "638>740": [/domain.*range/is, /0 ≤ t ≤ 8.*2 ≤ H ≤ 26/],
    "708>755": [/half/i, /81\/4.*9\/2/],
    "714>756": [/positive.*zero.*negative/is, /36 − 56 = −20.*no real.*36 \+ 56 = 92/i],
    "32>774": [/parentheses/i, /−125.*15.*−103/],
    "32>814": [/denominator/i, /−2.*−4.*undefined/],
    "32>983": [/exponent/i, /12.*4096.*8192/],
    "675>783": [/denominator/i, /fifth root.*all real.*7\/4.*nonnegative/i],
    "753>872": [/factor/i, /−4.*−3.*3.*positive/i],
    "868>878": [/cancel/i, /−9.*degree.*3.*−9/i],
    "141>898": [/observed.*predicted/i, /−1\.5.*1\.5/],
    "942>919": [/y.*x/i, /−7\/3.*undefined/],
  };
  const questions = new Set();
  const lesson = page.locator('#relation a[href^="#teach-"]');
  assert.equal(pairs.length,139);
  assert.equal(Object.keys(cases).length,pairs.length);
  for (const [a,b] of pairs) {
    await page.selectOption("#target", String(b));
    await page.selectOption("#component", String(a));
    assert.equal(await lesson.count(), 1, a + " → " + b);
    const [method,answer] = cases[a + ">" + b];
    assert.equal(await lesson.getAttribute("href"), "#teach-" + b + "-" + a);
    const original = await page.innerText("#sheet");
    const [copy] = await Promise.all([page.waitForEvent("popup"), lesson.click()]);
    await copy.waitForLoadState();
    assert.match(await copy.innerText("#sheet ol"),method);
    const prompt = await copy.innerText("#guided-question");
    assert.ok(!original.includes(prompt) && !questions.has(prompt));
    questions.add(prompt);
    const key = copy.locator(".key");
    assert.ok(await key.isHidden());
    await copy.click("#showKey");
    assert.match(await key.innerText(), answer);
    assert.ok(await copy.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await copy.emulateMedia({media:"print"});
    assert.ok(await key.isHidden());
    assert.ok(await copy.locator("#sheet ol").isVisible());
    assert.ok(await copy.locator("#guided-question").isVisible());
    await copy.emulateMedia({media:"screen"});
    await copy.reload();
    assert.ok(await key.isHidden());
    await copy.getByRole("button", {name:"Return to the target after help"}).click();
    assert.equal(await copy.inputValue("#target"),String(b));
    assert.equal(await copy.inputValue("#component"),"return");
    assert.equal(await copy.locator("#component:focus").count(),1);
    assert.equal(await copy.innerText("#return > p"), await page.innerText("#return > p"), a + " → " + b);
    assert.equal(await copy.locator(".key:visible").count(),0);
    await copy.selectOption("#component","confirm");
    const independent = await copy.innerText("#return > p");
    assert.ok(!original.includes(independent) && independent !== prompt);
    await copy.selectOption("#component", "entry");
    assert.ok(!(await copy.innerText("#sheet")).includes(prompt));
    assert.equal(await copy.locator(".key:visible").count(),0);
    await copy.close();
    assert.equal(await page.innerText("#sheet"),original);
  }
  assert.equal(questions.size,139);
  await page.goto(url + "?invalid#teach-814-70");
  assert.equal(await page.locator("#guided-question").count(),0);
});

test("teach only the matching operation from an IM3 missed step", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 375, height: 830 } });
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  const cases = [
    [["2.2-5","2.2-10","2.2-11"], ["polyChange","polyElapsed","polyRate"], 49, 741],
    [["2.4-2","2.4-3","2.4-6"], ["first-product","second-product"], 954, 767],
    [["4.2-5","4.2-15"], ["fnComposition"], 780, 782],
    [["4.2-6"], ["fnAreaComposition"], 780, 782],
    [["8.3-1"], ["independent-2-mean"], 311, 831],
    [["8.3-1"], ["independent-2-squared-deviation-sum","independent-2-variance","independent-2-standard-deviation"], 356, 831],
    [["8.3-2"], ["independent-4-mean"], 311, 831],
    [["8.3-2"], ["independent-4-standard-deviation"], 356, 831],
    [["8.3-3"], ["independent-8-class1-mean","independent-8-class2-mean"], 311, 831],
    [["8.3-3"], ["independent-8-class1-standard-deviation","independent-8-class2-standard-deviation"], 356, 831],
    [["9.2-1","9.2-8"], ["graphSine","graphCosineFromLengths","graphTangentFromLengths"], 577, 838],
    [["9.2-2"], ["graphCosineFromRatio","graphTangentFromRatio"], 577, 838],
    [["9.2-6","9.2-10","9.2-11"], ["reference-angle"], 1005, 840],
    [["1.5-8","1.5-15","1.5-16"], ["constant"], 708, 755],
    [["1.6-4","1.6-10","1.6-11"], ["discriminant","realCount"], 714, 756],
    [["3.4-1","3.4-4"], ["fnInput","fnDirect"], 32, 774],
    [["4.3-5","4.3-9"], ["fnConvert"], 675, 783],
    [["4.3-6"], ["fnEvenDomain"], 675, 783],
    [["7.3-2","7.3-4"], ["graphReciprocalSubstitute"], 32, 814],
  ];
  for (const [tasks,parts,a,b] of cases) {
    for (const task of tasks) for (const part of parts) {
      await page.goto(url + "?check=" + task + part + "#im3-step-" + task + "." + part);
      const link = page.locator('a[href^="#teach-"]');
      assert.equal(await link.count(),1, task + "." + part);
      assert.equal(await link.getAttribute("href"),"#teach-" + b + "-" + a);
      assert.equal(await page.locator('#sheet a[href^="#teach-"], .key:visible').count(),0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (part === "fnDirect") {
        const [print] = await Promise.all([page.waitForEvent("popup"),link.click()]);
        await print.waitForLoadState();
        assert.match(await print.innerText("#guided-question"),/h\(−5\)/);
        await print.click("#step-return");
        assert.equal(await print.inputValue("#target"),"774");
        await print.close();
        assert.equal(await page.locator("#im3-return").count(),1);
      }
    }
  }
  for (const id of ["2.2-5.polyPlot","2.4-2.first-row","2.4-2.first-term","4.2-5.fnConclusion",
    "8.3-3.independent-8-higher-mean","9.2-2.graphCosecantFromRatio",
    "9.2-6.trig-value","9.2-10.trig-value","9.2-11.trig-value",
    "1.5-8.balance","3.4-1.fnCoefficients","3.4-2.fnYear","4.3-5.fnRoot",
    "4.3-6.fnNegativeDomain","4.3-9.fnReciprocal","7.3-3.graphCostTable"]) {
    await page.goto(url + "?other=" + id + "#im3-step-" + id);
    assert.equal(await page.locator("#im3-return").count(),1,id);
    assert.equal(await page.locator('a[href^="#teach-"]').count(),0,id);
  }
});

test("open the matching IM2 operation for dated IM3 decisions without changing MAP progress", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4500);
  await page.click("#match");
  const keys = ["developing_T", "unknown_T", "conflict_T", "missing_T"];
  const work = [
    "developing_T,2026-09-23,F-IF.C.8,D",
    "developing_T,2026-09-18,F-IF.C.8a,D",
    "developing_T,2026-09-26,F-IF.C.8a,M",
    "developing_T,2026-09-15,F-IF.C.8b,D",
    "developing_T,2026-10-13,F-IF.C.8b,M",
    "unknown_T,2026-09-21,F-IF.C.8,U",
    "unknown_T,2026-09-29,F-IF.C.8a,U",
    "conflict_T,2026-09-19,F-IF.C.8,M",
    "conflict_T,2026-09-28,F-IF.C.8b,D",
    "missing_T,2026-09-21,F-IF.C.8a,D",
  ].join("\n");
  const cards = page.locator("#matches details");
  for (const kind of ["area","range","overall"]) {
    await page.selectOption("#score-kind",kind);
    const field = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#pick","IM3 · " + field);
    await page.fill("#scope","F-IF.C.8");
    await page.fill("#baseline","2026-09-30");
    await page.fill("#scores", keys.map(key =>
      [key,"2026-10-13","IM3","1.1","Fall",field,kind === "range" ? "191-201" : "198"].join(",")).join("\n"));
    await page.fill("#work",work);
    await page.click("#calc");
    const summary = await page.innerText("output");
    assert.match(summary, /2 excluded tests/);
    assert.match(summary, kind === "range" ? /2 ranges/ : /2 pairs/);
    const first = cards.first();
    await first.locator("summary").press("Enter");
    const details = await first.locator("dd").innerText();
    assert.match(details,/F-IF\.C\.8a · Mastered · 2026-09-26 · Quadratic features/);
    assert.match(details,/F-IF\.C\.8b · Developing · 2026-09-15 · Exponential rates/);
    assert.doesNotMatch(details,/2026-09-18|2026-10-13/);
    assert.match(await cards.nth(1).textContent(),/F-IF\.C\.8a · Unknown · 2026-09-29/);
    for (const [i,parts] of ["ab","a","b","a"].entries()) {
      const hrefs = await cards.nth(i).locator('a[href^="#standard-IM2"]').evaluateAll(
        links => links.map(a => a.hash));
      assert.deepEqual(hrefs.sort(), [...parts].map(part => "#standard-IM2-F-IF.C.8" + part));
      assert.equal(await cards.nth(i).locator('a[href="#standard-IM3-F-IF.C.8"]').count(),1);
    }
    assert.match(await page.textContent("#cohort"),/1 of 2 mastered · 1 developing/);
    assert.doesNotMatch(await page.textContent("#cohort"),/_T|2026-09-15|2026-09-26|F-IF.C.8a/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (kind !== "area") continue;
    for (const part of ["a","b"]) {
      const code = "F-IF.C.8" + part;
      const link = first.locator('a[href="#standard-IM2-' + code + '"]');
      const [copy] = await Promise.all([page.context().waitForEvent("page"),link.press("Enter")]);
      await copy.waitForLoadState();
      const panel = copy.locator('[data-entry-standard="' + code + '"]');
      assert.match(await panel.innerText(),/IM2 teacher dashboard/);
      assert.match(await panel.locator("[data-check-method]").innerText(),part === "a" ? /factoring/ : /exponents/);
      assert.doesNotMatch(await copy.innerText("body"),/_T,|developing_T|2026-09-15|198 RIT/);
      assert.equal(await copy.evaluate(() => window.opener === null),true);
      await copy.close();
    }
    assert.equal(await page.innerText("output"),summary);
  }
});

test("use fresh chart data when checking the scale before a ratio comparison", async (t) => {
  const page = await comparisonPage(t);
  const url = page.url().split("#")[0];
  const stages = ["entry","return","confirm"];
  const reference = new Set();
  await page.goto(url+"#shared-344");
  await page.reload();
  for (const stage of stages) {
    await page.selectOption("#component",stage);
    reference.add(await page.getAttribute("#sheet svg","aria-label"));
  }
  assert.equal(reference.size,3);
  await page.goto(url+"#entry-340");
  await page.reload();
  const sheet = page.locator("#sheet");
  for (const [i,[x,y,a,b,max]] of [[24,32,20,0,40],[36,28,0,20,50],[66,84,60,0,100]].entries()) {
    await page.selectOption("#component",stages[i]);
    const svg = sheet.locator("svg");
    const label = await svg.getAttribute("aria-label");
    assert.ok(!reference.has(label), "The earlier scale question uses the same chart. " + label);
    reference.add(label);
    assert.ok(label.includes("A starts at "+a+". B starts at "+b+". Both end at "+max+"."));
    const bars = await svg.locator("rect").evaluateAll(rects => rects.map(r=>Number(r.getAttribute("height"))));
    const heights = [a,b].flatMap(start => [x,y].map(v=>150*(v-start)/(max-start)));
    assert.deepEqual(bars,heights);
    assert.equal(await sheet.locator(".key:visible").count(),0);
    await page.click("#showKey");
    const text = await sheet.locator(".key").innerText();
    const low = Math.min(x,y), high = Math.max(x,y), base = Math.max(a,b);
    assert.ok(text.includes("Chart " + (a ? "A" : "B") + " starts at " + base));
    assert.ok(text.includes((high-base)+"/"+(low-base)) && text.includes(high+"/"+low));
    await page.emulateMedia({media:"print"});
    assert.equal(await sheet.locator(".key:visible").count(),0);
    assert.ok(await svg.isVisible());
    await page.emulateMedia({media:"screen"});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("separate a negative exponent check from direct entry for both later courses", async (t) => {
  const page = await comparisonPage(t);
  const url = page.url().split("#")[0];
  for (const target of [805,895]) {
    await page.goto(url+"#prerequisites-"+target+"-673");
    await page.reload();
    const check = page.locator('[data-check="673"]');
    assert.match(await check.locator(":scope > p").innerText(),/7a²b⁻⁴/);
    const back = await page.innerText("#return > p");
    await page.click("#showKey");
    const answer = await check.locator(".key p").innerText();
    assert.match(answer,/7a²\/b⁴.*b ≠ 0.*a can be zero/);
    const [other] = await Promise.all([page.waitForEvent("popup"),check.locator('a[href="#entry-673"]').last().click()]);
    await other.waitForLoadState();
    assert.match(await other.innerText("#sheet article > p"), /5x⁻³y²/);
    assert.equal(await other.locator(".key:visible").count(),0);
    await other.close();
    await page.selectOption("#component","return");
    assert.equal(await page.innerText("#return > p"),back);
    assert.equal(await page.locator(".key:visible").count(),0);
  }
});

test("compare AP steps only with correct inputs and the same ray", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").first().click();
  await page.fill("#transfer-earlier", "2026-12-01");
  await page.fill("#transfer-current", "2026-12-15");
  const practice = await page.evaluate(() => db.apPractice);
  const row = (id, n, ...errors) => {
    const max = Object.keys(practice[id].parts).length;
    return ["APPC", "transfer.v1", "2026-12-" + (n === 1 ? "01" : "15") + "T12:00:00.000Z",
      id, n, max - errors.length, max, errors.join(",") || "-"].join("\t");
  };
  const run = async (...records) => {
    await page.fill("#transfer-evidence", records.join("\n"));
    await panel.getByRole("button", { name: "Review skill checks" }).click();
  };
  const card = (id) => panel.locator('[data-practice-row="' + id + '"]');
  const compare = (id) => card(id).locator("[data-comparison]").innerText();
  await run(row(854, 1, "trend"), row(854, 2, "first"),
    row(941, 1, "enter", "leave"), row(941, 2, "steady"),
    row(891, 1, "initialG"), row(891, 2, "ratio", "initialG"));
  assert.match(await compare(854), /Now correct · None.*Newly missed · 1/s);
  assert.match(await compare(854), /Attempt 2.*Check part 1 before comparing part 3/s);
  assert.match(await card(854).innerText(), /Missed parts in question order · 3.*Missed parts in question order · 1/s);
  assert.match(await compare(941), /Attempt 1.*Check parts 2, 3 before comparing part 5.*Now correct · 2, 3.*Newly missed · None/s);
  assert.match(await compare(891), /Newly missed · 3.*Missed both times · None/s);
  await run(row(854, 1, "trend"), row(854, 2), row(911, 1, "tangent", "axis"), row(911, 2),
    row(942, 1, "axes"), row(942, 2, "axes"));
  assert.match(await compare(854), /Now correct · 3/);
  assert.match(await compare(911), /Part 5.*different ray.*Now correct · 4\n/s);
  assert.match(await compare(942), /Part 3.*different ray.*Missed both times · None/s);
  assert.equal(await panel.locator("[data-repeat]").count(), 0);
  await run(row(911, 1), row(911, 2), row(911, 3, "axis"), row(942, 1), row(942, 2, "axes"), row(919, 1), row(919, 2, "axes"));
  assert.equal(await panel.locator("[data-repeat]").count(), 0);
  await run(row(911, 1, "axis"), row(911, 2), row(911, 3, "axis"), row(942, 1), row(942, 2), row(942, 3, "axes"));
  assert.match(await compare(911), /Missed both times · 5/);
  assert.match(await card(911).locator("[data-repeat]").innerText(), /skill 942/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test("show missing and unknown decisions by standard for scored MAP tests before matching", async (t) => {
  const page = await comparisonPage(t);
  page.setDefaultTimeout(4000);
  await page.click("#match");
  for (const [course, kind] of [["IM1","overall"], ["IM2","range"], ["IM3","area"]]) {
    await page.selectOption("#score-kind", kind);
    const field = kind === "overall" ? "Overall" : "Functions";
    await page.selectOption("#pick", course + " · " + field);
    const [first, second, known] = (await page.inputValue("#scope")).split(/\s+/);
    await page.fill("#scope", [first, second, known].join(" "));
    const tests = ["A","B","C","D","E","F"].map((key,i) => [
      "Test_" + key, "2026-05-15", course, "1.1", "Spring", field,
      i === 2 ? "" : kind === "range" ? "205-215" : i < 4 ? 205 : 220,
    ].join(","));
    await page.fill("#scores", tests.join("\n"));
    const evidence = [
      "Test_A,2026-05-15," + first + ",M", // Too late.
      "Test_A,2026-05-12," + second + ",U",
      "Test_A,2026-05-03," + second + ",D",
      "Test_A,2026-05-01," + known + ",D",
      "Test_B,2026-05-04," + second + ",U",
      "Test_B,2026-05-05," + second + ",M",
      "Test_B,2026-05-09," + known + ",M",
      "Test_C,2026-05-07," + known + ",U", // No score.
      "No_test,2026-05-07," + known + ",U",
      ...["D","E","F"].flatMap((key) => [first,second,known].map((code) =>
        ["Test_" + key,"2026-05-01",code,key === "D" ? "D" : "M"].join(","))),
    ];
    await page.fill("#work", evidence.join("\n"));
    await page.click("#calc");
    const gaps = page.locator("#decision-gaps");
    assert.equal(await gaps.locator("li").count(), 2);
    assert.match(await gaps.innerText(), /2 tests with scores/);
    assert.deepEqual(await gaps.locator("li").allTextContents(), [
      first + " · 2 missing · 0 unknown", second + " · 0 missing · 1 unknown",
    ]);
    assert.deepEqual(await gaps.locator("a").evaluateAll(links => links.map(a => a.hash)),
      [first,second].map(code => "#standard-" + course + "-" + code));
    assert.doesNotMatch(await gaps.textContent(), /Test_|No_test|2026-/);
    assert.match(await page.innerText("output"), kind === "range" ? /3 ranges.*No correlation/ : /3 pairs · Pearson r = 1.000/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.emulateMedia({media:"print"});
    const printed = await page.evaluate(() => {
      let text;
      window.print = () => { text = document.body.innerText; };
      document.querySelector("#print-group").click();
      return text;
    });
    await page.emulateMedia({media:"screen"});
    assert.match(printed,/2 missing · 0 unknown/);
    assert.doesNotMatch(printed,/Test_|No_test|205-215/);
    await page.fill("#scores", tests.slice(0,3).join("\n"));
    assert.equal(await gaps.count(),0);
    await page.click("#calc");
    assert.equal(await page.innerText("#cohort"),"");
    assert.equal(await gaps.locator("li").count(),2);
    await page.fill("#scores", tests.slice(2).join("\n"));
    await page.click("#calc");
    assert.equal(await gaps.count(),0);
  }
});

test("distinguish the product of constants from cross terms in AP leading coefficients", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").first().click();
  await page.fill("#transfer-earlier", "2026-12-01");
  await page.fill("#transfer-current", "2026-12-15");
  const card = panel.locator('[data-practice-row="868"]');
  const row = (n, errors = "coefficient", id = 868) => {
    const max = id === 868 ? 2 : 4;
    return ["APPC", "transfer.v1", "2026-12-" + (n === 1 && id === 868 ? "01" : "15") + "T12:00:00.000Z",
      id, n, max - (errors === "-" ? 0 : errors.split(",").length), max, errors].join("\t");
  };
  const run = async (...records) => {
    await page.fill("#transfer-evidence", records.join("\n"));
    await panel.getByRole("button", { name: "Review skill checks" }).click();
  };
  const compare = () => card.locator("[data-comparison]").innerText();
  await run(row(1), row(2));
  assert.equal(await card.locator("[data-operation]").getAttribute("data-operation"), "Multiply the constants of two linear factors");
  assert.match(await card.innerText(), /Lesson 11\.3/);
  assert.equal(await card.locator("[data-repeat]").count(), 0);
  assert.match(await compare(), /Part 2.*different products.*Missed both times · None/s);
  await run(row(1), row(2, "-"));
  assert.match(await compare(), /Now correct · None/);
  await run(row(1), row(2), row(3));
  assert.match(await compare(), /Missed both times · 2/);
  assert.equal(await card.locator("[data-operation]").getAttribute("data-operation"), "Combine the cross terms in a product");
  assert.equal(await card.locator("[data-repeat]").count(), 0);
  await run(row(1), row(2), row(1, "constant", 883));
  assert.match(await card.locator("[data-repeat]").innerText({ timeout: 2000 }), /skill 883/);
  await run(row(1), row(2,"degree,coefficient"), row(1, "constant", 883));
  assert.equal(await card.locator("[data-repeat]").count(), 0);
});

test("match AP triangle legs by reference angle before comparing two results", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button", { name: "Student progress", exact: true }).click();
  const panel = page.locator("#transfer-review");
  await panel.locator("summary").first().click();
  await page.fill("#transfer-current", "2026-12-15");
  const card = panel.locator('[data-practice-row="913"]');
  const date = (n) => "2026-12-" + String(n).padStart(2,"0");
  const run = async (n, errors = "leg", prior = n - 1) => {
    await page.fill("#transfer-earlier", prior ? date(prior) : "2026-11-30");
    const records = Array.from({ length: n }, (_, i) => {
      const missed = i + 1 === n ? errors : "leg";
      return ["APPC", "transfer.v1", date(i+1)+"T12:00:00.000Z", 913, i+1,
        missed === "-" ? 5 : 5 - missed.split(",").length, 5, missed].join("\t");
    });
    await page.fill("#transfer-evidence", records.join("\n"));
    await panel.getByRole("button", { name: "Review skill checks" }).click();
  };
  const compare = () => card.locator("[data-comparison]").innerText();
  const angles = [30,45,60,60,45,30,30,45,60,60,45,30];
  const prompts = {30:/hypotenuse 6.*30°/,45:/45°.*hypotenuse 4/,60:/hypotenuse 8.*60°/};
  for (const [i,angle] of angles.entries()) {
    await run(i+1);
    const step = card.locator("[data-operation]");
    assert.equal(await step.getAttribute("data-operation"), "Find the leg opposite " + angle + "°");
    assert.match(await step.innerText(), /Lesson 4\.4/);
    assert.match(await step.innerText(), prompts[angle]);
    if (i === 0) continue;
    const same = angles[i-1] === angle;
    assert.equal(await card.locator("[data-repeat]").count(), Number(same));
    assert.match(await compare(), same ? /Missed both times · 2/ : /Part 2.*different reference angles.*Missed both times · None/s);
  }
  await run(2, "-");
  assert.match(await compare(), /Now correct · None/);
  await run(5, "-", 2);
  assert.match(await compare(), /Now correct · 2/);
  await run(4, "reference,leg");
  assert.match(await compare(), /Check part 1 before comparing part 2/);
  assert.equal(await card.locator("[data-repeat]").count(), 0);
});

test("flag questionable mastery in each student strand even when no matched decision drops", async (t) => {
  const page = await comparisonPage(t);
  await page.getByRole("button",{name:"Student progress",exact:true}).click();
  await page.click("#series-review summary");
  await page.fill("#series-key","Case_T");
  await page.fill("#series-first","2026-05-05");
  await page.fill("#series-last","2026-05-14");
  await page.fill("#series-scope","F-IF.C.8 A-REI.B.4");
  const decisions = ["Case_T,2026-05-01,F-IF.C.8,D","Case_T,2026-05-08,F-IF.C.8,M",
    "Case_T,2026-05-01,A-REI.B.4,M"];
  await page.fill("#series-IM2",["Case_T,2026-05-09,F-IF.C.8a,U","Case_T,2026-05-08,F-IF.C.8b,D",
    "Case_T,2026-05-10,A-REI.B.4a,D"].join("\n"));
  const run = async rows => {
    await page.fill("#series-IM3",rows.join("\n"));
    await page.getByRole("button",{name:"Compare course decisions"}).click();
    return page.locator("#series-summary > h3 + p").allTextContents();
  };
  const totals = await run(decisions);
  assert.equal(totals.length,2);
  for (const line of totals) {
    assert.doesNotMatch(line,/0 to recheck/);
    assert.match(line,/Check 1 mastery decision against related work/);
  }
  assert.match(totals.join(" "),/0 → 1 mastered · 1 gained/);
  assert.equal((await page.inputValue("#series-export")).split("\n").length,3);
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.querySelector("#student-copy").textContent; };
    document.querySelector("#print-student").click();
    return text;
  });
  assert.equal(printed.match(/Check 1 mastery decision against related work/g)?.length,2);
  assert.doesNotMatch(printed,/Case_T|0 to recheck/);
  const resolved = await run([...decisions, "Case_T,2026-05-13,F-IF.C.8,M","Case_T,2026-05-12,A-REI.B.4,D"]);
  assert.doesNotMatch(resolved.join(" "),/against related work/);
  assert.match(resolved.join(" "),/1 to recheck/);
});

test("separate MAP strand declines from related mastery concerns in the selected standard totals", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick","IM3 · Functions");
  await page.fill("#scope","F-IF.C.8");
  await page.fill("#baseline","2026-05-05");
  const keys = ["Case_A","Case_B","Case_C","Case_D"];
  await page.fill("#scores",keys.map((key,i) =>
    [key,"2026-05-15","IM3","1.1","Spring","Functions",[210,210,180,""][i]].join(",")).join("\n"));
  const work = [
    ...keys.map(key => key+",2026-05-01,F-IF.C.8,M"),
    "Case_A,2026-05-08,F-IF.C.8,M","Case_A,2026-05-09,F-IF.C.8a,U","Case_A,2026-05-10,F-IF.C.8b,D",
    "Case_B,2026-05-07,F-IF.C.8b,D","Case_C,2026-05-14,F-IF.C.8,D","Case_D,2026-05-13,F-IF.C.8a,D",
  ];
  const run = async (rows) => {
    await page.fill("#work",rows.join("\n"));
    await page.click("#calc");
    assert.match(await page.innerText("output"),/3 pairs · Pearson r = 1.000/);
    return page.locator("#cohort details summary, #cohort dd").allTextContents();
  };
  const flagged = await run(work);
  assert.equal(flagged.length,2);
  for (const line of flagged) {
    assert.match(line,/2 of 3 mastered.*1 changed from mastered to developing.*Check 2 mastery decisions against related work/);
  }
  const resolved = await run([...work, "Case_A,2026-05-11,F-IF.C.8,M"]);
  assert.match(resolved[0],/Check 1 mastery decision against related work/);
  await page.fill("#baseline","");
  const unpaired = await run(work);
  assert.match(unpaired[0],/Check 2 mastery decisions against related work/);
  assert.doesNotMatch(unpaired[0],/changed from|matched/);
  await page.emulateMedia({media:"print"});
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.body.innerText; };
    document.querySelector("#print-group").click();
    return text;
  });
  assert.match(printed,/Check 2 mastery decisions against related work/);
  assert.doesNotMatch(printed,/Case_/);
});

test("identify preceding UTC decisions and let teachers withhold uncertain MAP tests without reviving an older score", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  await page.selectOption("#pick","IM2 · Algebra and number");
  await page.fill("#scope","N-CN.C.7");
  await page.fill("#scores", ["Before","Check","Missing","Older"].map((key,i) =>
    [key,"2026-12-16","IM2","1.1","Winter","Algebra and number",[180,210,"",200][i]].join(",")).join("\n"));
  const rows = [
    "Before,2026-12-14,N-CN.C.7,D","Before,2026-12-15,F-IF.B.6,M",
    "Check,2026-12-01,N-CN.C.7,D","Check,2026-12-15,N-CN.C.7,M",
    "Missing,2026-12-15,N-CN.C.7,M","Older,2026-12-14,N-CN.C.7,M",
    "Older,2026-12-16,N-CN.C.7,D",
  ];
  await page.fill("#work",rows.join("\n"));
  await page.click("#calc");
  const heading = page.locator("#matches details summary");
  assert.match(await heading.nth(1).innerText(),/Included.*Check 2026-12-15 against the school test day/);
  assert.doesNotMatch(await heading.first().innerText(),/school test day/);
  assert.match(await page.innerText("output"),/2 tests.*preceding date.*3 pairs/);
  const omit = page.getByRole("checkbox",{name:/Exclude tests with a decision on the preceding date/});
  await omit.check();
  assert.equal(await page.innerText("output"),"");
  assert.equal(await heading.count(),0);
  await page.click("#calc");
  assert.match(await heading.nth(1).innerText(),/Excluded · preceding date/);
  assert.match(await heading.nth(2).innerText(),/Excluded · missing score, preceding date/);
  assert.match(await page.innerText("#cohort"),/Tests included 2 of 4.*2 tests.*preceding date/s);
  assert.match(await page.innerText("output"),/2 excluded tests.*2 pairs/);
  assert.match(await heading.last().innerText(),/Included · 1 of 1 mastered/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.emulateMedia({media:"print"});
  const printed = await page.evaluate(() => {
    let text;
    window.print = () => { text = document.body.innerText; };
    document.querySelector("#print-group").click();
    return text;
  });
  assert.match(printed,/2 tests.*preceding date/s);
  assert.doesNotMatch(printed,/2026-12-15|Older,|Before,|N-CN\.C\.7,M/);
  await page.emulateMedia({media:"screen"});
  await page.uncheck("#preceding-date");
  await page.click("#calc");
  assert.match(await page.innerText("output"),/3 pairs/);
  await page.fill("#work",rows.map(row=>row.replace("2026-12-15","2026-12-13")).join("\n"));
  await page.click("#calc");
  assert.doesNotMatch(await page.innerText("output"),/preceding date/);
  assert.doesNotMatch(await page.innerText("#cohort"),/preceding date/);
});

test("teach the full IM2 system and keep each IM3 return question independent of the example", async t => {
  const browser = await chromium.launch({ channel:"chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport:{width:375,height:820} });
  const url = new URL("../../../outputs/hs-curriculum-review.html",import.meta.url).href;
  await page.goto(url+"#teach-756-714");
  const question = await page.innerText("#guided-question");
  await page.click("#step-return");
  const task = await page.innerText("#return > p");
  const equation = question.match(/of (.*? = 0)/)[1];
  assert.ok(!task.includes(equation),equation+" already solved during instruction");
  await page.goto(url+"?system#teach-658-218");
  assert.match(await page.innerText("#sheet ol"),/every inequality.*one false/is);
  await page.click("#step-return");
  await page.click("#showKey");
  assert.match(await page.innerText(".key"),/2 > 2 is false/);
  await page.selectOption("#target","740");
  await page.click("#showKey");
  assert.match(await page.innerText(".key"),/t = −2.*before launch/i);
  assert.doesNotMatch(await page.innerText(".key"),/negative zero/);
  await page.selectOption("#target","814");
  await page.selectOption("#component","confirm");
  await page.click("#showKey");
  assert.match(await page.innerText(".key"),/vertical asymptote.*x = 2.*horizontal asymptote.*y = 3/is);
});

test("confirm AP rational function end behavior for four degree cases after help", async t => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375,height:810}});
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html#confirm-878",import.meta.url).href);
  assert.match(await page.innerText("#return > p"),/degrees and leading coefficients.*D\. \(−6x⁴ \+ 2\)\/\(3x² \+ 1\)/s);
  assert.equal(await page.locator(".key:visible").count(),0);
  await page.click("#showKey");
  const key = await page.innerText(".key");
  assert.match(key,/\(1, 2\).*\(−2, 1\).*\(2, 2\).*\(−3, 2\).*\(2, 1\).*\(1, 1\)/s);
  assert.match(key,/\(4, 2\).*\(−6, 3\).*−2x².*both ends.*−∞.*no horizontal or slant/is);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.emulateMedia({media:"print"});
  assert.ok(await page.locator(".key").isHidden());
});

test("avoid equivalent quadratic equations across discriminant practice and independent confirmation", async t => {
  const page = await comparisonPage(t);
  const prompts = await page.evaluate(() => {
    const steps = workedSteps["714>756"];
    return [steps[1],steps[3],prerequisiteTasks[714][0],
      ...[714,756].flatMap(id => [entryTasks[id][0],prerequisiteTasks[id].at(-2),confirmationTasks[id][0]])];
  });
  const quadratics = prompts.flatMap(prompt => [...prompt.matchAll(/(−?\d*)x² ([+−]) (\d*)x ([+−]) (\d+) = 0/gu)]);
  assert.equal(quadratics.length,24);
  const seen = new Map();
  for (const [text,a,s,b,r,c] of quadratics) {
    const lead = a==="−" ? -1 : Number(a.replace("−","-") || 1);
    const terms = [(s==="−"?-1:1)*Number(b||1)/lead,(r==="−"?-1:1)*Number(c)/lead].join(",");
    assert.ok(!seen.has(terms),text+" repeats "+seen.get(terms));
    seen.set(terms,text);
  }
  const answer = await page.evaluate(() => confirmationTasks[756][1]);
  assert.match(answer,/169 − 48 = 121.*two rational/);
});

test("check combined multiplicity and residual patterns in all three AP worksheets", async t => {
  const page = await comparisonPage(t);
  const sets = await page.evaluate(() => [entryTasks,prerequisiteTasks,confirmationTasks].map(
    items => [items[872].slice(-2),items[898].slice(-2)]
  ));
  for (const [i,[[task,answer],[question,key]]] of sets.entries()) {
    assert.match(task,[/x² − 9.*2x − 6/,/x² − 36.*2x − 12/,/x² − 25.*2x \+ 10/][i]);
    assert.match(answer,[/3 \+ 2 = 5.*cross/,/3 \+ 1 = 4.*touch/,/2 \+ 3 = 5.*cross/][i]);
    assert.match(question,/plot.*residual.*pattern/is);
    assert.match(key,/too low.*too high/is);
  }
});

test("keep the original target after a worked example on every nested prerequisite path", async t => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375,height:810}});
  page.setDefaultTimeout(3500);
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  await page.goto(url+"#prerequisites-774");
  const paths = await page.evaluate(() => {
    const targets = [...new Set(prerequisiteLinks.map(([,b]) => b))];
    const paths = [];
    function walk(path) {
      const links = prerequisiteLinks.filter(([,b]) => b === path.at(-1));
      if (!links.length && path.length > 2) paths.push(path.map(String));
      for (const [a] of links) walk([...path,a]);
    }
    for (const n of targets) walk([n]);
    return paths;
  });
  assert.equal(paths.length,15);
  for (const path of paths) {
    await page.selectOption("#target",path[0]);
    const prompts = [await page.innerText("#return > p")];
    for (const step of path.slice(1,-1)) {
      await page.click('[data-earlier="' + step + '"]');
      prompts.push(await page.innerText("#return > p"));
    }
    await page.selectOption("#component",path.at(-1));
    await page.click("#showKey");
    const [copy] = await Promise.all([page.waitForEvent("popup"),page.click('#relation a[href^="#teach-"]')]);
    await copy.waitForLoadState();
    assert.equal(copy.url(),url+"#teach-"+path.at(-2)+"-"+path.at(-1)+"-via-"+path.slice(0,-2).join("-"));
    await copy.reload();
    assert.equal(await copy.locator(".key:visible").count(),0);
    await copy.click("#step-return");
    for (let i=prompts.length-1;i>=0;i--) {
      await copy.reload();
      assert.equal(await copy.inputValue("#target"),path[i]);
      assert.equal(await copy.inputValue("#component"),"return");
      assert.equal(await copy.innerText("#return > p"),prompts[i]);
      assert.equal(await copy.locator(".key:visible,[data-check]").count(),0);
      const back = copy.locator("[data-return]");
      assert.equal(await back.count(),Number(i>0),path.join(" → "));
      if(i) {
        assert.ok((await back.innerText()).startsWith("Return to target " + path[i-1] + " ·"));
        await back.click();
      }
    }
    await copy.close();
    assert.equal(await page.inputValue("#component"),path.at(-1));
  }
  await page.goto(url+"?invalid#teach-4-2-via-814-999");
  await page.click("#step-return");
  assert.equal(await page.inputValue("#target"),"4");
  assert.equal(await page.locator("[data-return]").count(),0);
});

test("separate earlier examples from the geometry, graph and system checks in IM1 and IM2", async t => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375,height:820}});
  const url = new URL("../../../outputs/hs-curriculum-review.html",import.meta.url).href;
  for (const [hash,pattern] of [
    ["confirm-448",/x = 11.*37°.*74°.*equal parts/],
    ["teach-574-445",/−8.*4.*−2.*7.*5.*1.*6 units right.*6 down/s],
    ["prerequisites-652-173",/x < −4.*open circle.*x ≥ −4.*filled circle/s],
    ["confirm-655",/−3, −1.*5x.*−15.*−1 − 2\(−3\) = 5.*−3.*−5/s],
  ]) {
    await page.goto(url+"?item="+hash+"#"+hash);
    assert.equal(await page.locator(".key:visible").count(),0);
    if (!hash.startsWith("teach")) await page.click("#showKey");
    assert.match(await page.innerText("#sheet"),pattern);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});

test("use new deviations and triangle lengths before IM3 confirmation", async t => {
  const page = await comparisonPage(t);
  const [rods,trip,triangle] = await page.evaluate(() => [
    workedSteps["356>831"][2].join(" "),workedSteps["356>831"][4],workedSteps["577>838"][2].join(" "),
  ]);
  assert.match(rods,/52.*13.*√13/);
  assert.match(trip,/80.*√20.*√\(80\/3\)/);
  assert.match(triangle,/35\/37.*12\/37.*35\/12/);
});

test("require unlike radical terms, systematic sampling and the first included term in IM3", async t => {
  const page = await comparisonPage(t);
  const [radicals,sampling,sums] = await page.evaluate(() => [
    confirmationTasks[786],confirmationTasks[825],
    [entryTasks,prerequisiteTasks,confirmationTasks].map(tasks => tasks[987].slice(-2))
  ]);
  assert.match(radicals[0],/2√\(5d\).*d ≥ 0/);
  assert.match(radicals[1],/3√10 \+ 2√\(5d\).*unlike/i);
  assert.match(sampling[0],/random.*first ten.*every tenth/i);
  assert.match(sampling[1],/C.*systematic/i);
  for (const [q,key] of sums) {
    assert.match(q,/why.*coefficient/i);
    assert.match(key,/coefficient.*k = 1/);
  }
});

test("confirm AP course operations after checking the earlier skill", async t => {
  const browser = await chromium.launch({channel:"chrome"});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:375,height:810}});
  const url = new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href;
  for (const [id,prompt,answer] of [
    [860,/east.*12.*15.*4.*average velocity.*average speed/is,/−8 m.*−2 m\/s.*14 m.*3\.5 m\/s/s],
    [870,/double zero at 4 \+ 2i.*monic quadratic/i,/4 − 2i.*twice.*x² − 8x \+ 20.*degree.*10/is],
    [873,/sign of p\(0\)/,/below.*p\(0\).*negative/i],
    [883,/holes.*\(3, −1\).*\(2, −2\).*zero.*quadratic/i,/x² − 5x \+ 6.*−1.*−2.*x = 5.*x = −1.*y = 2/s],
    [899,/f\(g\(x\)\).*g\(f\(x\)\).*domain/i,/4x² − 24x \+ 37.*x ≤ 3.*4 − 2x².*x ≥ 0.*17.*2/s],
    [929,/1\.1.*3\.1.*direction/i,/1\.62, 0\.513.*left and up.*2\.42, 0\.693.*right and up/s],
  ]) {
    await page.goto(url+"?question="+id+"#confirm-"+id);
    assert.equal(await page.inputValue("#target"),String(id));
    assert.equal(await page.inputValue("#component"),"confirm");
    assert.match(await page.innerText("#return > p"),prompt,String(id));
    const key = page.locator("#return .key");
    assert.ok(await key.isHidden());
    await page.click("#showKey");
    assert.match(await key.innerText(),answer,String(id));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.emulateMedia({media:"print"});
    assert.ok(await key.isHidden());
    await page.emulateMedia({media:"screen"});
  }
});

test("check the preceding date on whole and part decisions before matching MAP results", async (t) => {
  const page = await comparisonPage(t);
  await page.click("#match");
  for (const [course, code, related, extra] of [
    ["IM1", "F-IF.C.7a", "F-IF.C.7", "F-IF.C.7d"],
    ["IM2", "F-IF.C.8a", "F-IF.C.8", "F-IF.C.8b"],
    ["IM3", "F-IF.C.8", "F-IF.C.8a", "F-IF.B.6"],
  ]) {
    await page.selectOption("#pick", course + " · Functions");
    await page.fill("#scope", code);
    await page.fill("#scores", ["Check", "Keep"].map((key) =>
      [key, "2026-05-15", course, "1.1", "Spring", "Functions", "210"].join(",")).join("\n"));
    const work = [
      "Check,2026-05-01," + code + ",M",
      "Check,2026-05-09," + related + ",D",
      "Keep,2026-05-01," + code + ",D",
      "Keep,2026-05-14," + extra + ",M",
      "Keep,2026-05-15," + related + ",U",
    ];
    const run = async (...rows) => {
      await page.fill("#work", [...work, ...rows].join("\n"));
      await page.click("#calc");
      return page.locator("#matches summary").allTextContents();
    };
    await page.check("#preceding-date");
    assert.match((await run())[0], /Included.*Recheck/);
    const resolution = "Check,2026-05-14," + related + ",M";
    const [flag, keep] = await run(resolution);
    assert.match(flag, /Excluded · preceding date.*Check 2026-05-14 against the school test day/);
    assert.ok(flag.includes(related), flag);
    assert.match(keep, /Included · 0 of 1 mastered/);
    assert.doesNotMatch(keep, /school test day/);
    assert.match(await page.innerText("#cohort"), /Tests included 1 of 2.*1 test has a decision on the preceding date/s);
    await run(resolution, "Check,2026-05-14," + code + ",D");
    assert.match(await page.innerText("output"), /1 test has a decision on the preceding date/);
    await page.uncheck("#preceding-date");
    const [included] = await run(resolution);
    assert.match(included, /Included · 1 of 1 mastered.*school test day/);
    assert.doesNotMatch(included, /Recheck/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
});
