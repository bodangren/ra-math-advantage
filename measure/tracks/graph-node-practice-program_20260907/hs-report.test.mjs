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
  await t.test("open a component check only from a target skill", async () => {
    await tab("MAP alignment");
    await page.fill("#search", "A-CED.A.1");
    assert.ok((await page.locator("#list [data-row]").count()) > 0);
    assert.equal(await page.locator("#list [data-target]").count(), 0);
  });
  await t.test("avoid double counting broader statistics standards", async () => {
    await tab("Student progress");
    for (const part of ["6.SP.B.5c", "6.SP.B.5d"]) {
      await page.fill("textarea", "6.SP.B.5 D M\n" + part + " D M");
      await tab("Summarize evidence");
      assert.match(await page.locator("output").innerText(), /broader code/);
    }
    await page.fill("textarea", "6.SP.B.5c D M\n6.SP.B.5d U M");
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

test("show the candidate prerequisite and a separate return task without granting credit", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 390, height: 850 } });
  await page.goto(new URL("../../../outputs/hs-curriculum-review.html", import.meta.url).href);
  const tab = page.getByRole("button", { name: "Prerequisites", exact: true });
  assert.equal(await tab.count(), 1);
  await tab.click();
  const ids = await page.locator("#target option").evaluateAll((opts) => opts.map((o) => o.value));
  assert.equal(new Set(ids).size, 111);
  let support = 0,
    draft = 0,
    reviewed = 0,
    soft = 0;
  const questions = new Map();
  const returns = new Set();
  for (const id of ids) {
    await page.selectOption("#target", id);
    const earlier = await page
      .locator("[data-check]")
      .evaluateAll((items) => items.map((el) => el.dataset.check));
    assert.ok(earlier.length && !earlier.includes(id));
    if (id === "755") assert.deepEqual(earlier, ["708", "750"]);
    if (id === "710") assert.deepEqual(earlier, ["706", "708"]);
    if (id === "711") assert.deepEqual(earlier, ["708"]);
    if (id === "919") assert.deepEqual(earlier, ["942"]);
    if (id === "940") assert.deepEqual(earlier, ["939"]);
    for (const check of earlier) {
      await page.selectOption("#component", check);
      assert.equal(await page.locator(".key:visible").count(), 0);
      const text = await page.locator("#relation").innerText();
      if (/Optional support/.test(text)) {
        support++;
        assert.doesNotMatch(text, /Weight/);
        assert.match(text, /Draft/);
      } else if (/Draft/.test(text)) draft++;
      else {
        assert.match(text, /Reviewed/);
        reviewed++;
      }
      if (/Weight 0\.5/.test(text)) soft++;
      else if (!/Optional support/.test(text)) assert.match(text, /Weight 1/);
      const items = await page.locator("#sheet article > p").allTextContents();
      assert.equal(items.length, 2);
      assert.ok(items.every((q) => q.length > 15));
      if (questions.has(check)) assert.equal(questions.get(check), items[0]);
      questions.set(check, items[0]);
      returns.add(items[1]);
      await page.locator("#showKey").click();
      const answers = await page.locator(".key:visible p").allTextContents();
      assert.equal(answers.length, 2);
      assert.ok(answers.every((answer) => answer.length > 5));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  }
  assert.deepEqual([draft, reviewed, soft, support], [95, 27, 4, 6]);
  assert.equal(questions.size, 89);
  assert.equal(returns.size, 111);
  for (const q of questions.values()) assert.ok(!returns.has(q));
  await page.selectOption("#target", "710");
  assert.match(await page.locator("#targetName").innerText(), /IM2 12.5 · IM3 1.5/);
  await page.selectOption("#target", "755");
  assert.match(await page.locator("#relation").innerText(), /IM2 12.5 · IM3 1.5/);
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
  assert.equal(await page.locator("[data-check]").getAttribute("data-check"), "937");
  await page.getByRole("button", { name: /Next target 940/ }).click();
  assert.equal(await page.locator("#target").inputValue(), "940");
  await page.selectOption("#target", "919");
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
    if (optional.join() !== ["221>656", "486>488", "52>49", "52>50", "927>928", "937>939"].join())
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
  assert.equal(new Set(pairs.expected).size, 1735);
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
    [825, 345, "required"],
    [860, 745, "required"],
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
