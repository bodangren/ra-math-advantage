import { describe, expect, it } from "vitest";
import { lesson14Examples } from "@/curriculum/lesson-1-4-revised";
import {
  seedLesson14PracticeV2,
  seedLesson15PracticeV2,
  seedLesson54PracticeV2,
  seedLesson84PracticeV2,
} from "@/convex/seed/seed_lesson_1_2_practice";

type Row = Record<string, any> & { _id: string };

function makeContext(lesson = 4) {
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
  const workedNumbers =
    lesson === 4 ? [4, 5, 6, 7, 9, 10, 11] : [4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16];
  const workedSlots = new Map(workedNumbers.map((phaseNumber, index) => [phaseNumber, index + 1]));
  for (let phaseNumber = 1; phaseNumber <= (lesson === 4 ? 13 : 18); phaseNumber += 1) {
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

describe("Lesson 1.5 published practice seed", () => {
  it("attaches all eleven three-phase examples, preserves the original lesson, and reruns without changes", async () => {
    const { ctx, rows } = makeContext(5);
    const legacy = structuredClone(rows.phase_versions);
    const version = await seedLesson15PracticeV2(ctx as never, "lessons:1" as never, 100);
    const firstSeed = structuredClone(rows);
    expect(await seedLesson15PracticeV2(ctx as never, "lessons:1" as never, 200)).toBe(version);
    expect(rows).toEqual(firstSeed);
    expect(
      rows.phase_versions.filter(({ lessonVersionId }) => lessonVersionId !== version),
    ).toEqual(legacy);

    const revised = rows.phase_versions.filter(
      ({ lessonVersionId }) => lessonVersionId === version,
    );
    expect(revised).toHaveLength(40);
    const titledExamples = revised.filter(({ metadata }) => metadata?.lesson15Example);
    expect(titledExamples.map(({ title }) => title)).toEqual(
      Array.from({ length: 11 }, (_, index) =>
        ["Worked", "Guided", "Independent"].map((mode) => `${mode} Example ${index + 1}`),
      ).flat(),
    );
    const activitiesById = new Map(rows.activities.map((activity) => [activity._id, activity]));
    for (const { _id, metadata, phaseType } of titledExamples) {
      if (phaseType === "worked_example") continue;
      const mode = phaseType === "guided_practice" ? "guided" : "independent";
      const section = rows.phase_sections.find(({ phaseVersionId }) => phaseVersionId === _id);
      const activity = activitiesById.get(section?.content.activityId);
      expect(activity?.stableActivityId).toBe(
        `math.im3.lesson.1.5.example-${metadata.lesson15Example}.${mode}`,
      );
      expect(activity?.props.fields.length).toBeGreaterThan(2);
      expect(JSON.stringify(activity?.props)).not.toMatch(/"answer"\s*:/);
      expect(activity?.srsEligible).toBe(false);
    }
  });
});

describe("Teacher checks after an authored activity", () => {
  it.each([
    ["5.4", seedLesson54PracticeV2, 9, 7, /cancel/i, /shift/i, /derive/i],
    ["8.4", seedLesson84PracticeV2, 8, 2, /mean/i, /mean/i, /break-even/i],
  ] as const)(
    "keeps the %s teacher task separate from the existing score",
    async (lesson, seed, count, number, worked, guided, independent) => {
      const { ctx, rows } = makeContext();
      rows.phase_versions = Array.from({ length: count }, (_, i) => ({
        _id: "old-" + i,
        lessonVersionId: "lesson_versions:1",
        phaseNumber: i + 1,
        title: "Worked Example " + (i + 1),
        phaseType: "worked_example",
        estimatedMinutes: 5,
      }));
      rows.phase_sections = [];
      const seedAll = () => seed(ctx as never, "lessons:1" as never, 100);
      const version = await seedAll();
      const phases = rows.phase_versions.filter((p) => p.lessonVersionId === version);
      expect(phases).toHaveLength(count * 3);
      const batch = phases.slice(3 * (number - 1), 3 * number);
      const additions = batch.map((p, i) => {
        const sections = rows.phase_sections.filter((s) => s.phaseVersionId === p._id);
        if (i > 0) expect(sections[0].sectionType).toBe("activity");
        const last = sections.at(-1)!;
        expect(last.sectionType).toBe("text");
        expect(last.sequenceOrder).toBe(sections.length);
        expect(last.content.markdown).toMatch([worked, guided, independent][i]);
        if (i > 0) expect(last.content.markdown).toContain("teacher");
        return last;
      });
      if (lesson === "5.4") {
        expect(additions[0].content.markdown).toContain("(1-r)S_n");
        expect(additions[0].content.markdown).toContain("r=1");
        expect(additions[2].content.markdown).not.toContain("(1-r)S_n");
      }
      const activitySnapshot = structuredClone(rows.activities);
      const versionSnapshot = structuredClone(rows.lesson_versions);
      const original = rows.phase_sections.filter((s) => !additions.includes(s));
      rows.phase_sections = [...original];
      await seedAll();
      expect(rows.phase_sections.slice(0, original.length)).toEqual(original);
      const snapshot = structuredClone(rows.phase_sections);
      await seedAll();
      expect(rows.phase_sections).toEqual(snapshot);
      expect(rows.activities).toEqual(activitySnapshot);
      expect(rows.lesson_versions).toEqual(versionSnapshot);
      expect(rows.phase_sections).toHaveLength(original.length + 3);
      rows.phase_sections.at(-1)!.content.markdown = "Changed by a teacher";
      await expect(seedAll()).rejects.toThrow(/conflicts/);
    },
  );
});
