import { describe, expect, it } from "vitest";
import { lesson11Examples } from "@/curriculum/im3/lesson-1-1-revised";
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
                .filter((row) =>
                  filters.every(
                    ([key, value]) =>
                      (key === "content.activityId" ? row.content?.activityId : row[key]) === value,
                  ),
                )
                .slice(0, count),
            );
          },
          collect() {
            return Promise.resolve(
              (rows[table] ?? []).filter((row) =>
                filters.every(
                  ([key, value]) =>
                    (key === "content.activityId" ? row.content?.activityId : row[key]) === value,
                ),
              ),
            );
          },
          unique() {
            return Promise.resolve(
              (rows[table] ?? []).find((row) =>
                filters.every(
                  ([key, value]) =>
                    (key === "content.activityId" ? row.content?.activityId : row[key]) === value,
                ),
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
    expect(rows.activities).toHaveLength(23);
    for (const [parent, extras] of [
      [1, [7, 8]],
      [2, [9, 10]],
      [3, []],
      [4, [11, 12]],
      [5, [13, 14]],
      [6, []],
    ] as const) {
      const phase = v2Phases.find((row) => row.title === "Independent Example " + parent)!;
      const sections = rows.phase_sections
        .filter((row) => row.phaseVersionId === phase._id)
        .sort((a, b) => a.sequenceOrder - b.sequenceOrder);
      expect(
        sections.map(
          (row) =>
            rows.activities.find((activity) => activity._id === row.content.activityId)
              ?.stableActivityId,
        ),
      ).toEqual(
        [parent, ...extras].map((n) => "math.im3.lesson.1.1.example-" + n + ".independent"),
      );
    }
    expect(rows.activities).toEqual(firstSnapshot.activities);
    expect(rows.phase_sections).toEqual(firstSnapshot.phase_sections);
    expect(
      rows.phase_sections.filter(
        (row) =>
          row.phaseVersionId.startsWith("phase_versions:new") && row.sectionType === "activity",
      ),
    ).toHaveLength(23);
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
    expect(activities).toHaveLength(23);
    expect(JSON.stringify(activities)).not.toMatch(/"answer"\s*:/);
    expect(projection.phases.every((phase: any) => phase.phaseId)).toBe(true);
    expect(lessonVersionId).toBe("lesson_versions:new-1");
  });

  it("updates the original Worked 1 prose in place and preserves its graph", async () => {
    const { ctx, rows } = makeContext();
    const versionId = await seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 100);
    const phase = rows.phase_versions.find(
      (row) => row.lessonVersionId === versionId && row.title === "Worked Example 1",
    )!;
    const sections = () =>
      rows.phase_sections
        .filter((row) => row.phaseVersionId === phase._id)
        .sort((left, right) => left.sequenceOrder - right.sequenceOrder);
    const [text, graph, final] = sections();
    text.content = {
      markdown:
        "## Graph a quadratic function from a table\n\nFor f(x) = x² + 2x − 3, a = 1 and b = 2. The axis is x = −b/(2a) = −1. Since a > 0, the vertex is a minimum. f(−1) = −4, so the vertex is (−1, −4). Choose offsets 1 and 2 from the axis. The symmetric inputs are −3, −2, −1, 0, and 1. Their outputs are 0, −3, −4, −3, and 0. Plot these points and draw the upward-opening parabola. A quadratic is defined for every real x, so the domain is (−∞, ∞). Its least output is −4, so the range is [−4, ∞).",
    };
    rows.phase_sections = rows.phase_sections.filter((row) => row._id !== final._id);
    await expect(seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 200)).resolves.toBe(
      versionId,
    );
    const [updated, keptGraph, conclusion] = sections();
    expect(updated._id).toBe(text._id);
    expect(updated.content.markdown).toContain("### Step 3. Choose symmetric inputs");
    expect(keptGraph).toBe(graph);
    expect(conclusion.content.markdown).toContain("### Step 5. State the domain and range.");
    await expect(seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 300)).resolves.toBe(
      versionId,
    );
    expect(sections()).toHaveLength(3);
  });
});

it("refuses to overwrite a grade configuration or share an optional graph across phases", async () => {
  const { ctx, rows } = makeContext();
  const seed = () => seedLesson11PracticeV2(ctx as never, "lessons:1" as never, 100);
  await seed();
  const task = rows.activities.find(
    (row) => row.stableActivityId === "math.im3.lesson.1.1.example-7.independent",
  )!;
  const original = task.gradingConfig;
  task.gradingConfig = { ...original, partialCredit: false };
  await expect(seed()).rejects.toThrow(/grading/i);
  task.gradingConfig = original;
  const link = rows.phase_sections.find((row) => row.content.activityId === task._id)!;
  rows.phase_sections.push({ ...link, _id: "elsewhere", phaseVersionId: "other" });
  await expect(seed()).rejects.toThrow(/extension section/);
});
