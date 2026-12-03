import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";
import { getPropsSchema } from "@/lib/activities/schemas";

const seedRoot = resolve(import.meta.dirname, "../../../convex/seed");
const files = readdirSync(seedRoot).filter((file) => /^seed_lesson_\d+_\d+\.ts$/.test(file));

function hasUniquePhaseNumbersByLessonVersion(
  phases: Array<{ data: Record<string, unknown> }>,
): boolean {
  const phaseNumbersByVersion = new Map<unknown, Set<unknown>>();
  for (const phase of phases) {
    const lessonVersionId = phase.data.lessonVersionId;
    const phaseNumbers = phaseNumbersByVersion.get(lessonVersionId) ?? new Set();
    if (phaseNumbers.has(phase.data.phaseNumber)) return false;
    phaseNumbers.add(phase.data.phaseNumber);
    phaseNumbersByVersion.set(lessonVersionId, phaseNumbers);
  }
  return true;
}

it("covers all 52 lesson seeds", () => expect(files).toHaveLength(52));

it("allows repeated phase numbers across versions, but not within one version", () => {
  expect(
    hasUniquePhaseNumbersByLessonVersion([
      { data: { lessonVersionId: "version-1", phaseNumber: 1 } },
      { data: { lessonVersionId: "version-2", phaseNumber: 1 } },
    ]),
  ).toBe(true);
  expect(
    hasUniquePhaseNumbersByLessonVersion([
      { data: { lessonVersionId: "version-1", phaseNumber: 1 } },
      { data: { lessonVersionId: "version-1", phaseNumber: 1 } },
    ]),
  ).toBe(false);
});

it.each(files)("%s writes valid activities and linked phase sections", async (file) => {
  // The mock stores actual writes. Later seed queries read those writes.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Seed documents span multiple Convex tables.
  const rows: Array<{ table: string; id: string; data: Record<string, any> }> = [];
  const db = {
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
              filters.every(([field, value]) => (row as Record<string, unknown>)[field] === value),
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
      const row = rows.find((row) => row.id === id);
      return row ? { _id: id, ...row.data } : null;
    },
    insert: async (table: string, data: Record<string, unknown>) => {
      const id = `row-${rows.length}`;
      rows.push({ table, id, data });
      return id;
    },
    patch: async (id: string, data: Record<string, unknown>) => {
      const row = rows.find((row) => row.id === id);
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
  const activities = rows.filter((row) => row.table === "activities");
  expect(activities.length).toBeGreaterThan(0);
  for (const activity of activities) {
    const schema = getPropsSchema(activity.data.componentKey);
    expect(schema, activity.data.componentKey).toBeDefined();
    expect(schema!.safeParse(activity.data.props), `${file}: ${activity.id}`).toMatchObject({
      success: true,
    });
  }
  const phases = rows.filter((row) => row.table === "phase_versions");
  expect(hasUniquePhaseNumbersByLessonVersion(phases), file).toBe(true);
  if (file === "seed_lesson_1_7.ts") {
    const published = rows.find((row) => row.table === "lesson_versions" && row.data.version === 2);
    expect(published?.data.status).toBe("published");
    const revised = phases.filter((phase) => phase.data.lessonVersionId === published?.id);
    expect(revised.map((phase) => phase.data.title)).toEqual([
      "Explore",
      "Vocabulary",
      "Learn",
      ...[1, 2, 3, 4, 5].flatMap((number) => [
        `Worked Example ${number}`,
        `Guided Example ${number}`,
        `Independent Example ${number}`,
      ]),
      "Discourse",
      "Reflection",
    ]);
    expect(activities.filter((activity) => activity.data.stableActivityId)).toHaveLength(15);
    const firstWrite = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(firstWrite);
  }
  if (file === "seed_lesson_1_8.ts") {
    const published = rows.find((row) => row.table === "lesson_versions" && row.data.version === 2);
    expect(published?.data.status).toBe("published");
    const revised = phases.filter((phase) => phase.data.lessonVersionId === published?.id);
    expect(revised).toHaveLength(27);
    const authored = revised.filter((phase) => phase.data.metadata?.lesson18Example);
    expect(authored).toHaveLength(21);
    expect(authored.map((phase) => phase.data.title)).toEqual(
      [1, 2, 3, 4, 5, 6, 7].flatMap((number) => [
        `Worked Example ${number}`,
        `Guided Example ${number}`,
        `Independent Example ${number}`,
      ]),
    );
    const firstWrite = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(firstWrite);
  }
  if (file === "seed_lesson_2_1.ts") {
    const version = rows.find((row) => row.table === "lesson_versions" && row.data.version === 2);
    expect(version?.data.status).toBe("published");
    const revised = phases.filter((phase) => phase.data.lessonVersionId === version?.id);
    expect(revised).toHaveLength(24);
    expect(revised.filter((phase) => phase.data.metadata?.lesson21Example)).toHaveLength(18);
    const firstWrite = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(firstWrite);
  }
  if (file === "seed_lesson_2_2.ts") {
    const version = rows.find((row) => row.table === "lesson_versions" && row.data.version === 2);
    expect(version?.data.status).toBe("published");
    const revised = phases.filter((phase) => phase.data.lessonVersionId === version?.id);
    expect(revised).toHaveLength(21);
    expect(revised.filter((phase) => phase.data.metadata?.lesson22Example)).toHaveLength(15);
    const firstWrite = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(firstWrite);
  }
  const lessonRevisions = {
    "seed_lesson_2_3.ts": ["lesson23Example", 27, 21],
    "seed_lesson_2_4.ts": ["lesson24Example", 21, 15],
    "seed_lesson_2_5.ts": ["lesson25Example", 14, 9],
    "seed_lesson_3_1.ts": ["lesson31Example", 11, 6],
    "seed_lesson_3_2.ts": ["lesson32Example", 27, 21],
    "seed_lesson_3_3.ts": ["lesson33Example", 11, 6],
    "seed_lesson_3_4.ts": ["lesson34Example", 15, 9],
    "seed_lesson_3_5.ts": ["lesson35Example", 21, 15],
    "seed_lesson_4_1.ts": ["lesson41Example", 24, 18],
    "seed_lesson_4_2.ts": ["lesson42Example", 24, 18],
    "seed_lesson_4_3.ts": ["lesson43Example", 24, 18],
    "seed_lesson_4_4.ts": ["lesson44Example", 27, 21],
    "seed_lesson_4_5.ts": ["lesson45Example", 28, 21],
    "seed_lesson_4_6.ts": ["lesson46Example", 27, 21],
    "seed_lesson_5_1.ts": ["lesson51Example", 30, 24],
    "seed_lesson_5_2.ts": ["lesson52Example", 18, 12],
    "seed_lesson_5_3.ts": ["lesson53Example", 17, 12],
    "seed_lesson_5_4.ts": ["lesson54Example", 33, 27],
    "seed_lesson_5_5.ts": ["lesson55Example", 11, 6],
    "seed_lesson_6_1.ts": ["lesson61Example", 30, 24],
    "seed_lesson_6_2.ts": ["lesson62Example", 24, 18],
    "seed_lesson_6_3.ts": ["lesson63Example", 24, 18],
    "seed_lesson_6_4.ts": ["lesson64Example", 27, 21],
    "seed_lesson_6_5.ts": ["lesson65Example", 14, 9],
    "seed_lesson_7_1.ts": ["lesson71Example", 21, 15],
    "seed_lesson_7_2.ts": ["lesson72Example", 21, 15],
    "seed_lesson_7_3.ts": ["lesson73Example", 21, 15],
    "seed_lesson_7_4.ts": ["lesson74Example", 21, 15],
    "seed_lesson_7_5.ts": ["lesson75Example", 21, 15],
    "seed_lesson_7_6.ts": ["lesson76Example", 27, 21],
    "seed_lesson_8_1.ts": ["lesson81Example", 27, 21],
    "seed_lesson_8_2.ts": ["lesson82Example", 15, 9],
    "seed_lesson_8_3.ts": ["lesson83Example", 14, 9],
    "seed_lesson_8_4.ts": ["lesson84Example", 31, 24],
    "seed_lesson_8_5.ts": ["lesson85Example", 18, 12],
    "seed_lesson_9_1.ts": ["lesson91Example", 24, 18],
    "seed_lesson_9_2.ts": ["lesson92Example", 28, 21],
    "seed_lesson_9_3.ts": ["lesson93Example", 21, 15],
    "seed_lesson_9_4.ts": ["lesson94Example", 24, 18],
    "seed_lesson_9_5.ts": ["lesson95Example", 21, 15],
    "seed_lesson_9_6.ts": ["lesson96Example", 21, 15],
    "seed_lesson_9_7.ts": ["lesson97Example", 17, 12],
  } as const;
  const revision = lessonRevisions[file as keyof typeof lessonRevisions];
  if (revision) {
    const [exampleKey, totalPhases, examplePhases] = revision;
    const version = rows.find((row) => row.table === "lesson_versions" && row.data.version === 2);
    expect(version?.data.status).toBe("published");
    const revised = phases.filter((phase) => phase.data.lessonVersionId === version?.id);
    expect(revised).toHaveLength(totalPhases);
    expect(revised.filter((phase) => phase.data.metadata?.[exampleKey])).toHaveLength(
      examplePhases,
    );
    if (file === "seed_lesson_3_2.ts") {
      const learn = revised.find(
        (phase) => phase.data.title === "Learn: Solving Polynomial Equations in Quadratic Form",
      );
      const text = rows.find(
        (row) => row.table === "phase_sections" && row.data.phaseVersionId === learn?.id,
      )?.data.content?.markdown;
      expect(text).toContain("$2u^2+u+9$");
      expect(text).toContain("$12u^2-20u+6$");
    }
    const firstWrite = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(firstWrite);
  }
  if (file === "seed_lesson_8_2.ts" || file === "seed_lesson_9_6.ts") {
    const worked = phases.find((phase) => phase.data.title === "Worked Example 3");
    const text = rows.find(
      (row) =>
        row.table === "phase_sections" &&
        row.data.phaseVersionId === worked?.id &&
        row.data.sectionType === "text",
    )?.data.content.markdown;
    if (file === "seed_lesson_8_2.ts") {
      expect(text).toContain("20 spins per run");
      expect(text).toContain("0.9^20 ≈ 0.1216");
    } else {
      expect(text).toContain("180° + 360°n");
      expect(text).toContain("(0°, -1)");
    }
  }
  if (file === "seed_lesson_9_7.ts") {
    const learn = phases.find((phase) => phase.data.phaseNumber === 3);
    const lessonSection = rows.find(
      (row) => row.table === "phase_sections" && row.data.phaseVersionId === learn?.id,
    );
    expect(lessonSection?.data.content.markdown).toContain(
      "`Arctan x` or `Tan^-1 x`\n  - domain: all real numbers\n  - range: `-pi/2 < y < pi/2`",
    );
    const workedQuiz = activities.find(
      (activity) => activity.data.displayName === "Worked Example 1 - comprehension-quiz",
    );
    const rangeQuestion = workedQuiz?.data.props.questions.find((question: { prompt: string }) =>
      question.prompt.includes("principal range"),
    );
    expect(rangeQuestion?.correctAnswer).toBe("-90° < y < 90°");
  }
  for (const section of rows.filter((row) => row.table === "phase_sections")) {
    expect(phases.some((phase) => phase.id === section.data.phaseVersionId)).toBe(true);
    if (section.data.sectionType === "activity") {
      expect(Object.keys(section.data.content).sort()).toEqual(["activityId", "componentKey"]);
      expect(activities.some((activity) => activity.id === section.data.content.activityId)).toBe(
        true,
      );
    }
  }
  const [, module, lesson] = file.match(/^seed_lesson_(\d+)_(\d+)\.ts$/)!;
  const heading = readFileSync(
    resolve(import.meta.dirname, `../../../curriculum/modules/module-${module}-lesson-${lesson}`),
    "utf8",
  )
    .split("\n")[0]
    .replace(/^# Lesson \d+-\d+ [—-] /, "");
  for (const row of rows.filter(
    (row) => row.table === "lessons" || row.table === "lesson_versions",
  ))
    expect(row.data.title).toBe(heading);
});
