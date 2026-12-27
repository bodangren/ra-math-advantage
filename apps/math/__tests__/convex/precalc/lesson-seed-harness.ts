type Row = Record<string, unknown> & { _id: string };

export function createHarness() {
  const rows: Record<string, Row[]> = {
    lessons: [],
    lesson_versions: [],
    phase_versions: [],
    phase_sections: [],
    activities: [],
  };
  const db = {
    get: async (table: string, id?: string) =>
      (id ? rows[table] : Object.values(rows).flat())?.find((row) => row._id === (id ?? table)) ??
      null,
    query: (table: string) => ({
      withIndex: (
        _name: string,
        configure?: (query: { eq: (field: string, value: unknown) => unknown }) => unknown,
      ) => {
        const filters = new Map<string, unknown>();
        const ceilings = new Map<string, number>();
        const query = {
          lte(field: string, value: number) {
            ceilings.set(field, value);
            return query;
          },
          eq(field: string, value: unknown) {
            filters.set(field, value);
            return query;
          },
        };
        configure?.(query);
        const matches = () =>
          (rows[table] ?? []).filter(
            (row) =>
              [...ceilings].every(([key, value]) => Number(row[key]) <= value) &&
              [...filters].every(([key, value]) => row[key] === value),
          );
        return {
          order: (direction: "asc" | "desc" = "desc") => {
            const ordered = direction === "desc" ? matches().reverse() : matches();
            return {
              async *[Symbol.asyncIterator]() {
                yield* ordered;
              },
              take: async (limit: number) => ordered.slice(0, limit),
              first: async () => ordered[0] ?? null,
            };
          },
          collect: async () => matches(),
          take: async (limit: number) => matches().slice(0, limit),
          first: async () => matches()[0] ?? null,
          unique: async () => {
            const found = matches();
            if (found.length > 1) throw new Error(`Duplicate ${table} rows`);
            return found[0] ?? null;
          },
        };
      },
    }),
    insert: async (table: string, document: Record<string, unknown>) => {
      const target = rows[table] ?? (rows[table] = []);
      const id = `${table}:${target.length + 1}`;
      target.push({ _id: id, ...document });
      return id;
    },
    patch: async (id: string, document: Record<string, unknown>) => {
      const row = Object.values(rows)
        .flat()
        .find((candidate) => candidate._id === id);
      if (!row) throw new Error(`Missing row ${id}`);
      Object.assign(row, document);
    },
  };
  return { db, rows };
}
