import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";

const seedRoot = resolve(import.meta.dirname, "../../../convex/seed");
const files = readdirSync(seedRoot).filter(
  (file) =>
    /^seed_lesson_\d+_\d+\.ts$/.test(file) &&
    !["seed_lesson_1_1.ts", "seed_lesson_1_6.ts"].includes(file),
);

it("writes only schema fields to legacy activity phase sections", async () => {
  expect(files).toHaveLength(50);

  for (const file of files) {
    const rows: Array<{ table: string; id: string; data: Record<string, unknown> }> = [];
    const db = {
      normalizeId: (table: string, id: string) =>
        rows.some((row) => row.table === table && row.id === id) ? id : null,
      query(table: string) {
        let read = () =>
          rows.filter((row) => row.table === table).map((row) => ({ _id: row.id, ...row.data }));
        const chain = {
          withIndex(
            _name: string,
            build?: (query: { eq: (field: string, value: unknown) => unknown }) => unknown,
          ) {
            const source = read;
            const filters: Array<[string, unknown]> = [];
            const query = {
              eq(field: string, value: unknown) {
                filters.push([field, value]);
                return query;
              },
            };
            build?.(query);
            read = () =>
              source().filter((row) =>
                filters.every(
                  ([field, value]) => (row as Record<string, unknown>)[field] === value,
                ),
              );
            return chain;
          },
          filter() {
            return chain;
          },
          order() {
            return chain;
          },
          first: async () => read()[0] ?? null,
          unique: async () => read()[0] ?? null,
          collect: async () => read(),
          take: async (limit: number) => read().slice(0, limit),
        };
        return chain;
      },
      get: async (id: string) => {
        const row = rows.find((candidate) => candidate.id === id);
        return row ? { _id: id, ...row.data } : null;
      },
      insert: async (table: string, data: Record<string, unknown>) => {
        const id = `row-${rows.length}`;
        rows.push({ table, id, data });
        return id;
      },
      patch: async (id: string, data: Record<string, unknown>) => {
        const row = rows.find((candidate) => candidate.id === id);
        if (!row) throw new Error(`Missing row ${id}`);
        Object.assign(row.data, data);
      },
      delete: async () => {},
    };
    const exports = await import(/* @vite-ignore */ pathToFileURL(resolve(seedRoot, file)).href);
    const seed = Object.values(exports).find(
      (value) => value && typeof (value as { _handler?: unknown })._handler === "function",
    ) as { _handler: (ctx: unknown, args: object) => Promise<unknown> };

    await seed._handler(
      { db, scheduler: { runAfter: async () => {} }, runMutation: async () => null },
      {},
    );

    for (const row of rows.filter((candidate) => candidate.table === "phase_sections")) {
      if (row.data.sectionType === "activity") {
        expect(Object.keys(row.data.content as object).sort(), file).toEqual([
          "activityId",
          "componentKey",
        ]);
      }
    }
  }
});
