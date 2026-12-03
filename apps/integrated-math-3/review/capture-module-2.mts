import assert from "node:assert/strict";
import { seedLesson2_1 } from "../convex/seed/seed_lesson_2_1";
import { seedLesson2_2 } from "../convex/seed/seed_lesson_2_2";
import { seedLesson2_3 } from "../convex/seed/seed_lesson_2_3";
import { seedLesson2_4 } from "../convex/seed/seed_lesson_2_4";
import { seedLesson2_5 } from "../convex/seed/seed_lesson_2_5";
import { seedLesson3_1 } from "../convex/seed/seed_lesson_3_1";
import { seedLesson3_2 } from "../convex/seed/seed_lesson_3_2";
import { seedLesson3_3 } from "../convex/seed/seed_lesson_3_3";
import { seedLesson3_4 } from "../convex/seed/seed_lesson_3_4";
import { seedLesson3_5 } from "../convex/seed/seed_lesson_3_5";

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
assert.ok(moduleNumber === "2" || moduleNumber === "3", "Use module number 2 or 3.");
const seeds =
  moduleNumber === "2"
    ? [seedLesson2_1, seedLesson2_2, seedLesson2_3, seedLesson2_4, seedLesson2_5]
    : [seedLesson3_1, seedLesson3_2, seedLesson3_3, seedLesson3_4, seedLesson3_5];
const lessons = await Promise.all(seeds.map((seed) => capture(seed as unknown as Seed)));
process.stdout.write(JSON.stringify(lessons) + "\n");
