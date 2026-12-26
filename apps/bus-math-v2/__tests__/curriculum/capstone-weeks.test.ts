import { describe, expect, it } from "vitest";
import { nodes } from "../../curriculum/skill-graph/nodes.json";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";

const reviewed = new Set(
  nodes
    .filter((node) => node.kind === "skill" && node.reviewStatus === "reviewed")
    .map((node) => node.id),
);

// Weekly deliverables from Business-Operations/dev-docs/capstone_content.md, sections 2–4.
const milestones = [
  [/proposal/i, /timeline/i, /status/i, /roles/i],
  [/250.word/i, /median/i, /sample standard deviation/i, /outlier/i],
  [/contribution/i, /break.even/i, /target/i, /price/i],
  [/capital expenditure/i, /operating expenditure/i, /invalid/i, /monthly/i],
  [/ownership/i, /principal/i, /interest/i, /12 month/i],
  [/price/i, /volume/i, /profit/i, /break.even/i],
  [/wage band/i, /net pay/i, /deduction/i, /monthly/i],
  [/FIFO/, /LIFO/, /turnover/i, /days on hand/i],
  [/straight.line/i, /double.declining/i, /salvage/i, /balance sheet/i],
  [/12 month/i, /income statement/i, /balance sheet/i, /cash flow/i],
  [/best/i, /worst/i, /base/i, /five/i, /three/i, /driver/i],
  [/10.slide/i, /two backup/i, /9 to 11 minutes/i, /gallery/i],
  [/live pitch/i, /3 minutes/i, /500.word/i, /peer critique/i, /defense/i],
];

describe("second-semester capstone", () => {
  it("keeps the thirteen weekly milestones in order and in the app", () => {
    expect(capstoneWeeks).toHaveLength(13);
    for (const [index, week] of capstoneWeeks.entries()) {
      const content = Object.values(week).flat().join(" ");
      for (const item of milestones[index]) expect(content, week.title).toMatch(item);
      expect(content).not.toMatch(/\b(?:download|upload|import|export|Excel|VBA)\b|\.xlsx\b/i);
      expect(week.objectives.length).toBeGreaterThanOrEqual(2);
      for (const phase of [week.brief, week.workshop, week.checkpoint, week.reflection]) {
        expect(phase).toMatch(/^## /);
      }
    }
  });

  it("places weekly journals before submission and the final reflection after the presentation", () => {
    for (const week of capstoneWeeks.slice(0, 12)) expect(week.checkpoint).toMatch(/150.word/i);
    expect(capstoneWeeks[12].checkpoint).not.toMatch(/500.word/i);
    expect(capstoneWeeks[12].checkpoint).toMatch(/24 points.+25 points/i);
    expect(capstoneWeeks[12].checkpoint).not.toMatch(/10 points/i);
    expect(capstoneWeeks[12].reflection).toMatch(/500.word/i);
    expect(capstoneWeeks[12].reflection).toMatch(/presentation record/i);
    expect(
      capstoneWeeks.flatMap((week, i) => (/peer checklist/i.test(week.feedback) ? [i + 1] : [])),
    ).toEqual([2, 4, 6, 10]);
  });

  it("uses earlier skills that support the calculations in each weekly workbook", () => {
    // Neither vendor quotes nor the paid expense log require a balance payable.
    for (const week of [2, 4])
      expect(capstoneWeeks[week - 1].skills).not.toContain("math.bm2.skill.2.2");
    const payroll = capstoneWeeks[6].skills;
    expect(payroll).toContain("math.bm2.skill.4.1");
    expect(payroll).not.toContain("math.bm2.skill.4.3");
    expect(capstoneWeeks[10].skills).toContain("math.bm2.skill.8.2");
    expect(capstoneWeeks[11].skills).toContain("math.bm2.skill.8.5");
  });

  it("targets existing reviewed skills without creating new ones for team work", () => {
    for (const week of capstoneWeeks) {
      expect(new Set(week.skills).size).toBe(week.skills.length);
      expect(week.skills.length).toBeGreaterThanOrEqual(2);
      expect(week.skills.length).toBeLessThanOrEqual(4);
      for (const id of week.skills) expect(reviewed.has(id), id).toBe(true);
    }
  });
});
