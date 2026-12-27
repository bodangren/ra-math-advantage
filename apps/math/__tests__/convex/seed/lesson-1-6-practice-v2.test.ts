import { describe, expect, it } from "vitest";
import { lesson16Examples } from "@/curriculum/im3/lesson-1-6-revised";
import { lesson16QuizPrivateProps } from "@/convex/lib/lesson_1_6_quiz";
import { seedLesson16PracticeV2 } from "@/convex/seed/seed_lesson_1_2_practice";

type Row = Record<string, any> & { _id: string };

function makeContext() {
  let nextId = 0;
  const rows: Record<string, Row[]> = {
    lesson_versions: [
      { _id: "lesson_versions:1", lessonId: "lessons:1", version: 1, status: "published" },
    ],
    phase_versions: [],
    phase_sections: [],
    activities: [
      {
        _id: "activities:quiz",
        componentKey: "comprehension-quiz",
        props: lesson16QuizPrivateProps(),
        gradingConfig: { autoGrade: true, partialCredit: true },
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    lesson_standards: [],
  };
  const workedSlots = new Map([
    [4, 1],
    [5, 2],
    [6, 3],
    [8, 4],
    [9, 5],
  ]);
  for (let phaseNumber = 1; phaseNumber <= 11; phaseNumber += 1) {
    const exampleNumber = workedSlots.get(phaseNumber);
    const phaseId = `phase_versions:${phaseNumber}`;
    rows.phase_versions.push({
      _id: phaseId,
      lessonVersionId: "lesson_versions:1",
      phaseNumber,
      title: exampleNumber
        ? `Worked Example ${exampleNumber}`
        : (
            {
              1: "Explore",
              2: "Vocabulary",
              3: "Learn",
              7: "Learn",
              10: "Discourse",
              11: "Reflection",
            } as Record<number, string>
          )[phaseNumber],
      phaseType: exampleNumber ? "worked_example" : phaseNumber === 10 ? "discourse" : "learn",
      estimatedMinutes: 10,
    });
    rows.phase_sections.push({
      _id: `phase_sections:${phaseNumber}`,
      phaseVersionId: phaseId,
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: `Source phase ${phaseNumber}` },
    });
    if (phaseNumber === 10) {
      rows.phase_sections.push({
        _id: "phase_sections:quiz",
        phaseVersionId: phaseId,
        sequenceOrder: 2,
        sectionType: "activity",
        content: { activityId: "activities:quiz", componentKey: "comprehension-quiz" },
      });
    }
  }
  const ctx = {
    db: {
      query(table: string) {
        const filters: Array<[string, unknown]> = [];
        const indexQuery = {
          eq(field: string, value: unknown) {
            filters.push([field, value]);
            return indexQuery;
          },
        };
        const selected = () =>
          (rows[table] ?? []).filter((row) => filters.every(([key, value]) => row[key] === value));
        const query = {
          withIndex(
            _index: string,
            callback: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
          ) {
            callback(indexQuery);
            return query;
          },
          take(count: number) {
            return Promise.resolve(selected().slice(0, count));
          },
          collect() {
            return Promise.resolve(selected());
          },
          unique() {
            return Promise.resolve(selected()[0] ?? null);
          },
        };
        return query;
      },
      async insert(table: string, value: Record<string, unknown>) {
        const row = { ...value, _id: `${table}:new-${++nextId}` } as Row;
        rows[table] ??= [];
        rows[table].push(row);
        return row._id;
      },
    },
  };
  return { ctx, rows };
}

describe("Lesson 1.6 published practice v2 seed", () => {
  it("interleaves five source examples and preserves the quiz at discourse section 2", async () => {
    const { ctx, rows } = makeContext();
    const versionId = await seedLesson16PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstPhaseSnapshot = structuredClone(rows.phase_versions);
    const firstSectionSnapshot = structuredClone(rows.phase_sections);
    const firstActivitySnapshot = structuredClone(rows.activities);
    expect(await seedLesson16PracticeV2(ctx as never, "lessons:1" as never, 200)).toBe(versionId);
    expect(rows.phase_versions).toEqual(firstPhaseSnapshot);
    expect(rows.phase_sections).toEqual(firstSectionSnapshot);
    expect(rows.activities).toEqual(firstActivitySnapshot);

    const phases = rows.phase_versions
      .filter((row) => row.lessonVersionId === versionId)
      .sort((left, right) => left.phaseNumber - right.phaseNumber);
    expect(phases).toHaveLength(21);
    expect(phases.map((phase) => phase.title)).toEqual([
      "Explore",
      "Vocabulary",
      "Learn",
      ...lesson16Examples
        .slice(0, 3)
        .flatMap(({ number }) => [
          `Worked Example ${number}`,
          `Guided Example ${number}`,
          `Independent Example ${number}`,
        ]),
      "Learn",
      ...lesson16Examples
        .slice(3)
        .flatMap(({ number }) => [
          `Worked Example ${number}`,
          `Guided Example ${number}`,
          `Independent Example ${number}`,
        ]),
      "Discourse",
      "Reflection",
    ]);
    const discourse = phases.find((phase) => phase.title === "Discourse");
    expect(discourse?.phaseNumber).toBe(20);
    const quiz = rows.phase_sections.find(
      (section) => section.phaseVersionId === discourse?._id && section.sequenceOrder === 2,
    );
    expect(quiz?.content).toEqual({
      activityId: "activities:quiz",
      componentKey: "comprehension-quiz",
    });
    expect(
      rows.activities.filter((activity) => activity.componentKey === "comprehension-quiz"),
    ).toHaveLength(1);
    expect(
      rows.activities
        .filter((activity) => activity.componentKey === "lesson-1-1-practice")
        .map((activity) => activity.stableActivityId)
        .sort(),
    ).toEqual(
      [
        ...lesson16Examples.flatMap(({ number }) =>
          (["guided", "independent"] as const).map(
            (mode) => `math.im3.lesson.1.6.example-${number}.${mode}`,
          ),
        ),
        ...[6, 7, 8, 9, 10, 11].map((n) => `math.im3.lesson.1.6.example-${n}.independent`),
      ].sort(),
    );
  });
});
