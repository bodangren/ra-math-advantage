import { describe, expect, it } from "vitest";
import { lesson11Examples } from "@/curriculum/lesson-1-1-revised";
import { seedLesson11PracticeV2 } from "@/convex/seed/seed_lesson_1_1_practice";
import { getLessonProgress } from "@/convex/student";

type Row = Record<string, any> & { _id: string };

function makeContext() {
  let nextId = 0;
  const rows: Record<string, Row[]> = {
    lesson_versions: [
      {
        _id: "lesson_versions:1",
        lessonId: "lessons:1",
        version: 1,
        status: "published",
        title: "Graphing Quadratic Functions",
      },
    ],
    lessons: [
      {
        _id: "lessons:1",
        unitNumber: 1,
        orderIndex: 1,
        title: "Graphing Quadratic Functions",
        slug: "module-1-lesson-1",
      },
    ],
    phase_versions: [],
    phase_sections: [],
    activities: [],
    lesson_standards: [],
  };
  for (let phaseNumber = 1; phaseNumber <= 12; phaseNumber += 1) {
    const worked = [4, 5, 6, 8, 9, 10].includes(phaseNumber);
    const exampleNumber = new Map([
      [4, 1],
      [5, 2],
      [6, 3],
      [8, 4],
      [9, 5],
      [10, 6],
    ]).get(phaseNumber);
    const phaseId = `phase_versions:${phaseNumber}`;
    rows.phase_versions.push({
      _id: phaseId,
      lessonVersionId: "lesson_versions:1",
      phaseNumber,
      title: worked ? `Worked Example ${exampleNumber}` : `Legacy phase ${phaseNumber}`,
      phaseType: worked ? "worked_example" : phaseNumber === 1 ? "explore" : "learn",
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
      normalizeId(_table: string, id: string) {
        return id;
      },
      async get(id: string) {
        return (
          Object.values(rows)
            .flat()
            .find((row) => row._id === id) ?? null
        );
      },
      query(table: string) {
        const filters: Array<[string, unknown]> = [];
        const indexQuery = {
          eq(field: string, value: unknown) {
            filters.push([field, value]);
            return indexQuery;
          },
        };
        const query = {
          withIndex(
            _index: string,
            callback: (q: { eq: (field: string, value: unknown) => unknown }) => unknown,
          ) {
            callback(indexQuery);
            return query;
          },
          take(count: number) {
            return Promise.resolve(
              (rows[table] ?? [])
                .filter((row) => filters.every(([key, value]) => row[key] === value))
                .slice(0, count),
            );
          },
          collect() {
            return Promise.resolve(
              (rows[table] ?? []).filter((row) =>
                filters.every(([key, value]) => row[key] === value),
              ),
            );
          },
          unique() {
            return Promise.resolve(
              (rows[table] ?? []).find((row) =>
                filters.every(([key, value]) => row[key] === value),
              ) ?? null,
            );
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

describe("Lesson 1.1 published practice seed", () => {
  it("publishes all six ordered three-mode bundles and keeps legacy rows unchanged on rerun", async () => {
    const { ctx, rows } = makeContext();
    const legacySnapshot = structuredClone({
      lesson_versions: rows.lesson_versions,
      phase_versions: rows.phase_versions,
      phase_sections: rows.phase_sections,
    });

    const firstVersionId = await seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSnapshot = structuredClone(rows);
    const secondVersionId = await seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 200);

    expect(secondVersionId).toBe(firstVersionId);
    expect(rows.lesson_versions.find((row) => row.version === 2)?.status).toBe("published");
    expect(
      rows.phase_versions.filter((row) => row.lessonVersionId === firstVersionId),
    ).toHaveLength(24);
    const v2Phases = rows.phase_versions
      .filter((row) => row.lessonVersionId === firstVersionId)
      .sort((a, b) => a.phaseNumber - b.phaseNumber);
    expect(v2Phases.map((row) => row.title)).toEqual([
      "Legacy phase 1",
      "Legacy phase 2",
      "Legacy phase 3",
      ...lesson11Examples
        .flatMap(({ number }) => [
          `Worked Example ${number}`,
          `Guided Example ${number}`,
          `Independent Example ${number}`,
        ])
        .slice(0, 9),
      "Legacy phase 7",
      ...lesson11Examples
        .flatMap(({ number }) => [
          `Worked Example ${number}`,
          `Guided Example ${number}`,
          `Independent Example ${number}`,
        ])
        .slice(9),
      "Legacy phase 11",
      "Legacy phase 12",
    ]);
    expect(
      rows.phase_versions.filter(
        (row) => row.lessonVersionId === firstVersionId && row.phaseType === "worked_example",
      ),
    ).toHaveLength(6);
    expect(
      rows.phase_versions.filter(
        (row) => row.lessonVersionId === firstVersionId && row.phaseType === "guided_practice",
      ),
    ).toHaveLength(6);
    expect(
      rows.phase_versions.filter(
        (row) => row.lessonVersionId === firstVersionId && row.phaseType === "independent_practice",
      ),
    ).toHaveLength(6);
    expect(rows.activities).toHaveLength(15);
    expect(
      rows.phase_sections.filter(
        (row) =>
          row.phaseVersionId.startsWith("phase_versions:new") && row.sectionType === "activity",
      ),
    ).toHaveLength(15);
    expect(JSON.stringify(rows.activities)).not.toMatch(/"answer"\s*:/);
    expect(rows.lesson_versions[0]).toEqual(legacySnapshot.lesson_versions[0]);
    expect(
      rows.phase_versions.filter((row) => row.lessonVersionId === "lesson_versions:1"),
    ).toEqual(legacySnapshot.phase_versions);
    const legacyPhaseIds = new Set(legacySnapshot.phase_versions.map((row) => row._id));
    expect(rows.phase_sections.filter((row) => legacyPhaseIds.has(row.phaseVersionId))).toEqual(
      legacySnapshot.phase_sections,
    );
    expect(rows.phase_versions.filter((row) => row.lessonVersionId === firstVersionId)).toEqual(
      firstSnapshot.phase_versions.filter((row) => row.lessonVersionId === firstVersionId),
    );
  });

  it("projects the latest published revision through the student lesson query without grading keys", async () => {
    const { ctx } = makeContext();
    const lessonVersionId = await seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 100);
    const queryHandler = getLessonProgress as unknown as {
      _handler(context: unknown, args: unknown): Promise<any>;
    };
    const projection = await queryHandler._handler(ctx, {
      userId: "profiles:student",
      lessonIdentifier: "module-1-lesson-1",
    });
    expect(projection.phases).toHaveLength(24);
    const selected = projection.phases.filter((phase: any) =>
      phase.sections.some(
        (section: any) => section.content?.componentKey === "lesson-1-1-practice",
      ),
    );
    expect(selected).toHaveLength(15);
    const activities = selected.flatMap((phase: any) =>
      phase.sections
        .filter((section: any) => section.content?.componentKey === "lesson-1-1-practice")
        .map((section: any) => section.content.activityProps),
    );
    expect(activities).toHaveLength(15);
    expect(JSON.stringify(activities)).not.toMatch(/"answer"\s*:/);
    expect(projection.phases.every((phase: any) => phase.phaseId)).toBe(true);
    expect(lessonVersionId).toBe("lesson_versions:new-1");
  });
});
