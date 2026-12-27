import { describe, expect, it } from "vitest";
import { lesson12Examples } from "@/curriculum/im3/lesson-1-2-revised";
import { seedLesson12PracticeV2 } from "@/convex/seed/seed_lesson_1_2_practice";

type Row = Record<string, any> & { _id: string };

function makeContext() {
  let nextId = 0;
  const rows: Record<string, Row[]> = {
    lesson_versions: [
      { _id: "lesson_versions:1", lessonId: "lessons:1", version: 1, status: "published" },
    ],
    lessons: [{ _id: "lessons:1", slug: "module-1-lesson-2" }],
    phase_versions: [],
    phase_sections: [],
    activities: [],
    lesson_standards: [],
  };
  const workedSlots = new Map([
    [4, 1],
    [5, 2],
    [6, 3],
    [7, 4],
    [8, 5],
  ]);
  for (let phaseNumber = 1; phaseNumber <= 10; phaseNumber += 1) {
    const exampleNumber = workedSlots.get(phaseNumber);
    const phaseId = `phase_versions:${phaseNumber}`;
    rows.phase_versions.push({
      _id: phaseId,
      lessonVersionId: "lesson_versions:1",
      phaseNumber,
      title: exampleNumber ? `Worked Example ${exampleNumber}` : `Legacy phase ${phaseNumber}`,
      phaseType: exampleNumber ? "worked_example" : phaseNumber === 1 ? "explore" : "learn",
      estimatedMinutes: 10,
    });
    rows.phase_sections.push({
      _id: `phase_sections:${phaseNumber}`,
      phaseVersionId: phaseId,
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: `Legacy content ${phaseNumber}` },
    });
    if (phaseNumber === 4 || phaseNumber === 5) {
      rows.phase_sections.push({
        _id: `phase_sections:${phaseNumber}:pilot`,
        phaseVersionId: phaseId,
        sequenceOrder: 2,
        sectionType: "activity",
        content: {
          componentKey: "graphing-explorer",
          activityId: `activities:legacy-pilot-${phaseNumber}`,
        },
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
      async patch(id: string, update: Record<string, unknown>) {
        const row = Object.values(rows)
          .flat()
          .find((candidate) => candidate._id === id);
        if (!row) throw new Error("Missing seeded row");
        Object.assign(row, update);
      },
    },
  };
  return { ctx, rows };
}

describe("Lesson 1.2 published practice seed", () => {
  it("adds five ordered three-mode bundles and preserves v1 content on rerun", async () => {
    const { ctx, rows } = makeContext();
    const legacySnapshot = structuredClone({
      lesson_versions: rows.lesson_versions,
      phase_versions: rows.phase_versions,
      phase_sections: rows.phase_sections,
    });

    const firstVersionId = await seedLesson12PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSnapshot = structuredClone(rows);
    const secondVersionId = await seedLesson12PracticeV2(ctx as never, "lessons:1" as never, 200);

    expect(secondVersionId).toBe(firstVersionId);
    const phases = rows.phase_versions
      .filter((row) => row.lessonVersionId === firstVersionId)
      .sort((left, right) => left.phaseNumber - right.phaseNumber);
    expect(phases).toHaveLength(20);
    expect(phases.map((phase) => phase.title)).toEqual([
      "Legacy phase 1",
      "Legacy phase 2",
      "Legacy phase 3",
      ...lesson12Examples.flatMap(({ number }) => [
        `Worked Example ${number}`,
        `Guided Example ${number}`,
        `Independent Example ${number}`,
      ]),
      "Legacy phase 9",
      "Legacy phase 10",
    ]);
    expect(phases.filter((phase) => phase.phaseType === "worked_example")).toHaveLength(5);
    expect(phases.filter((phase) => phase.phaseType === "guided_practice")).toHaveLength(5);
    expect(phases.filter((phase) => phase.phaseType === "independent_practice")).toHaveLength(5);
    expect(phases.filter((phase) => phase.metadata?.lesson12Example)).toHaveLength(15);
    expect(rows.activities).toHaveLength(21);
    expect(rows.activities.map((activity) => activity.stableActivityId)).toEqual(
      lesson12Examples.flatMap(({ number }) => [
        ...["worked", "guided", "independent"].map(
          (mode) => `math.im3.lesson.1.2.example-${number}.${mode}`,
        ),
        ...(number <= 3
          ? [6, 7].map((id) => `math.im3.lesson.1.2.example-${id + 2 * (number - 1)}.independent`)
          : []),
      ]),
    );
    expect(JSON.stringify(rows.activities)).not.toMatch(/"answer"\s*:/);
    expect(rows.lesson_versions.find((row) => row._id === "lesson_versions:1")).toEqual(
      legacySnapshot.lesson_versions[0],
    );
    expect(
      rows.phase_versions.filter((row) => row.lessonVersionId === "lesson_versions:1"),
    ).toEqual(legacySnapshot.phase_versions);
    const legacyPhaseIds = new Set(legacySnapshot.phase_versions.map((phase) => phase._id));
    expect(rows.phase_sections.filter((row) => legacyPhaseIds.has(row.phaseVersionId))).toEqual(
      legacySnapshot.phase_sections,
    );
    expect(rows.phase_versions.filter((row) => row.lessonVersionId === firstVersionId)).toEqual(
      firstSnapshot.phase_versions.filter((row) => row.lessonVersionId === firstVersionId),
    );
  });
});
