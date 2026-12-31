import { describe, expect, it, vi } from "vitest";
import type { QueryCtx } from "@/convex/_generated/server";

const tables: Record<string, Record<string, unknown>[]> = {
  lessons: [
    { _id: "live", unitNumber: 1, orderIndex: 1, title: "Live", slug: "unit-2-lesson-1" },
    { _id: "draft", unitNumber: 2, orderIndex: 1, title: "Private draft", slug: "draft" },
    {
      _id: "capstone",
      unitNumber: 9,
      orderIndex: 1,
      title: "Private capstone",
      slug: "capstone",
      metadata: { tags: ["capstone"] },
    },
  ],
  lesson_versions: [
    { _id: "v1", lessonId: "live", version: 1, status: "published" },
    { _id: "v2", lessonId: "live", version: 2, status: "draft" },
    { _id: "v3", lessonId: "draft", version: 1, status: "draft" },
  ],
  phase_versions: [
    { _id: "p1", lessonVersionId: "v1" },
    { _id: "p2", lessonVersionId: "v2" },
    { _id: "p3", lessonVersionId: "v1" },
  ],
  phase_sections: [
    { phaseVersionId: "p1", sectionType: "activity", content: { activityId: "a1" } },
    { phaseVersionId: "p3", sectionType: "activity", content: { activityId: "a1" } },
    { phaseVersionId: "p2", sectionType: "activity", content: { activityId: "a2" } },
  ],
  activities: [{ _id: "a1" }, { _id: "a2" }, { _id: "orphan" }],
};
function context(sectionReads: string[] = []): QueryCtx {
  return {
    db: {
      normalizeId: (table: string, id: string) =>
        tables[table].some((row) => row._id === id) ? id : null,
      get: async (id: string) =>
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null,
      query(table: string) {
        let rows = tables[table] ?? [];
        const index = {
          eq(field: string, value: unknown) {
            rows = rows.filter((row) => row[field] === value);
            return index;
          },
        };
        const query = {
          collect: async () => rows,
          unique: async () => rows[0] ?? null,
          withIndex: (name: string, configure: (q: typeof index) => unknown) => {
            if (table === "phase_sections") sectionReads.push(name);
            configure(index);
            return query;
          },
          filter: () => query,
        };
        return query;
      },
    },
  } as unknown as QueryCtx;
}
async function run(name: string, ctx = context()) {
  const source =
    await vi.importActual<
      Record<string, { _handler: (ctx: QueryCtx, args: object) => Promise<unknown> }>
    >("@/convex/public");
  return source[name]._handler(ctx, {});
}
describe("public curriculum publication boundary", () => {
  it("counts unique published activities with a single indexed read across phases", async () => {
    const sectionReads: string[] = [];
    expect(await run("getCurriculumStats", context(sectionReads))).toEqual({
      unitCount: 1,
      lessonCount: 1,
      activityCount: 1,
    });
    expect(sectionReads).toEqual(["by_section_type"]);
  });
  it.each(["getUnits", "getUnitSummaries", "getCurriculum"])(
    "%s hides draft-only units",
    async (name) => {
      const rows = (await run(name)) as { unitNumber: number }[];
      expect(rows.map((row) => row.unitNumber)).toEqual([1]);
    },
  );
  it("uses each published version once for the lesson directory", async () => {
    const ctx = context();
    const query = vi.spyOn(ctx.db, "query");
    const source =
      await vi.importActual<
        Record<string, { _handler: (ctx: QueryCtx, args: object) => Promise<unknown> }>
      >("@/convex/public");
    const units = await source.getCurriculum._handler(ctx, {});
    expect(units).toMatchObject([{ lessons: [{ slug: "unit-2-lesson-1" }] }]);
    expect(query.mock.calls.filter(([table]) => table === "lesson_versions")).toHaveLength(
      tables.lessons.length,
    );
    expect(query).not.toHaveBeenCalledWith("phase_versions");
    expect(query).not.toHaveBeenCalledWith("phase_sections");
  });
  it("does not publish draft capstone metadata", async () => {
    expect(await run("getCapstonePageData")).toMatchObject({
      capstone: null,
      publishedWeeks: [],
      instructionalUnits: [{ unitNumber: 1 }],
    });
  });
  it("resolves lesson slugs and IDs without returning a document from another table", async () => {
    const source =
      await vi.importActual<
        Record<
          string,
          { _handler: (ctx: QueryCtx, args: { identifier: string }) => Promise<unknown> }
        >
      >("@/convex/api");
    const resolve = (identifier: string) =>
      source.getLessonBySlugOrId._handler(context(), { identifier });
    expect(await resolve("live")).toEqual(tables.lessons[0]);
    expect(await resolve("unit-2-lesson-1")).toEqual(tables.lessons[0]);
    expect(await resolve("unknown")).toBeNull();
    expect(await resolve("a1")).toBeNull();
    expect(await resolve("p1")).toBeNull();
  });
});
