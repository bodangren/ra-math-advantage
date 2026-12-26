import { describe, expect, it } from "vitest";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { starter } from "@/lib/curriculum/workbooks/task";

const { lessons } = buildPublishedCurriculumManifest();
describe("Business Math school year", () => {
  it("fits each of the 88 school days into a short period", () => {
    for (let unit = 1; unit <= 8; unit++) {
      const days = lessons.filter((l) => l.unitNumber === unit);
      expect(days.map((d) => d.lessonType)).toEqual([
        ...Array(7).fill("core_instruction"),
        ...Array(3).fill("project_sprint"),
        "summative_mastery",
      ]);
      for (const day of days) {
        expect(
          day.phases.reduce((n, p) => n + p.estimatedMinutes, 0),
          day.slug,
        ).toBe(40);
        expect(day.metadata.durationLabel).toContain("11");
      }
    }
  });
  it("reserves the main project work time for the phase with the saved workbook", () => {
    const projects = lessons.filter((lesson) => lesson.lessonType === "project_sprint");
    expect(projects).toHaveLength(24);
    for (const project of projects) {
      const [, plan, work] = project.phases;
      expect(work.phaseKey).toBe("checkpoint");
      expect(work.estimatedMinutes, project.slug).toBe(27);
      expect(plan.estimatedMinutes).toBe(5);
      expect(plan.sections[0].content.markdown).not.toMatch(/build the formulas|give the public presentation|test a changed assumption/i);
      expect(work.sections[0].content.markdown).toMatch(/workbook/i);
      expect(work.sections.some((s) => s.content.required && s.content.activityId === project.slug + "-project-evidence")).toBe(true);
    }
  });
  it("charts the linked amounts for capstone comparison rows", () => {
    expect(starter([["Chart · Plan A", null]])[0][1].className).toBe("chart-dollar");
  });
  it("publishes every week in order and keeps the legacy final workbook", () => {
    const weeks = lessons.filter((l) => l.unitNumber === 9);
    expect(weeks).toHaveLength(13);
    for (const [i, week] of weeks.entries()) {
      expect(week.orderIndex).toBe(i + 1);
      expect(week.slug).toBe(
        i === 12 ? "capstone-investor-ready-plan" : "capstone-week-" + (i + 1),
      );
      expect(week.metadata.durationLabel).toContain("13 weeks");
      expect(week.phases.map((p) => p.estimatedMinutes)).toEqual([40, 40, 80, 40]);
      const book = week.activities[0];
      expect(book.props.teacherReview).toBe(true);
      expect(book.gradingConfig?.autoGrade).toBe(false);
      expect(
        week.phases[2].sections.some(
          (s) => s.content.activityId === book.key && s.content.required,
        ),
      ).toBe(true);
    }
    expect(weeks.at(-1)?.activities.map((a) => a.key)).toEqual([
      "capstone-investor-ready-plan-project-evidence",
      "capstone-presentation-record",
    ]);
  });
});
