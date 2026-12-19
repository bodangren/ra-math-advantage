// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

import type { MutationCtx } from "@/convex/_generated/server";
import { seedModule3Lessons } from "@/convex/seed/seed_module_3_lessons";

type Table = "lessons" | "lesson_versions" | "phase_versions" | "phase_sections";
type Row = Record<string, unknown> & { _id: string };
type Index = { eq: (field: string, value: unknown) => Index };
type Result = { lessons: Array<{ phasesCreated: number }> };

const seed = (
  seedModule3Lessons as unknown as {
    _handler: (ctx: MutationCtx, args: Record<string, never>) => Promise<Result>;
  }
)._handler;

function makeStore() {
  const rows: Record<Table, Row[]> = {
    lessons: [],
    lesson_versions: [],
    phase_versions: [],
    phase_sections: [],
  };
  let nextId = 0;
  const db = {
    query(table: Table) {
      return {
        withIndex(name: string, select: (index: Index) => void) {
          const filters = new Map<string, unknown>();
          const index = {
            eq(field: string, value: unknown) {
              filters.set(field, value);
              return index;
            },
          };
          select(index);
          const matchingRows = () =>
            rows[table].filter((row) =>
              [...filters].every(([field, value]) => row[field] === value),
            );
          return {
            unique: async () => {
              const matches = matchingRows();
              expect(matches.length).toBeLessThanOrEqual(1);
              return matches[0] ?? null;
            },
            first: async () => matchingRows()[0] ?? null,
            order(direction: "desc") {
              expect(name).toBe("by_lesson_and_version");
              expect(direction).toBe("desc");
              return {
                first: async () =>
                  matchingRows().sort((a, b) => Number(b.version) - Number(a.version))[0] ?? null,
              };
            },
          };
        },
      };
    },
    async insert(table: Table, value: Omit<Row, "_id">) {
      const id = `${table}:${++nextId}`;
      rows[table].push({ ...value, _id: id });
      return id;
    },
  };
  return { ctx: { db } as unknown as MutationCtx, db, rows };
}

function authoredMarkdown(): string[] {
  const source = readFileSync(
    resolve(__dirname, "../../../convex/seed/seed_module_3_lessons.ts"),
    "utf8",
  );
  // Read only quoted string literals. Keep escapes from the source intact.
  return Array.from(
    source.matchAll(/\bmarkdown:\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g),
    ([, literal]) => runInNewContext(literal) as string,
  );
}

describe("IM1 Module 3 lesson seed", () => {
  it("writes all 53 authored text sections to their published v1 phases and reruns without writes", async () => {
    const { ctx, rows } = makeStore();

    const result = await seed(ctx, {});
    expect(result.lessons.map((lesson) => lesson.phasesCreated)).toEqual([9, 7, 9, 8, 12, 8]);
    expect(rows.lesson_versions).toHaveLength(6);
    expect(
      rows.lesson_versions.every(
        (version) => version.version === 1 && version.status === "published",
      ),
    ).toBe(true);
    const markdown = authoredMarkdown();
    expect(markdown).toHaveLength(53);
    expect(rows.phase_sections).toEqual(
      rows.phase_versions.map((phase, index) =>
        expect.objectContaining({
          phaseVersionId: phase._id,
          sequenceOrder: 1,
          sectionType: "text",
          content: { markdown: markdown[index] },
        }),
      ),
    );
    const snapshot = structuredClone(rows);

    expect((await seed(ctx, {})).lessons.every((lesson) => lesson.phasesCreated === 0)).toBe(true);
    expect(rows).toEqual(snapshot);
  });

  it("restores sections for all 53 legacy phases without recreating the phases", async () => {
    const { ctx, rows } = makeStore();
    await seed(ctx, {});
    const storedPhases = structuredClone(rows.phase_versions);
    rows.phase_sections.length = 0;

    expect((await seed(ctx, {})).lessons.every((lesson) => lesson.phasesCreated === 0)).toBe(true);
    expect(rows.phase_versions).toEqual(storedPhases);
    expect(rows.phase_sections.map((section) => section.phaseVersionId)).toEqual(
      storedPhases.map((phase) => phase._id),
    );
    expect(rows.phase_sections.map((section) => section.content)).toEqual(
      authoredMarkdown().map((markdown) => ({ markdown })),
    );
    const storedSections = structuredClone(rows.phase_sections);
    await seed(ctx, {});
    expect(rows.phase_sections).toEqual(storedSections);
  });

  it("preserves populated, edited and removed legacy phases", async () => {
    const { ctx, db, rows } = makeStore();
    await seed(ctx, {});
    const [populated, edited, removed] = rows.phase_versions;
    rows.phase_sections.length = 0;
    rows.phase_versions.splice(2, 1);
    edited.title = "Teacher edit";
    const existingSectionId = await db.insert("phase_sections", {
      phaseVersionId: populated._id,
      sectionType: "text",
      sequenceOrder: 2,
      content: { markdown: "Teacher notes" },
    });
    const storedPhases = structuredClone(rows.phase_versions);

    await seed(ctx, {});

    expect(rows.phase_versions).toEqual(storedPhases);
    expect(rows.phase_versions.some((phase) => phase._id === removed._id)).toBe(false);
    expect(rows.phase_sections).toHaveLength(51);
    expect(
      rows.phase_sections.filter((section) => section.phaseVersionId === populated._id),
    ).toEqual([
      {
        _id: existingSectionId,
        phaseVersionId: populated._id,
        sectionType: "text",
        sequenceOrder: 2,
        content: { markdown: "Teacher notes" },
      },
    ]);
    expect(rows.phase_sections.some((section) => section.phaseVersionId === edited._id)).toBe(
      false,
    );
  });

  it("leaves newer, nonpublished and edited lesson versions untouched", async () => {
    const { ctx, db, rows } = makeStore();
    await seed(ctx, {});
    const [oldVersion, draft, edited] = rows.lesson_versions;
    rows.phase_sections.length = 0;
    draft.status = "draft";
    edited.description = "Teacher revision";
    const { _id: _oldId, ...versionFields } = oldVersion;
    const newerId = await db.insert("lesson_versions", { ...versionFields, version: 2 });
    await db.insert("phase_versions", {
      lessonVersionId: newerId,
      phaseNumber: 1,
      title: "Vocabulary",
      phaseType: "vocabulary",
      estimatedMinutes: 10,
      createdAt: 0,
    });
    const storedVersions = structuredClone(rows.lesson_versions);
    const storedPhases = structuredClone(rows.phase_versions);

    await seed(ctx, {});

    expect(rows.lesson_versions).toEqual(storedVersions);
    expect(rows.phase_versions).toEqual(storedPhases);
    const untouchedIds = new Set([oldVersion._id, newerId, draft._id, edited._id]);
    const eligiblePhases = storedPhases.filter(
      (phase) => !untouchedIds.has(String(phase.lessonVersionId)),
    );
    expect(rows.phase_sections.map((section) => section.phaseVersionId)).toEqual(
      eligiblePhases.map((phase) => phase._id),
    );
    expect(rows.phase_sections).toHaveLength(28);
  });
});
