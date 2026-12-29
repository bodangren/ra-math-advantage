import { expect } from "vitest";
import type { MutationCtx } from "@/convex/_generated/server";

export type Row = Record<string, unknown> & { _id: string };
/** A small in-memory database for the course seed and the lesson functions. */
export function fixture() {
  const tables: Record<string, Row[]> = {};
  const rows = (table: string) => (tables[table] ??= []);
  const db = {
    get: async (id: string) => rows(id.split(":")[0]).find((row) => row._id === id) ?? null,
    patch: async (id: string, patch: Record<string, unknown>) => {
      Object.assign(
        rows(id.split(":")[0]).find((row) => row._id === id)!,
        patch,
      );
    },
    insert: async (table: string, doc: Record<string, unknown>) => {
      const id = table + ":" + rows(table).length;
      rows(table).push({ ...doc, _id: id });
      return id;
    },
    query(table: string) {
      const fields: Record<string, unknown> = {};
      let after = 0;
      const result = () =>
        rows(table)
          .filter(
            (row) =>
              Object.entries(fields).every(([k, v]) => row[k] === v) &&
              (!after || Number(row.attemptOrdinal) > after),
          )
          // The database index returns the phases in the order of their numbers.
          .sort((a, b) =>
            table === "phase_versions" ? Number(a.phaseNumber) - Number(b.phaseNumber) : 0,
          );
      let descending = false;
      const query = {
        collect: async () => result(),
        async *[Symbol.asyncIterator]() {
          yield* result();
        },
        order(direction: string) {
          descending = direction === "desc";
          return query;
        },
        first() {
          return result().at(descending ? -1 : 0) ?? null;
        },
        eq(key: string, value: unknown) {
          fields[key] = value;
          return query;
        },
        gt(key: string, value: number) {
          expect(key).toBe("attemptOrdinal");
          after = value;
          return query;
        },
        // The ranges of the AP checks and the ordinals of one course select no row in these tests.
        gte: () => query,
        lte: () => query,
        withIndex(_name: string, apply: (q: unknown) => unknown) {
          apply(query);
          return query;
        },
        unique() {
          const found = result();
          if (found.length > 1) throw new Error("Duplicate row");
          return found[0] ?? null;
        },
        take(n: number) {
          return result().slice(0, n);
        },
      };
      return query;
    },
  };
  return { ctx: { db } as unknown as MutationCtx, rows, tables };
}
