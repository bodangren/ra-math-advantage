import { describe, expect, it } from "vitest";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import { writingCells } from "@/components/activities/spreadsheet/SpreadsheetHelpers";
import { studentGradingGuide } from "@/lib/activities/student-grading-guide";

describe("Student grading guide", () => {
  it("identifies the written responses in the assigned workbooks and guided activities", () => {
    const books = buildPublishedCurriculumManifest()
      .lessons.flatMap((l) => l.activities)
      .filter(
        (a) => a.props.teacherReview || (a.componentKey === "spreadsheet" && a.props.targetCells),
      );
    const writing = books.map(({ props }) =>
      writingCells(
        props.initialData as { value: string }[][],
        props.targetCells as { cell: string }[],
      ),
    );
    expect(books).toHaveLength(102);
    expect(writing.filter((s) => s.size > 0)).toHaveLength(97);
    expect(writing.reduce((count, set) => count + set.size, 0)).toBe(207);
    expect(writing.at(-2)).toContain("B48");
    expect(writing.at(-1)).toContain("B11");
  });
  it("shows distinct public criteria and matching point values for every graded workbook", () => {
    const books = buildPublishedCurriculumManifest()
      .lessons.flatMap((l) => l.activities)
      .filter((a) => a.props.teacherReview);
    expect(books).toHaveLength(100);
    let count = 0;
    for (const { props, key } of books) {
      const rules = props.rubric as { id: string; points: number }[];
      const guide = studentGradingGuide(
        rules,
        props.initialData as { value: string; readOnly?: boolean }[][],
      );
      expect(
        guide.map((r) => r.points),
        key,
      ).toEqual(rules.map((r) => r.points));
      expect(new Set(guide.map((r) => r.description)).size, key).toBe(rules.length);
      for (const row of guide) {
        expect(Object.keys(row).sort()).toEqual(["description", "points"]);
        expect(row.description, key).not.toMatch(
          /^Criterion |\$100|!B\d|Equipment and Loan Payable|^=/i,
        );
      }
      count += guide.length;
    }
    expect(count).toBe(564);
  });
  it("distinguishes project stages and the two closing tasks without revealing the answers", () => {
    const books = buildPublishedCurriculumManifest()
      .lessons.flatMap((l) => l.activities)
      .filter((a) => a.props.teacherReview);
    function guide(key: string, id: string) {
      const props = books.find((a) => a.key === key)!.props;
      const rules = props.rubric as { id: string; points: number }[];
      return studentGradingGuide(
        rules,
        props.initialData as { value: string; readOnly?: boolean }[][],
      )[rules.findIndex((rule) => rule.id === id)].description;
    }
    for (let unit = 1; unit <= 8; unit++) {
      expect(guide("unit-" + unit + "-lesson-8-project-evidence", "project-stage")).toMatch(
        /your role/i,
      );
      expect(guide("unit-" + unit + "-lesson-9-project-evidence", "project-stage")).toMatch(
        /peer/i,
      );
      expect(guide("unit-" + unit + "-lesson-10-project-evidence", "project-stage")).toMatch(
        /question/i,
      );
    }
    expect(guide("capstone-investor-ready-plan-project-evidence", "evidence")).toMatch(
      /three earlier unit models.*cells.*sources.*assistance/i,
    );
    expect(guide("unit-2-lesson-4-workbook", "close")).toMatch(/closing balances/);
    expect(guide("unit-3-lesson-2-workbook", "close")).toMatch(/temporary accounts/);
    for (const key of [
      "unit-3-lesson-8-project-evidence",
      "unit-3-lesson-9-project-evidence",
      "unit-3-lesson-10-project-evidence",
      "unit-3-lesson-11-model-proof",
    ]) {
      expect(guide(key, "explain"), key).toMatch(/cells from two sheets/i);
    }
    expect(guide("unit-3-lesson-6-workbook", "explain")).not.toMatch(/two sheets/i);
    expect(guide("capstone-week-12-project-evidence", "venture-note")).toMatch(
      /rehearsal time.*gallery.*slide/i,
    );
    expect(guide("capstone-week-11-project-evidence", "venture-note")).not.toMatch(/gallery/i);
  });
  it("never copies teacher notes or editable values into public labels", () => {
    const rules = ["loan", "B1", "__proto__", "invalid"].map((id) => ({
      id,
      points: 1,
      description: "private answer",
      cells: ["X9"],
    }));
    const result = studentGradingGuide(rules, [[{ value: "my answer" }]]);
    expect(JSON.stringify(result)).not.toMatch(/answer|X9|__proto__|invalid/);
    expect(result[1].description).toBe("Criterion 2");
  });
});
