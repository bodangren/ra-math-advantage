import assert from "node:assert/strict";

type Row = Record<string, unknown> & { _id: string };
type Seed = { _handler: (context: unknown, args: object) => Promise<unknown> };

const phaseTypes = new Set(["worked_example", "guided_practice", "independent_practice"]);

async function capture(seed: Seed) {
  const tables = new Map<string, Row[]>();
  const rows = (table: string) => tables.get(table) ?? [];
  const db = {
    query(table: string) {
      const filters: Array<[string, unknown]> = [];
      const index = {
        eq(field: string, value: unknown) {
          filters.push([field, value]);
          return index;
        },
      };
      const matching = () =>
        rows(table).filter((row) => filters.every(([field, value]) => row[field] === value));
      const query = {
        withIndex(_name: string, select: (query: typeof index) => unknown) {
          select(index);
          return query;
        },
        async first() {
          return matching()[0] ?? null;
        },
        async unique() {
          const matches = matching();
          assert.ok(matches.length <= 1);
          return matches[0] ?? null;
        },
        async take(limit: number) {
          return matching().slice(0, limit);
        },
        async collect() {
          return matching();
        },
      };
      return query;
    },
    async insert(table: string, value: Record<string, unknown>) {
      const entries = rows(table);
      const id = `${table}:${entries.length + 1}`;
      entries.push({ ...value, _id: id });
      tables.set(table, entries);
      return id;
    },
    async get(id: string) {
      return rows(id.split(":")[0]).find((row) => row._id === id) ?? null;
    },
    async patch(id: string, value: Record<string, unknown>) {
      const row = await db.get(id);
      assert.ok(row, `Missing row ${id}`);
      Object.assign(row, value);
    },
  };
  await seed._handler({ db }, {});
  const published = rows("lesson_versions")
    .filter((row) => row.status === "published")
    .sort((a, b) => Number(b.version) - Number(a.version))[0];
  assert.ok(published && typeof published.version === "number");
  const phases = rows("phase_versions")
    .filter((row) => row.lessonVersionId === published._id && phaseTypes.has(String(row.phaseType)))
    .sort((a, b) => Number(a.phaseNumber) - Number(b.phaseNumber))
    .map((phase) => ({
      title: phase.title,
      phaseType: phase.phaseType,
      sections: rows("phase_sections")
        .filter((row) => row.phaseVersionId === phase._id)
        .sort((a, b) => Number(a.sequenceOrder) - Number(b.sequenceOrder))
        .map(({ content }) => {
          const { markdown, activityId } = content as { markdown?: string; activityId?: string };
          if (!activityId) return { markdown };
          const activity = rows("activities").find((row) => row._id === activityId);
          assert.ok(activity, `Missing activity ${activityId}`);
          const { componentKey, props, stableActivityId } = activity;
          return { activity: { componentKey, props, stableActivityId } };
        }),
    }));
  return { title: published.title, version: published.version, phases };
}

const moduleNumber = process.argv[2] ?? "2";
const lessonCounts = { "2": 5, "3": 5, "4": 6, "5": 5, "6": 5, "7": 6, "8": 5, "9": 7 } as const;
assert.ok(Object.hasOwn(lessonCounts, moduleNumber), "Use a module number from 2 through 9.");
const count = lessonCounts[moduleNumber as keyof typeof lessonCounts];
const lessons = await Promise.all(
  Array.from({ length: count }, async (_, index) => {
    const key = `${moduleNumber}_${index + 1}`;
    const seed = (await import(`../convex/seed/seed_lesson_${key}.ts`))[`seedLesson${key}`] as Seed;
    return capture(seed);
  }),
);
process.stdout.write(JSON.stringify(lessons) + "\n");
