import { describe, expect, it } from "vitest";
import { lesson14Examples } from "@/curriculum/lesson-1-4-revised";
import { seedLesson14PracticeV2 } from "@/convex/seed/seed_lesson_1_2_practice";

type Row = Record<string, any> & { _id: string };

function makeContext() {
  let nextId = 0;
  const rows: Record<string, Row[]> = {
    lesson_versions: [
      { _id: "lesson_versions:1", lessonId: "lessons:1", version: 1, status: "published" },
    ],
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
    [9, 5],
    [10, 6],
    [11, 7],
  ]);
  for (let phaseNumber = 1; phaseNumber <= 13; phaseNumber += 1) {
    const exampleNumber = workedSlots.get(phaseNumber);
    const phaseId = `phase_versions:${phaseNumber}`;
    rows.phase_versions.push({
      _id: phaseId,
      lessonVersionId: "lesson_versions:1",
      phaseNumber,
      title: exampleNumber ? `Worked Example ${exampleNumber}` : `Legacy phase ${phaseNumber}`,
      phaseType: exampleNumber ? "worked_example" : "learn",
      estimatedMinutes: 10,
    });
    rows.phase_sections.push({
      _id: `phase_sections:${phaseNumber}`,
      phaseVersionId: phaseId,
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: `Legacy content ${phaseNumber}` },
    });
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

describe("Lesson 1.4 published practice seed", () => {
  it("adds seven ordered three-mode bundles and preserves v1 content on rerun", async () => {
    const { ctx, rows } = makeContext();
    const legacy = structuredClone({
      lesson_versions: rows.lesson_versions,
      phase_versions: rows.phase_versions,
      phase_sections: rows.phase_sections,
    });

    const versionId = await seedLesson14PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSnapshot = structuredClone(rows);
    expect(await seedLesson14PracticeV2(ctx as never, "lessons:1" as never, 200)).toBe(versionId);

    const phases = rows.phase_versions
      .filter((row) => row.lessonVersionId === versionId)
      .sort((a, b) => a.phaseNumber - b.phaseNumber);
    expect(phases).toHaveLength(27);
    expect(phases.filter((phase) => phase.phaseType === "worked_example")).toHaveLength(7);
    expect(phases.filter((phase) => phase.phaseType === "guided_practice")).toHaveLength(7);
    expect(phases.filter((phase) => phase.phaseType === "independent_practice")).toHaveLength(7);
    expect(phases.filter((phase) => phase.metadata?.lesson14Example)).toHaveLength(21);
    expect(rows.activities.map((row) => row.stableActivityId)).toEqual(
      lesson14Examples.flatMap(({ number }) =>
        (["worked", "guided", "independent"] as const).flatMap((mode) => {
          if (mode === "worked") return [];
          return [`math.im3.lesson.1.4.example-${number}.${mode}`];
        }),
      ),
    );
    expect(
      rows.activities.every((activity) => activity.componentKey === "lesson-1-1-practice"),
    ).toBe(true);
    expect(rows.activities.every((activity) => activity.srsEligible === false)).toBe(true);
    expect(JSON.stringify(rows.activities)).not.toMatch(/"answer"\s*:/);
    expect(rows.lesson_versions.filter((row) => row.version === 1)).toEqual(legacy.lesson_versions);
    expect(
      rows.phase_versions.filter((row) => row.lessonVersionId === "lesson_versions:1"),
    ).toEqual(legacy.phase_versions);
    const legacyPhaseIds = new Set(legacy.phase_versions.map((phase) => phase._id));
    expect(rows.phase_sections.filter((row) => legacyPhaseIds.has(row.phaseVersionId))).toEqual(
      legacy.phase_sections,
    );
    expect(rows.phase_versions.filter((row) => row.lessonVersionId === versionId)).toEqual(
      firstSnapshot.phase_versions.filter((row) => row.lessonVersionId === versionId),
    );
  });
});
