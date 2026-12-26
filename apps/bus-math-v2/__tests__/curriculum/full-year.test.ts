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
  it("links each revision and defense to the preceding project workbook", () => {
    for (const lesson of lessons.filter((l) => l.lessonType === "project_sprint")) {
      const { unitNumber: unit, orderIndex: day } = lesson;
      const plan = String(lesson.phases[1].sections[0].content.markdown);
      const work = String(lesson.phases[2].sections[0].content.markdown);
      const sheets = lesson.activities.at(-1)!.props.sheets as { name: string }[] | undefined;
      if (sheets) expect(work).toContain("ReviewNotes");
      if ([4, 5, 6].includes(unit)) expect(work).toContain(sheets!.at(-2)!.name);
      if (day === 9) expect(work).toMatch(/Test a change.*Restore workbook/);
      if (day === 8) {
        expect(plan).not.toContain("/student/lesson/");
        if (unit >= 7) expect(work).toMatch(/peer suggestion/i);
      } else {
        const previous = lessons.find((l) => l.unitNumber === unit && l.orderIndex === day - 1)!;
        const phase = previous.phases.find((p) => p.phaseKey === "checkpoint")!;
        const link = `/student/lesson/${previous.slug}?phase=${phase.phaseNumber}`;
        expect(plan).toContain(link);
        expect(work).toContain(link);
        expect(plan).toMatch(/feedback/i);
        expect(work).toMatch(/submit your own workbook/i);
      }
      if (unit === 8 && day >= 9) {
        expect(work).toContain("90 to 120");
        expect(work).not.toContain("60-second");
      }
    }
  });
  it("separates scheduled defenses from the final writing period", () => {
    const week = lessons.at(-1)!;
    const [brief, , plan, record] = week.phases;
    expect(brief.sections[0].content.markdown).toMatch(/assigned presentation time/);
    expect(plan.sections[0].content.markdown).toMatch(/submit early/i);
    expect(plan.sections[0].content.markdown).not.toMatch(/Day 4.*submit your work/);
    expect(record.title).toMatch(/Day 5.*reflection/i);
    expect(record.sections[0].content.markdown).toMatch(/after your defense/i);
    expect(record.sections[0].content.markdown).toMatch(/40 minutes.*500-word/i);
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
