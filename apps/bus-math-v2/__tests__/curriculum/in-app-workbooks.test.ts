import { describe, it, expect } from "vitest";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";
import { workbookEntryError } from "@/lib/activities/spreadsheet-practice";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";

const { lessons } = buildPublishedCurriculumManifest();
describe("Published Business Math workbooks", () => {
  it("uses workbook features that students can access in the unit overview", () => {
    for (const lesson of lessons)
      expect(
        JSON.stringify([lesson.metadata, lesson.description, lesson.learningObjectives]),
      ).not.toMatch(/Excel tables|SWITCH|named ranges|sparklines|Goal Seek/i);
  });
  it("lists the assigned lessons and project stages without a separate download or grading scale", () => {
    for (const lesson of lessons) {
      const unit = lesson.metadata.unitContent!;
      const expected = lessons.filter((l) => l.unitNumber === lesson.unitNumber);
      expect(unit.prerequisites.resources).toEqual([]);
      expect(unit.prerequisites.technology.join(" ")).not.toMatch(/spreadsheet software/i);
      expect(unit.learningSequence.weeks.flatMap((w) => w.days.map((day) => day.focus))).toEqual(
        expected.map((l) => l.title),
      );
      expect(unit.assessment.milestones.map((m) => m.day)).toEqual(
        lesson.unitNumber === 9 ? Array.from({length:13},(_,i)=>i+1) : [8, 9, 10],
      );
      expect(unit.assessment.rubric.some((row) => row.weight.includes("%"))).toBe(false);
    }
  });
  it("keeps all teaching time and removes external file steps", () => {
    expect(lessons).toHaveLength(101);
    const instructions = lessons.flatMap((l) => [
      l.description,
      ...l.learningObjectives,
      ...l.phases,
      ...l.activities,
    ]);
    const outside = instructions
      .map(
        (x) =>
          JSON.stringify(x).match(
            /.{0,32}(?:\.xlsx|\.csv|workbook link|download (?:a |the |your )?workbook|in excel|open excel|import the|upload your|file name).{0,42}/i,
          )?.[0],
      )
      .filter(Boolean);
    expect(outside).toEqual([]);
  });
  it.each(lessons.filter((l) => l.unitNumber > 1 || l.orderIndex >= 3))(
    "assigns workbook evidence in $slug",
    (lesson) => {
      const activity = lesson.activities.find((a) => a.componentKey === "spreadsheet-evaluator")!;
      expect(activity?.gradingConfig?.autoGrade).toBe(false);
      const config = spreadsheetActivityPropsSchemas["spreadsheet-evaluator"].parse(activity.props);
      expect(config.teacherReview).toBe(true);
      const required = lesson.phases
        .flatMap((p) => p.sections)
        .filter((s) => s.content.activityId === activity.key && s.content.required);
      expect(required).toHaveLength(1);
      const evidence = new Set(config.rubric!.flatMap((rule) => rule.cells));
      const data = structuredClone(config.initialData!);
      expect(workbookEntryError(data, config.initialData)).toMatch(/enter your work/i);
      for (const cell of evidence) {
        const { row, col } = a1ToCoordinates(cell);
        expect(data[row]?.[col], cell).toBeDefined();
      }
      for (const target of config.targetCells) {
        const { row, col } = a1ToCoordinates(target.cell);
        expect(evidence.has(target.cell), target.cell).toBe(true);
        expect(data[row][col].readOnly, target.cell).toBe(false);
        data[row][col].value = target.expectedFormula ?? target.expectedValue;
      }
      expect(workbookEntryError(data, config.initialData)).toBeNull();
      if (lesson.unitNumber === 1)
        expect(
          validateSubmission(data, config.targetCells, config.sheets).feedback.filter(
            (cell) => !cell.isCorrect,
          ),
        ).toEqual([]);
      if (lesson.unitNumber > 1 && lesson.lessonType === "core_instruction") {
        const practice = lesson.activities.find((a) => a.key.endsWith("-practice"))!;
        const check = lesson.activities.find((a) => a.key.endsWith("-check"))!;
        expect(check.props.questions).not.toEqual(practice.props.questions);
        expect(JSON.stringify(check.props.questions)).not.toContain("Use that result where needed");
      }
    },
  );
});
