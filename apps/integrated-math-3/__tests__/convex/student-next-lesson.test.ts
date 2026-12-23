import { expect, it } from "vitest";
import { getNextLesson } from "@/convex/student";

// The lesson index is ordered by unit and position. Version reads use descending order.
async function next(unitNumber: number, lessonNumber: number) {
  const lessons = [
    { _id: "first", unitNumber: 1, orderIndex: 1, slug: "first" },
    { _id: "draft", unitNumber: 1, orderIndex: 2, slug: "draft" },
    { _id: "empty", unitNumber: 1, orderIndex: 3, slug: "empty" },
    { _id: "second", unitNumber: 2, orderIndex: 1, slug: "quadratics", title: "Old title" },
    { _id: "last", unitNumber: 2, orderIndex: 2, slug: "last", title: "Last lesson" },
  ];
  const versions = [
    { _id: "d", lessonId: "draft", status: "draft" },
    { _id: "e", lessonId: "empty", status: "published" },
    { _id: "hidden", lessonId: "second", status: "draft", title: "Draft" },
    { _id: "v", lessonId: "second", status: "published", title: "Quadratic functions" },
    { _id: "z", lessonId: "last", status: "published" },
  ];
  const rows: Record<string, Record<string, unknown>[]> = {
    lessons,
    lesson_versions: versions,
    phase_versions: [{ lessonVersionId: "v" }, { lessonVersionId: "z" }],
  };
  const db = {
    query: (table: string) => ({
      withIndex(name: string, configure: (q: unknown) => unknown) {
        const index = {
          gte: (field: string, value: number) =>
            rows[table].filter((r) => Number(r[field]) >= value),
          eq: (field: string, value: unknown) => rows[table].filter((r) => r[field] === value),
        };
        const selected = configure(index) as (typeof rows)[string];
        if (name === "by_unit_and_order") return selected;
        if (name === "by_lesson_and_version")
          return {
            order: (order: string) => {
              expect(order).toBe("desc");
              return selected;
            },
          };
        expect(name).toBe("by_lesson_version");
        return { first: async () => selected[0] ?? null };
      },
    }),
  };
  return Reflect.get(getNextLesson, "_handler")({ db }, { unitNumber, lessonNumber });
}

it("crosses units, skipping drafts and empty lessons", async () => {
  await expect(next(1, 1)).resolves.toEqual({
    slug: "quadratics",
    number: "2.1",
    title: "Quadratic functions",
  });
});
it("uses the lesson title when the published version has none", async () => {
  await expect(next(2, 1)).resolves.toEqual({ slug: "last", number: "2.2", title: "Last lesson" });
});
it.each([
  [2, 2],
  [0, 1],
])("does not suggest a lesson after %i.%i", async (unit, lesson) => {
  await expect(next(unit, lesson)).resolves.toBeNull();
});
