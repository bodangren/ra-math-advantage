import { describe, expect, it } from "vitest";
import { calculateScore } from "@/lib/assessments/scoring";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { selectActivitySchema } from "@/lib/schemas/validators";
import { spreadsheetActivityPropsSchemas } from "@/lib/schemas/activities-spreadsheet";

const { lessons } = buildPublishedCurriculumSeedPlan();

describe.each([4, 7])("Lesson 1.%i guided balance", (index) => {
  const lesson = lessons[index - 1];
  const guided = lesson.activities[0];
  const activity = selectActivitySchema.parse({
    ...guided, id: guided.key, standardId: null, createdAt: new Date(), updatedAt: new Date(),
  });
  const { initialData } = spreadsheetActivityPropsSchemas.spreadsheet.parse(activity.props);
  const data = structuredClone(initialData!);
  const check = () => calculateScore(activity, { spreadsheetData: data });

  it("requires the student to complete the new version without a course grade", () => {
    expect(lesson.version.version).toBe(4);
    expect(activity.gradingConfig).toMatchObject({ autoGrade: true, passingScore: 100 });
    expect(check().percentage).toBeLessThan(100);
    expect(check().feedback).toContain(index === 4 ? "C3" : "C5");
    expect(check().feedback).not.toContain("Expected");
  });

  it("checks formulas against changed inputs and protects the locked ledger", () => {
    if (index === 4) {
      ["CA", "CA", "CA", "NA", "CL", "CL", "CL", "CL"].forEach((code, i) => data[2+i][2].value = code);
      for (const row of [13,14,15]) data[row-1][2].value = "E";
      for (const row of [18,19,20,21]) data[row-1][1].value = "=SUMIF($C$2:$C$15,C"+row+",$B$2:$B$15)";
    } else {
      data[4][2].value = "A";
      data[9][2].value = "L";
      data[13][2].value = "E";
      ["=SUMIF(C2:C14,C16,B2:B14)", "=SUMIF(C2:C14,C17,B2:B14)", "=B15-B16-B17", "=B15", "=B16", "Cash replaces receivables. Both bars stay the same."].forEach((value,i) => data[15+i][1].value=value);
    }
    expect(check().percentage).toBe(100);
    data[17][1].value = index === 4 ? "=3600" : "=0";
    expect(check().feedback).toContain("B18");
    expect(check().percentage).toBeLessThan(100);
    data[1][1].value = 999;
    expect(check).toThrow();
  });
});
