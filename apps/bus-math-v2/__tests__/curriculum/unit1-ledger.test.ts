import { describe, expect, it } from "vitest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import graph from "../../curriculum/skill-graph/blueprints.json";
import instruction from "@/lib/curriculum/reviewed-instruction.json";

const lessons = buildPublishedCurriculumSeedPlan().lessons.filter(
  ({ unitNumber }) => unitNumber === 1,
);

function text(lesson: number, phase: string) {
  return lessons[lesson - 1].phases
    .find(({ phaseKey }) => phaseKey === phase)!
    .sections.map(({ content }) => content.markdown ?? content.content)
    .filter(Boolean)
    .join("\n\n");
}

function rows(markdown: string) {
  return markdown
    .split("\n")
    .filter((row) => row.startsWith("| "))
    .map((row) =>
      row
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim().replace(/[$,*]/g, "")),
    );
}

describe("Business Math ledger checks", () => {
  it("balances both sides after correcting the two accounts in the Lesson 2 opening report", () => {
    const story = text(2, "hook");
    const dollars = (label: string) =>
      Number(
        story
          .split(label)[1]
          ?.match(/\$([\d,]+)/)?.[1]
          .replaceAll(",", ""),
      );
    const assets = dollars("Total Assets");
    const claims = dollars("Total Liabilities + Equity");
    const insurance = dollars("Prepaid Insurance");
    const deferredRevenue = dollars("Deferred Revenue");
    expect(assets + insurance - deferredRevenue).toBe(8660);
    expect(claims - insurance + deferredRevenue).toBe(8660);
    expect(assets - claims).toBe(1500);
    expect(story).toContain("$1,500");
    expect(story).not.toContain("$1,450");
  });

  it("describes the retry rules for the Lesson 1 exit ticket", () => {
    const ticket = lessons[0].activities.find(({ key }) => key === "unit-1-lesson-1-activity-3")!;
    expect(ticket.props.allowRetry).toBe(true);
    expect(ticket.props.maxAttempts ?? ticket.gradingConfig?.maxAttempts).toBeUndefined();
    expect(text(1, "assessment")).toMatch(/try again/i);
    expect(JSON.stringify(lessons)).not.toMatch(/retry once if you|each retry randomizes/i);
  });

  it("reconciles the corrected posting against the ledger total", () => {
    const checks = instruction["2"][5].checks;
    expect(checks.map((q) => q.answer)).toEqual([640 - 460, 2100 - 460 + 640]);
  });

  it("distinguishes the cost sold from the stock on hand for the same sale", () => {
    const fifo = instruction["6"][1].checks.map((q) => q.answer);
    const lifo = instruction["6"][2].checks.map((q) => q.answer);
    expect(fifo).toEqual([5 * 20 + 2 * 25, 7 * 25]);
    expect(lifo).toEqual([7 * 25, 5 * 20 + 2 * 25]);
    expect(fifo[0]).not.toEqual(fifo[1]);
  });

  it("matches the opening ledger example to the sort and sentence activities", () => {
    expect(text(2, "guided_practice")).not.toContain("Record the account name in column A");
    expect(text(2, "independent_practice")).toMatch(/sort a separate set/i);
    expect(text(2, "independent_practice")).toContain("SUMIF");
    expect(text(3, "guided_practice")).toMatch(/fill in each blank/i);
    expect(text(3, "guided_practice")).not.toContain("B19");
  });

  it("checks the target volume by substitution without a desktop command", () => {
    const lesson = buildPublishedCurriculumSeedPlan().lessons.find(
      (l) => l.slug === "unit-8-lesson-6",
    )!;
    expect(JSON.stringify(lesson.phases)).not.toContain("Goal Seek");
    expect(JSON.stringify(lesson.phases)).toContain("300 × 30");
  });

  it("closes the signed account list at the opening balances of Lesson 3", () => {
    const accounts = Object.fromEntries(
      rows(text(2, "guided_practice")).map(([account, value]) => [account, Number(value)]),
    );
    const total = (...names: string[]) => names.reduce((sum, name) => sum + accounts[name], 0);
    const assets = total(
      "Cash",
      "Accounts Receivable",
      "Office Equipment",
      "Prepaid Insurance",
      "Office Supplies",
    );
    const liabilities = total(
      "Bank Loan",
      "Accounts Payable",
      "Accrued Wages",
      "Deferred Revenue",
      "Credit Card Balance",
    );
    const equity = total(
      "Sarah's Capital",
      "Retained Earnings",
      "Current Net Income",
      "Sarah's Drawings",
    );
    expect(accounts["Sarah's Drawings"]).toBe(-500);
    expect([assets, liabilities, equity]).toEqual([8760, 5150, 3610]);
    expect(assets - liabilities - equity).toBe(0);
  });

  it("preserves balance after each event, including two exchanges of assets", () => {
    const table = rows(text(3, "independent_practice")).filter(([label]) =>
      /^([1-7]|Opening)$/.test(label),
    );
    let assets = 8760,
      liabilities = 5150,
      equity = 3610;
    const expected = [["Opening", assets, liabilities, equity]];
    const changes = [
      [3000, 3000, 0],
      [1200 - 1200, 0, 0],
      [0, 500, -500],
      [1500 - 1500, 0, 0],
      [-200, -200, 0],
      [2000, 0, 2000],
      [-600, -600, 0],
    ];
    changes.forEach(([a, l, e], index) => {
      assets += a;
      liabilities += l;
      equity += e;
      expect(assets - liabilities - equity).toBe(0);
      expected.push([String(index + 1), assets, liabilities, equity]);
    });
    expect(table.map(([event, ...amounts]) => [event, ...amounts.map(Number)])).toEqual(
      expected.slice(0, 6),
    );
    expect(text(3, "independent_practice")).not.toMatch(/13,560|12,960|7,850|5,110/);
    const workbook = lessons[2].activities.find((a) => a.props.teacherReview)!;
    const targets = workbook.props.targetCells as { cell: string; expectedValue: number }[];
    expect(targets.filter((t) => /^[BCD]5$/.test(t.cell)).map((t) => t.expectedValue)).toEqual([
      assets,
      liabilities,
      equity,
    ]);
    expect(text(4, "instruction")).toContain("12,960 = 7,850 + 5,110");
    expect(text(4, "independent_practice")).toMatch(/separate case/i);
  });

  it("uses all closing accounts for the classified statement", () => {
    const accounts = rows(text(4, "guided_practice")).filter((row) =>
      ["A", "L", "E"].includes(row[2]),
    );
    const totals = ["A", "L", "E"].map((kind) =>
      accounts.filter((row) => row[2] === kind).reduce((sum, row) => sum + Number(row[1]), 0),
    );
    expect(totals).toEqual([12960, 7850, 5110]);
    expect(accounts.find(([name]) => name === "Cash")?.[1]).toBe("6700");
  });

  it("distinguishes missing postings from a whole missing transaction and supplies correction evidence", () => {
    expect(text(5, "instruction")).toContain("Omitting both sides");
    expect(JSON.stringify(lessons[4].activities)).not.toContain(
      "deposit entered as a debit instead of a credit",
    );
    const draft = rows(text(5, "independent_practice"));
    const fixed = rows(text(6, "guided_practice"));
    expect(fixed).toHaveLength(14);
    expect(draft.filter((row, i) => row.join() !== fixed[i]?.join()).map(([name]) => name)).toEqual(
      ["Office Supplies", "Prepaid Rent", "Accounts Payable"],
    );
    expect(text(5, "independent_practice")).toContain("$380");
  });

  it("restricts the negative exception to the named contra-asset and supplies the missing source values", () => {
    const rules = text(6, "guided_practice");
    expect(rules).toContain('AND($C2="A",$A2="Accumulated Depreciation")');
    expect(rules).not.toContain("B6");
    const challenge = text(6, "independent_practice");
    expect(challenge).toContain("$1,930");
    expect(challenge).toContain("$200");
    expect(4200 + 1930 + 1500 + 300 + 400).toBe(2500 + 200 + 800 + 3730 + 1100);
  });

  it("publishes new versions with matching blueprint instruction", () => {
    for (const index of [2, 3, 4, 5, 6]) {
      const lesson = lessons[index - 1];
      const blueprint = graph.blueprints.find((b) => b.metadata.lessonSlug === lesson.slug)!;
      expect(lesson.version.version).toBeGreaterThan(index < 4 ? 1 : 2);
      expect(blueprint.metadata.lessonVersion).toBe(lesson.version.version);
      expect(blueprint.workedExampleSpec?.explanation).toBe(text(index, "instruction"));
    }
  });
});
