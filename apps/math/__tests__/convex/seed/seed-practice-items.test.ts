import { seedProblemFamilies } from "@/convex/seed/seed_problem_families";
import { canonicalCcssCode } from "@/lib/courses/ccss";
import { describe, expect, it } from "vitest";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { seedPracticeItems } from "@/convex/seed/seed_practice_items";

type Row = Record<string, unknown> & { _id: string };
type Table =
  | "practice_variants"
  | "competency_standards"
  | "activities"
  | "practice_items"
  | "phase_sections"
  | "phase_versions"
  | "lesson_versions"
  | "lessons";

function fixture(input: { activities: Row[]; standards?: Row[]; items?: Row[] }) {
  const rows: Record<Table, Row[]> = {
    practice_variants: IM3_PROBLEM_FAMILIES.map((family, index) => ({
      _id: `practice_variants:${index}`,
      ...family,
    })),
    competency_standards: input.standards ?? [],
    activities: input.activities,
    practice_items: input.items ?? [],
    phase_sections: [],
    phase_versions: [],
    lesson_versions: [],
    lessons: [],
  };
  let nextId = 1;
  let fallbackActivityReads = 0;
  const db = {
    async get(id: string) {
      return (
        Object.values(rows)
          .flat()
          .find((row) => row._id === id) ?? null
      );
    },
    query(table: Table) {
      const select = (conditions: [string, unknown][]) => {
        const selected = rows[table].filter((row) =>
          conditions.every(([field, value]) => row[field] === value),
        );
        return {
          async *[Symbol.asyncIterator]() {
            yield* selected;
          },
          unique: async () => {
            if (selected.length > 1) throw new Error("Expected one row");
            return selected[0] ?? null;
          },
          first: async () => selected[0] ?? null,
          take: async (count: number) => selected.slice(0, count),
        };
      };
      return {
        withIndex(
          _name: string,
          callback: (q: { eq(field: string, value: unknown): unknown }) => unknown,
        ) {
          const conditions: [string, unknown][] = [];
          callback({
            eq(field: string, value: unknown) {
              conditions.push([field, value]);
              return this;
            },
          });
          return select(conditions);
        },
        take: async (count: number) => {
          if (table === "activities") fallbackActivityReads += 1;
          return rows[table].slice(0, count);
        },
      };
    },
    async insert(table: Table, value: Record<string, unknown>) {
      const id = `${table}:new-${nextId++}`;
      rows[table].push({ _id: id, ...value });
      return id;
    },
    async patch(id: string, value: Record<string, unknown>) {
      for (const tableRows of Object.values(rows)) {
        const row = tableRows.find((candidate) => candidate._id === id);
        if (row) Object.assign(row, value);
      }
    },
  };
  const handler = seedPracticeItems as unknown as {
    _handler(ctx: {
      db: typeof db;
    }): Promise<
      Array<{ practiceItemId: string; activityId: string; variantKey: string; success: boolean }>
    >;
  };
  return {
    rows,
    families: () =>
      (seedProblemFamilies as unknown as { _handler(ctx: unknown): Promise<unknown> })._handler({
        db,
      }),
    run: () => handler._handler({ db }),
    fallbackActivityReads: () => fallbackActivityReads,
  };
}

function firstFamilyForComponent(componentKey: string) {
  const family = IM3_PROBLEM_FAMILIES.find((item) => item.componentKey === componentKey);
  if (!family) throw new Error(`Missing family for ${componentKey}`);
  return family;
}

describe("seedPracticeItems", () => {
  it("stores a resolvable parent variant key in the standard selection branch", async () => {
    const family = firstFamilyForComponent("comprehension-quiz");
    const standardId = "competency_standards:target";
    const activityId = "activities:standard";
    const f = fixture({
      standards: [{ _id: standardId, code: family.objectiveIds[0] }],
      activities: [{ _id: activityId, componentKey: family.componentKey, standardId }],
    });

    const result = await f.run();
    const item = f.rows.practice_items[0];
    expect(item).toMatchObject({
      activityId,
      variantKey: family.variantKey,
      practiceItemId: `${family.variantKey}:${activityId}`,
      legacyProblemFamilyId: family.variantKey,
      variantLabel: "Set A",
    });
    expect(
      f.rows.practice_variants.filter((row) => row.variantKey === item.variantKey),
    ).toHaveLength(1);
    expect(result.find((row) => row.practiceItemId === item.practiceItemId)?.variantKey).toBe(
      family.variantKey,
    );

    const snapshot = structuredClone(f.rows.practice_items);
    await f.run();
    expect(f.rows.practice_items).toEqual(snapshot);
  });

  const family = firstFamilyForComponent("comprehension-quiz");
  const standard = { _id: "standards:target", code: family.objectiveIds[0] };
  const activity = {
    _id: "activities:target",
    componentKey: family.componentKey,
    standardId: standard._id,
  };
  const practiceItemId = `${family.variantKey}:${activity._id}`;
  const legacy = {
    _id: "practice_items:legacy",
    activityId: activity._id,
    practiceItemId,
    variantKey: practiceItemId,
    legacyProblemFamilyId: family.variantKey,
    variantLabel: "Set A",
  };

  it("repairs the activity-specific key only for a verified legacy owner", async () => {
    const f = fixture({ activities: [activity], standards: [standard], items: [{ ...legacy }] });
    const result = await f.run();
    expect(f.rows.practice_items).toEqual([{ ...legacy, variantKey: family.variantKey }]);
    expect(result.filter((row) => row.success)).toEqual([
      { practiceItemId, activityId: activity._id, variantKey: family.variantKey, success: true },
    ]);
    expect(await f.run()).toEqual(result);
  });

  it("never falls back to the component when no standard exists", async () => {
    const f = fixture({
      activities: [
        { _id: activity._id, componentKey: family.componentKey },
        { _id: "activities:other", componentKey: "step-by-step-solver" },
      ],
      items: [{ ...legacy }],
    });
    const result = await f.run();
    expect(f.fallbackActivityReads()).toBe(0);
    expect(result.some((row) => row.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([legacy]);
  });

  it("skips other standards, other components and activities excluded from review", async () => {
    const f = fixture({
      standards: [standard],
      activities: [
        { ...activity, srsEligible: false },
        { ...activity, _id: "activities:other", standardId: "standards:other" },
        { ...activity, _id: "activities:unlinked", standardId: undefined },
        { ...activity, _id: "activities:other-component", componentKey: "unrelated" },
      ],
      items: [{ ...legacy }],
    });
    const result = await f.run();
    expect(result.some((row) => row.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([legacy]);
    expect(f.fallbackActivityReads()).toBe(0);
  });

  it.each([
    { variantKey: "another-family", legacyProblemFamilyId: "another-family" },
    { variantKey: "another-family" },
    { variantKey: family.variantKey, legacyProblemFamilyId: "another-family" },
    { practiceItemId: "custom", variantKey: family.variantKey },
    { practiceItemId: "custom" },
  ])("does not claim or change an unrelated or conflicting item %j", async (overrides) => {
    const item = { ...legacy, ...overrides };
    const f = fixture({ activities: [activity], standards: [standard], items: [{ ...item }] });
    const result = await f.run();
    expect(result.some((row) => row.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([item]);
  });

  it("does not repair an activity with duplicate item links", async () => {
    const items = [{ ...legacy }, { ...legacy, _id: "practice_items:duplicate" }];
    const f = fixture({
      activities: [activity],
      standards: [standard],
      items: structuredClone(items),
    });
    expect((await f.run()).some((row) => row.success)).toBe(false);
    expect(f.rows.practice_items).toEqual(items);
  });

  it("does not pick a graphing method by seed order or repair a previous guess", async () => {
    const graph = firstFamilyForComponent("graphing-explorer");
    const graphActivity = { ...activity, componentKey: graph.componentKey };
    const id = `${graph.variantKey}:${graphActivity._id}`;
    const previous = {
      ...legacy,
      practiceItemId: id,
      variantKey: id,
      legacyProblemFamilyId: graph.variantKey,
    };
    const f = fixture({
      standards: [{ _id: standard._id, code: graph.objectiveIds[0] }],
      activities: [graphActivity, { ...graphActivity, _id: "activities:new" }],
      items: [{ ...previous }],
    });
    expect((await f.run()).some((row) => row.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([previous]);
  });

  it("checks the saved primary objective and component against the catalogue", async () => {
    const f = fixture({ activities: [activity], standards: [standard] });
    const row = f.rows.practice_variants.find((item) => item.variantKey === family.variantKey)!;
    row.objectiveIds = ["another-standard", ...family.objectiveIds];
    f.rows.competency_standards[0] = { ...standard, code: "another-standard" };
    expect((await f.run()).some((item) => item.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([]);
    row.objectiveIds = family.objectiveIds;
    f.rows.competency_standards[0] = standard;
    row.componentKey = "stale";
    f.rows.activities[0] = { ...activity, componentKey: "stale" };
    expect((await f.run()).some((item) => item.success)).toBe(false);
    expect(f.rows.practice_items).toEqual([]);
  });
});

it("canonicalizes existing and fresh IM3 variants without changing another course or unrelated objectives", async () => {
  const f = fixture({ activities: [] });
  const legacy = f.rows.practice_variants.find(
    (r) => r.variantKey === "step-by-step-solver:complex-number-operations",
  )!;
  const other: Row = { ...legacy, courseKey: "im1", _id: "other" };
  f.rows.practice_variants.unshift(other);
  await f.families();
  expect(legacy.objectiveIds).toEqual(["HSN-CN.A.1", "HSN-CN.C.7"]);
  expect(other.objectiveIds).toEqual(["N-CN.A.1", "N-CN.C.7"]);
  const saved = structuredClone(f.rows.practice_variants);
  await f.families();
  expect(f.rows.practice_variants).toEqual(saved);
  const fresh = fixture({ activities: [] });
  fresh.rows.practice_variants.length = 0;
  await fresh.families();
  expect(fresh.rows.practice_variants).toHaveLength(IM3_PROBLEM_FAMILIES.length);
  for (const row of fresh.rows.practice_variants) {
    const expected = IM3_PROBLEM_FAMILIES.find((family) => family.variantKey === row.variantKey)!;
    expect(row.objectiveIds).toEqual(expected.objectiveIds.map(canonicalCcssCode));
  }
});
it("matches only an eligible activity with the canonical primary standard", async () => {
  const variantKey = "step-by-step-solver:complex-number-operations";
  const activity = {
    _id: "a",
    componentKey: "step-by-step-solver",
    standardId: "primary",
    srsEligible: true,
  };
  const f = fixture({
    activities: [activity, { ...activity, _id: "other", standardId: "missing" }],
    standards: [{ _id: "primary", code: "HSN-CN.A.1" }],
  });
  await f.families();
  expect((await f.run()).filter((row) => row.success)).toMatchObject([
    { variantKey, activityId: "a" },
  ]);
});
it("refuses shared card keys and activity ownership in another course", async () => {
  const family = firstFamilyForComponent("comprehension-quiz");
  const activity = {
    _id: "a",
    componentKey: family.componentKey,
    standardId: "primary",
    srsEligible: true,
  };
  const f = fixture({
    activities: [activity],
    standards: [{ _id: "primary", code: family.objectiveIds[0] }],
  });
  f.rows.practice_variants.push({ ...family, _id: "other", courseKey: "im2" });
  expect((await f.run()).some((row) => row.success)).toBe(false);
  f.rows.practice_variants.pop();
  f.rows.phase_sections.push({ _id: "s", "content.activityId": "a", phaseVersionId: "phase" });
  f.rows.phase_versions.push({ _id: "phase", lessonVersionId: "v" });
  f.rows.lesson_versions.push({ _id: "v", lessonId: "l" });
  f.rows.lessons.push({ _id: "l", courseKey: "im2" });
  expect((await f.run()).some((row) => row.success)).toBe(false);
  expect(f.rows.practice_items).toHaveLength(0);
});
