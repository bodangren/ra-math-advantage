import {
  discussion95,
  priorDiscussion95,
  reciprocals95,
  priorReciprocals95,
} from "@/curriculum/im3/lesson-9-5-revised";
import previousPracticeText from "@/convex/seed/previous-practice-text.json";
import { currentLessonPractice } from "@/convex/lib/lesson_review";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { getLessonProgress } from "@/convex/student";
import { getCurriculum, getCurriculumStats } from "@/convex/public";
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
    normalizeId: (table: string, id: string) =>
      rows.some((r) => r.id === id && r.table === table) ? id : null,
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
          let lowerBound: [string, number] | undefined;
          const query = {
            gte(field: string, value: number) {
              lowerBound = [field, value];
              return query;
            },
            eq(field: string, value: unknown) {
              filters.push([field, value]);
              return query;
            },
          };
          build?.(query);
          read = () =>
            source().filter(
              (row) =>
                (!lowerBound ||
                  Number((row as Record<string, unknown>)[lowerBound[0]]) >= lowerBound[1]) &&
                filters.every(
                  ([field, value]) => (row as Record<string, unknown>)[field] === value,
                ),
            );
          return chain;
        },
        filter() {
          return chain;
        },
        order(direction: string) {
          if (table === "lesson_versions" && direction === "desc") {
            const source = read;
            read = () =>
              source().sort(
                (a, b) => Number(Reflect.get(b, "version")) - Number(Reflect.get(a, "version")),
              );
          }
          return chain;
        },
        async *[Symbol.asyncIterator]() {
          yield* read();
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
    const { stableActivityId, props } = activity.data;
    if (/^math\.im3\.lesson\..*\.(guided|independent)$/.test(stableActivityId)) {
      expect(currentLessonPractice({ stableActivityId, props }), stableActivityId).toBeDefined();
      expect(
        currentLessonPractice({
          stableActivityId,
          props: { ...props, prompt: "Earlier exercise" },
        }),
      ).toBeUndefined();
    }
    const schema = getPropsSchema(activity.data.componentKey);
    expect(schema, activity.data.componentKey).toBeDefined();
    expect(schema!.safeParse(activity.data.props), `${file}: ${activity.id}`).toMatchObject({
      success: true,
    });
  }
  const phases = rows.filter((row) => row.table === "phase_versions");
  expect(hasUniquePhaseNumbersByLessonVersion(phases), file).toBe(true);
  const lessonRow = rows.find((r) => r.table === "lessons")!;
  const latest = rows
    .filter((r) => r.table === "lesson_versions" && r.data.status === "published")
    .sort((a, b) => b.data.version - a.data.version)[0];
  const outline = phases
    .filter((phase) => phase.data.lessonVersionId === latest.id)
    .sort((a, b) => a.data.phaseNumber - b.data.phaseNumber);
  // Check the actual published edition, including lessons with activities from earlier editions.
  const publicRows = () => Reflect.get(getCurriculum, "_handler")({ db }, {});
  const counts = () => Reflect.get(getCurriculumStats, "_handler")({ db }, {});
  const phaseIds = new Set(outline.map((p) => p.id));
  const linked = new Set(
    rows
      .filter(
        (r) =>
          r.table === "phase_sections" &&
          phaseIds.has(r.data.phaseVersionId) &&
          r.data.sectionType === "activity",
      )
      .map((r) => r.data.content.activityId),
  );
  const expected = { unitCount: 1, lessonCount: 1, activityCount: linked.size };
  expect(await counts(), file).toEqual(expected);
  const published = await publicRows();
  expect(await Reflect.get(getCurriculum, "_handler")({ db }, { courseKey: "im2" })).toEqual([]);
  expect(await Reflect.get(getCurriculumStats, "_handler")({ db }, { courseKey: "im2" })).toEqual({
    unitCount: 0,
    lessonCount: 0,
    activityCount: 0,
  });
  expect(published).toMatchObject([
    {
      unitNumber: lessonRow.data.unitNumber,
      lessons: [{ id: lessonRow.id, title: latest.data.title ?? lessonRow.data.title }],
    },
  ]);
  if (file === "seed_lesson_1_1.ts") {
    const original = lessonRow.data.metadata;
    lessonRow.data.metadata = {
      unitContent: {
        introduction: { unitTitle: 1, projectOverview: { scenario: { text: "old" } } },
        objectives: { content: [{ text: "old" }] },
      },
    };
    expect(await publicRows()).toEqual(published);
    lessonRow.data.metadata = original;
    const start = rows.length;
    for (const [id, unitNumber, status, author] of [
      ["custom", 0, "published", false],
      ["draft", 2, "draft", false],
      ["empty", 3, "published", false],
      ["owned", 4, "published", true],
      ["teacherEdition", 5, "published", false],
    ] as const) {
      rows.push({
        table: "lessons",
        id,
        data: {
          unitNumber,
          title: id,
          orderIndex: 1,
          slug: id,
          metadata: author ? { authoringTeacherId: "teacher" } : {},
        },
      });
      rows.push({
        table: "lesson_versions",
        id: id + "v",
        data: {
          lessonId: id,
          version: 1,
          status,
          ...(id === "teacherEdition" ? { teacherId: "teacher" } : {}),
        },
      });
      if (id !== "empty")
        rows.push({
          table: "phase_versions",
          id: id + "phase",
          data: { lessonVersionId: id + "v" },
        });
    }
    rows.push({
      table: "lesson_versions",
      id: "revision",
      data: {
        lessonId: lessonRow.id,
        version: latest.data.version + 1,
        status: "draft",
        title: "Pending",
      },
    });
    rows.push({ table: "activities", id: "unused", data: {} });
    for (const activityId of [[...linked][0], "missing"]) {
      rows.push({
        table: "phase_sections",
        id: "extra" + activityId,
        data: { phaseVersionId: outline[0].id, sectionType: "activity", content: { activityId } },
      });
    }
    expect(await publicRows()).toEqual(published);
    expect(await counts()).toEqual(expected);
    // An empty new publication cannot restore links to an obsolete edition.
    rows.push({
      table: "lesson_versions",
      id: "emptyNew",
      data: { lessonId: lessonRow.id, version: latest.data.version + 2, status: "published" },
    });
    expect(await publicRows()).toEqual([]);
    expect(await counts()).toEqual({ unitCount: 0, lessonCount: 0, activityCount: 0 });
    rows.splice(start);
  }
  const readLesson = () =>
    (
      getLessonProgress as unknown as {
        _handler: (
          ctx: unknown,
          args: object,
        ) => Promise<{
          phases: {
            phaseId: string;
            title?: string;
            exampleNumber?: number;
            sections: Array<{
              content: {
                markdown?: string;
                componentKey?: string;
                activityProps?: {
                  equation?: string;
                  questions?: Array<{
                    prompt: string;
                    correctAnswer?: string;
                    options?: string[];
                    explanation?: string;
                  }>;
                };
              };
            }>;
          }[];
        }>;
      }
    )._handler({ db }, { userId: "student", lessonIdentifier: lessonRow.id });
  const result = await readLesson();
  const text = result.phases
    .flatMap((p) => p.sections.map((s) => s.content.markdown ?? ""))
    .join("\n");
  expect(text).not.toMatch(
    /to complete the explore|unavailable online|is unavailable|worksheet analog/i,
  );
  const first = result.phases[0].sections;
  if (file === "seed_lesson_3_1.ts") {
    const original = rows.find(
      (r) =>
        r.table === "phase_sections" &&
        r.data.phaseVersionId === outline[0].id &&
        r.data.sequenceOrder === 1,
    )!;
    const saved = original.data.content;
    expect(first[0].content.markdown).toContain("Find where the graph crosses the x-axis.");
    expect(first[0].content.markdown).toContain(saved.markdown.split("**Inquiry Question:**")[1]);
    const custom = { markdown: saved.markdown.replace("graphing technology", "your class notes") };
    original.data.content = custom;
    expect((await readLesson()).phases[0].sections[0].content).toEqual(custom);
    original.data.content = saved;
  }
  if (file === "seed_lesson_6_4.ts") {
    expect(first[1].content.activityProps?.equation).toBe("y = ln(x)");
    expect(first[0].content.markdown).toContain("1, 2, and 4");
    expect(first[0].content.markdown).toContain("Round each change to the nearest thousandth.");
    expect(first[0].content.markdown).not.toMatch(/scatter plot|video/i);
    expect(
      result.phases.find((p) => p.title === "Worked Example 7")?.sections[0].content.markdown,
    ).toContain(
      "How can you use a scatter plot to determine the type of function that best models a set of data?",
    );
  }
  if (file === "seed_lesson_8_1.ts") {
    expect(text).toContain("Students with strong opinions");
    expect(first[0].content.markdown).toContain("choose a sample");
  }
  expect(latest.data.description).toBeTruthy();
  expect(latest.data.description).not.toMatch(/^Students /);
  if (file === "seed_lesson_2_1.ts") {
    const summary = latest.data.description;
    latest.data.description =
      "Students graph and analyze power functions and polynomial functions.";
    expect((await publicRows())[0].description).toBe(
      "Graph and analyze power functions and polynomial functions.",
    );
    latest.data.description = "Students graph and analyze custom survey data.";
    expect((await publicRows())[0].description).toBe(latest.data.description);
    latest.data.description = summary;
  }
  expect(outline.length).toBeGreaterThan(0);
  expect(
    result.phases.map(({ phaseId, title, exampleNumber }) => [phaseId, title, exampleNumber]),
  ).toEqual(
    outline.map(({ id, data }) => {
      const match = /^(?:Worked|Guided|Independent) Example (\d+)$/.exec(data.title);
      return [id, data.title, match ? Number(match[1]) : undefined];
    }),
  );
  const quizzes = result.phases
    .flatMap((phase) => phase.sections)
    .filter(({ content }) => content.componentKey === "comprehension-quiz")
    .flatMap(({ content }) => content.activityProps?.questions ?? []);
  for (const question of quizzes) {
    if (question.correctAnswer === undefined) {
      expect(file).toBe("seed_lesson_1_6.ts");
      expect(question.explanation).toBeUndefined();
      continue;
    }
    expect(question.options).toContain(question.correctAnswer);
    expect(question.explanation?.trim(), question.prompt).toBeTruthy();
    if (question.correctAnswer === "cuberoot(x^2)") {
      expect(question.prompt).toContain("square inside");
    }
    if (question.options?.includes("x = -2 and x = 3")) {
      expect(question.prompt).toContain("only the positive");
    }
  }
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
    const registered = activities.map(({ data }) => data.stableActivityId).filter(Boolean);
    expect(registered).toHaveLength(17);
    for (const [number, parent] of [
      [6, 1],
      [7, 3],
    ]) {
      const stable = "math.im3.lesson.1.7.example-" + number + ".independent";
      expect(registered).toContain(stable);
      const question = activities.find(({ data }) => data.stableActivityId === stable)!;
      const phase = revised.find(({ data }) => data.title === "Independent Example " + parent)!;
      const links = rows.filter(
        (row) => row.table === "phase_sections" && row.data.content.activityId === question.id,
      );
      expect(links).toHaveLength(1);
      expect(links[0].data.phaseVersionId).toBe(phase.id);
      expect(links[0].data.sequenceOrder).toBeGreaterThan(1);
    }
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
  const lessonRevisions = {
    "seed_lesson_2_1.ts": ["lesson21Example", 24, 18],
    "seed_lesson_2_2.ts": ["lesson22Example", 21, 15],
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
    // Each additional question keeps the same phase as its original question.
    const originalExamples: Record<string, number[]> = {
      "seed_lesson_2_1.ts": [1, 1, 2, 2, 3, 3],
      "seed_lesson_2_2.ts": [1, 1, 2, 2, 5, 5],
      "seed_lesson_2_3.ts": [1, 1, 6, 6],
      "seed_lesson_2_4.ts": [3, 4],
      "seed_lesson_2_5.ts": [1],
      "seed_lesson_3_1.ts": [2],
      "seed_lesson_3_2.ts": [4, 7, 7],
      "seed_lesson_3_3.ts": [2, 2],
      "seed_lesson_3_4.ts": [1, 3, 3],
      "seed_lesson_3_5.ts": [1, 1, 3, 3, 4],
      "seed_lesson_4_1.ts": [1, 1],
      "seed_lesson_4_2.ts": [1, 1, 2, 2, 3, 3, 4, 4, 5],
      "seed_lesson_4_3.ts": [3, 3, 5],
      "seed_lesson_4_4.ts": [5, 5],
      "seed_lesson_4_5.ts": [7],
      "seed_lesson_4_6.ts": [1, 1, 3, 6, 6, 7, 7],
      "seed_lesson_5_1.ts": [1, 1, 3, 3, 4, 5, 5, 6, 6, 8, 8],
      "seed_lesson_5_2.ts": [2, 2, 3, 3, 4],
      "seed_lesson_5_3.ts": [1, 1],
      "seed_lesson_5_4.ts": [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6],
      "seed_lesson_5_5.ts": [1],
      "seed_lesson_6_1.ts": [4, 4, 5],
      "seed_lesson_6_3.ts": [3, 3, 5],
      "seed_lesson_6_4.ts": [3, 3, 4],
      "seed_lesson_6_5.ts": [1, 1, 3],
      "seed_lesson_7_1.ts": [3, 3],
      "seed_lesson_7_2.ts": [1, 1],
      "seed_lesson_7_3.ts": [5, 5],
      "seed_lesson_7_4.ts": [1, 2, 2, 4, 4, 4],
      "seed_lesson_7_6.ts": [6],
      "seed_lesson_8_1.ts": [2, 2, 3, 3, 4, 4, 6],
      "seed_lesson_8_2.ts": [2],
      "seed_lesson_8_4.ts": [2, 2, 3, 3, 4, 4, 5, 5, 8, 8],
      "seed_lesson_8_5.ts": [2, 2, 3, 3],
      "seed_lesson_9_2.ts": [1, 3, 6, 6],
      "seed_lesson_9_3.ts": [1],
      "seed_lesson_9_4.ts": [4, 6, 6, 3, 3],
      "seed_lesson_9_5.ts": [2, 4],
      "seed_lesson_9_6.ts": [1, 3, 3, 5, 5],
      "seed_lesson_9_7.ts": [2, 2],
    };
    for (const [index, original] of (originalExamples[file] ?? []).entries()) {
      const lesson = file.slice("seed_lesson_".length, -3).replace("_", ".");
      const stable = (n: number) => "math.im3.lesson." + lesson + ".example-" + n + ".independent";
      const phaseLinks = (n: number) => {
        const exercise = activities.filter((a) => a.data.stableActivityId === stable(n));
        expect(exercise, stable(n)).toHaveLength(1);
        const links = rows.filter(
          (row) => row.table === "phase_sections" && row.data.content.activityId === exercise[0].id,
        );
        expect(links).toHaveLength(1);
        return links[0].data;
      };
      const base = phaseLinks(original);
      const extra = phaseLinks(examplePhases / 3 + index + 1);
      expect(base.sequenceOrder).toBe(1);
      expect(extra.phaseVersionId).toBe(base.phaseVersionId);
      expect(extra.sequenceOrder).toBeGreaterThan(1);
    }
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
  for (const [source, stableId, previous] of [
    [
      "seed_lesson_4_5.ts",
      "math.im3.lesson.4.5.example-5.independent",
      String.raw`A triangle has a base of $6\sqrt3+5\sqrt2$ centimeters and a perpendicular height of $2\sqrt6+3\sqrt8$ centimeters. Find its exact area. Enter the area setup, expand the product, and simplify. Enter the four product terms in order. Type square roots with sqrt(...).`,
    ],
    [
      "seed_lesson_4_5.ts",
      "math.im3.lesson.4.5.example-6.independent",
      String.raw`Simplify $\frac{\sqrt{7x}}{\sqrt{10x^3}}$. Rationalize the denominator. Show the radical multiplier, product, denominator, cancellation, exact final form, and the real domain. Type square roots with sqrt(...).`,
    ],
    [
      "seed_lesson_9_2.ts",
      "math.im3.lesson.9.2.example-7.independent",
      String.raw`Use Worksheet #68. A tree is $15\frac{1}{3}$ feet tall. In part (a), find the distance from the top of the tree to the end of its shadow. The 13-degree angle is at the top of the tree between the vertical trunk and the line to the end of the shadow. In part (b), the 58-degree angle is above the ground at the end of the shadow. Find the shadow length. Round each answer to the nearest tenth of a foot.`,
    ],
    [
      "seed_lesson_9_1.ts",
      "math.im3.lesson.9.1.example-2.guided",
      String.raw`Use Worksheet #7. Draw an angle of $495^\circ$ in standard position. Show each full rotation and the remaining rotation. Mark the terminal side. Enter the signed terminal-side angle within one turn and the signed number of whole revolutions.`,
    ],
    [
      "seed_lesson_9_2.ts",
      "math.im3.lesson.9.2.example-7.independent",
      String.raw`Use Worksheet #68. A tree is $15\frac{1}{3}$ feet tall. The tree stands upright on level ground. Parts (a) and (b) show the shadow at two different times. In part (a), find the distance from the top of the tree to the end of its shadow. The 13-degree angle is at the top of the tree between the vertical trunk and the line to the end of the shadow. In part (b), the 58-degree angle is above the ground at the end of the shadow. Find the shadow length. Round each answer to the nearest tenth of a foot.`,
    ],
    [
      "seed_lesson_9_3.ts",
      "math.im3.lesson.9.3.example-4.independent",
      String.raw`Use Worksheet #19. A gear has a diameter of $24$ inches and makes $15$ rotations per minute. At time $t=0$, a point on the rim is closest to the machine edge. Its distance from the edge is $10$ inches. Find the period, minimum, maximum, and midline of the point's distance from the edge. Give a sinusoidal model. Graph one complete cycle with the five quarter-cycle landmarks.`,
    ],
    [
      "seed_lesson_9_4.ts",
      "math.im3.lesson.9.4.example-3.independent",
      String.raw`Use Worksheet #14. Find the amplitude and period of $y=\frac32\sin θ$. Then graph one cycle. Plot the five quarter-cycle landmarks from $0^\circ$ through $360^\circ$ in order.`,
    ],
    [
      "seed_lesson_9_5.ts",
      "math.im3.lesson.9.5.example-4.guided",
      String.raw`Use Worksheet Example 4, problem 10. For $y=\cot 2x$, find the period, midline, asymptotes, and x-intercept over one period. State all five key x-positions and graph one complete period. Use degrees.`,
    ],
    [
      "seed_lesson_9_6.ts",
      "math.im3.lesson.9.6.example-2.independent",
      String.raw`Worksheet Example 2, #8: $y=2\sin(\theta+60^\circ)$. Find amplitude, period, phase shift, midline, domain, and range. Then graph one cycle in degrees. Mark five key points.`,
    ],
    [
      "seed_lesson_9_7.ts",
      "math.im3.lesson.9.7.example-4.independent",
      String.raw`Use Worksheet Example 4, problem 32. Bong-Cha rides 2 miles east and 4 miles south. Find the direction of the direct route from her home to Marco's house. Round the angle to the nearest tenth of a degree.`,
    ],
  ] as const) {
    if (file !== source) continue;
    const activity = activities.find((row) => row.data.stableActivityId === stableId)!;
    const current = structuredClone(activity.data.props);
    expect(current.prompt).not.toEqual(previous);
    const grade = {
      activityId: activity.id,
      score: 2,
      maxScore: current.fields.length + Number(Boolean(current.plot)),
      attemptOrdinal: 1,
    };
    const saved = { table: "activity_submissions", id: "saved-" + stableId, data: { ...grade } };
    rows.push(saved);
    activity.data.props.prompt = previous;
    if (source === "seed_lesson_9_5.ts") activity.data.props.graph.axisLabels = ["x", "y"];
    await seed._handler({ db }, {});
    expect(activity.data.props).toEqual(current);
    expect(rows).toContainEqual({ ...saved, data: grade });
    const before = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(before);
    if (source === "seed_lesson_9_5.ts") activity.data.props.graph.axisLabels = ["x", "y"];
    activity.data.props.prompt = previous + " Local edit.";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    activity.data.props.prompt = previous;
    activity.data.props.fields[0].label = "Local field";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    activity.data.props = current;
    rows.splice(rows.indexOf(saved), 1);
  }
  const revisedVersion = rows.find(
    (row) => row.table === "lesson_versions" && row.data.version === 2,
  );
  const revisedIds = new Set(
    phases.filter((row) => row.data.lessonVersionId === revisedVersion?.id).map((row) => row.id),
  );
  // Published copies of earlier wording. IDs and answers must stay the same.
  for (const [source, current, previous] of [
    [
      "seed_lesson_1_2.ts",
      "How does the number of x-intercepts show the number of real roots?",
      "How does the discriminant (from the quadratic formula) relate to the number of x-intercepts?",
    ],
    [
      "seed_lesson_1_8.ts",
      "Start with two different equations of the form $y = ax^2 + bx + c$. Set the two expressions equal to each other. Move all terms to one side. Then solve the new equation.\n\nThe solutions are the points where the parabolas intersect. These two parabolas can meet at two points, one point, or no points.\n\nOther systems of two quadratic equations can have up to four real solutions. A circle and a parabola are one example. Solve one equation for a variable or for its square. Then substitute into the other equation.",
      "A quadratic-quadratic system contains two quadratic equations. To solve algebraically, set the two expressions equal to each other, move all terms to one side, and solve the resulting quadratic equation.\n\nThe solutions are the points where the parabolas intersect. A system may have two, one, or no real solutions.",
    ],
    [
      "seed_lesson_2_5.ts",
      "Substitute $1$ for each variable in the original power. The result must equal the sum of the coefficients in your expansion.",
      "You can check your work by substituting simple values like $x = 1, y = 1$ to verify the sum of coefficients equals $2^n$.",
    ],
    [
      "seed_lesson_4_2.ts",
      "positive-radical inverse reflect across $y=x$.",
      "positive-radical inverse reflect across $y=x.",
    ],
    ["seed_lesson_5_1.ts", "invests 50 million dollars at 5%", "invests $50 million at 5%"],
    [
      "seed_lesson_5_1.ts",
      "In $y = b^x$, let $b$ be positive and not equal to $1$. Why is the range all positive real numbers?",
      "Why is the range of an exponential function always positive real numbers?",
    ],
    [
      "seed_lesson_5_2.ts",
      "Why must you compare the base with $1$ when you solve an exponential inequality?",
      "Why is it important to check the sign of the base when solving exponential inequalities?",
    ],
    ["seed_lesson_7_6.ts", "Jamila spends $378$ dollars on", "Jamila spends $378$ on"],
    [
      "seed_lesson_1_5.ts",
      " Find the original side length.",
      " Find the original side length. This uses checked-in worksheet exercise 31.",
    ],
    ["seed_lesson_5_4.ts", "Javier eats half", "CHOCOLATE Javier eats half"],
    ["seed_lesson_6_5.ts", "The rounded model gives", "The rounded printed model gives"],
    ["seed_lesson_7_6.ts", "covers the exercise above only", "covers Worksheet #24 only"],
    ["seed_lesson_8_4.ts", "earn at least 40,000 dollars each", "earn at least $40,000 each"],
    [
      "seed_lesson_9_7.ts",
      "covers the principal angle only.",
      "covers the principal angle in Worksheet #22 only.",
    ],
  ] as const) {
    if (file !== source) continue;
    // Version 1 keeps its text. Version 2 is the published copy.
    const copies = rows.filter(
      (row) => row.table === "phase_sections" && row.data.content.markdown?.includes(current),
    );
    const corrected = copies.map((copy) => copy.data.content.markdown);
    const earlier = corrected.map((markdown) => markdown.replace(current, () => previous));
    const store = (texts: string[]) =>
      copies.forEach((copy, index) => (copy.data.content = { markdown: texts[index] }));
    const stored = () => copies.map((copy) => copy.data.content.markdown);
    store(earlier);
    for (let run = 0; run < 2; run += 1) {
      await seed._handler({ db }, {});
      expect(stored()).toEqual(
        copies.map((copy, index) =>
          revisedIds.has(copy.data.phaseVersionId) ? corrected[index] : earlier[index],
        ),
      );
    }
    copies.at(-1)!.data.content = { markdown: earlier.at(-1) + " Local edit." };
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    store(corrected);
  }
  if (file === "seed_lesson_7_1.ts") {
    const activity = activities.find(
      (row) => row.data.stableActivityId === "math.im3.lesson.7.1.example-1.guided",
    )!;
    const current = structuredClone(activity.data.props);
    const previous = structuredClone(current);
    previous.prompt = "Use Worksheet #4. " + current.prompt;
    for (const field of previous.fields)
      field.label = "#4 " + field.label[0].toLowerCase() + field.label.slice(1);
    activity.data.props = structuredClone(previous);
    await seed._handler({ db }, {});
    expect(activity.data.props).toEqual(current);
    const snapshot = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(snapshot);
    activity.data.props = structuredClone(previous);
    activity.data.props.fields[0].id = "local-field";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    activity.data.props = current;
  }
  if (file === "seed_lesson_1_5.ts") {
    const solver = activities.find((row) => row.data.props.equation === "x^2 - 4x - 5 = 0")!;
    const current = structuredClone(solver.data.props);
    const step = solver.data.props.steps[0];
    expect(step.explanation).toMatch(/^Add 5 to both sides/);
    step.explanation = step.description = "Add 9 after completing the square.";
    await seed._handler({ db }, {});
    expect(solver.data.props).toEqual(current);
    solver.data.props.steps[0].explanation = "Local text";
    await seed._handler({ db }, {});
    expect(solver.data.props.steps[0].explanation).toBe("Local text");
    solver.data.props = current;
  }
  if (file === "seed_lesson_4_3.ts") {
    const learn = outline.find((phase) => phase.data.title === "Learn: Rational Exponents")!;
    expect(latest.data.version).toBe(2);
    expect(learn.data.phaseNumber).toBe(10);
    const section = rows.find(
      (row) =>
        row.table === "phase_sections" &&
        row.data.phaseVersionId === learn.id &&
        row.data.sequenceOrder === 1,
    )!;
    const current = section.data.content.markdown;
    expect(current).toContain("$b > 0$");
    expect(current).toContain("$49^{3/2} = (\\sqrt{49})^3 = 7^3 = 343$");
    expect(current).not.toMatch(/For nonzero|\(-49\)|-343i/);
    const [legacy, published] = rows.filter(
      (row) => row.table === "phase_sections" && row.data.content.markdown === current,
    );
    expect(published.id).toBe(section.id);
    const previous = current
      .replace("For $b > 0$ and integers", "For nonzero $b$ and integers")
      .replace(
        "$49^{3/2} = (\\sqrt{49})^3 = 7^3 = 343$",
        "$(-49)^{3/2} = (\\sqrt{-49})^3 = (7i)^3 = -343i$",
      );
    legacy.data.content = { markdown: previous };
    published.data.content = { markdown: previous };
    await seed._handler({ db }, {});
    expect(legacy.data.content.markdown).toBe(previous);
    expect(published.data.content.markdown).toBe(current);
    const corrected = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(corrected);
    published.data.content.markdown = previous + " Local edit.";
    await expect(seed._handler({ db }, {})).rejects.toThrow(
      /conflicts with legacy section content/,
    );
    expect(published.data.content.markdown).toBe(previous + " Local edit.");
    published.data.content.markdown = current;
  }
  if (file === "seed_lesson_9_5.ts") {
    for (const [current, previous] of [
      [discussion95, priorDiscussion95],
      [reciprocals95, priorReciprocals95],
    ]) {
      const copies = rows.filter(
        (row) => row.table === "phase_sections" && row.data.content.markdown === current,
      );
      expect(copies).toHaveLength(2);
      const [legacy, published] = copies;
      legacy.data.content = { markdown: previous };
      published.data.content = { markdown: previous };
      await seed._handler({ db }, {});
      expect(legacy.data.content.markdown).toBe(previous);
      expect(published.data.content.markdown).toBe(current);
      published.data.content.markdown = previous + " Local edit.";
      await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
      published.data.content.markdown = current;
    }
  }
  if (file === "seed_lesson_9_2.ts") {
    const phase = phases.find(
      (row) => row.data.metadata?.lesson92Example === 4 && row.data.phaseType === "worked_example",
    )!;
    const text = rows.find(
      (row) =>
        row.table === "phase_sections" &&
        row.data.phaseVersionId === phase.id &&
        row.data.sequenceOrder === 1,
    )!;
    const current = text.data.content.markdown;
    const previous = current.replace(
      String.raw`-axis. The angle is coterminal with $180^\circ$.`,
      String.raw`-axis, so $\theta=180^\circ$.`,
    );
    expect(current).not.toEqual(previous);
    text.data.content.markdown = previous;
    await seed._handler({ db }, {});
    expect(text.data.content.markdown).toBe(current);
    text.data.content.markdown = previous + " Local edit.";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    text.data.content.markdown = current;
  }
  if (file === "seed_lesson_6_1.ts" || file === "seed_lesson_6_5.ts") {
    const inverse = file === "seed_lesson_6_1.ts";
    const key = inverse ? "6.1.example-4" : "6.5.example-3";
    const old = inverse
      ? {
          guided: String.raw`In Worksheet #23, the guitar value is $y=400(1.0065)^x$. Here $x$ is years, and $400$ dollars is the initial cost. Solve for $x$ when $y$ is known. Enter the equation after division and the inverse equation.`,
          independent: String.raw`In mixed exercise #44, Maria invests $1000 in a savings account that pays 4% interest compounded annually. The account value after $x$ years is $A=1000(1.04^x)$. Solve for $x$ when the account value $A$ is known. Enter the equation after division and the inverse equation.`,
        }
      : {
          guided: String.raw`Use Worksheet #4a and #4b. Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. For #4a, a fossil has lost 95% of its Carbon-14. For #4b, an animal skeleton has 95% remaining. Set the initial amount to 1. For each part, solve for $t$ and give the half-life interval in years. Round the age to the nearest year. Substitute that rounded age to verify the percent remaining, to the nearest tenth of a percent.`,
          independent: String.raw`Use Worksheet #5. An ancient wooden tool has 22% of its original Carbon-14. Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. Set the initial amount to 1. Solve for the age to the nearest year. Give the lower and upper half-life bounds in years. Substitute the rounded age and give the percent remaining to the nearest tenth of a percent.`,
        };
    for (const [mode, prompt] of Object.entries(old)) {
      const activity = activities.find(
        (r) => r.data.stableActivityId === "math.im3.lesson." + key + "." + mode,
      )!;
      const current = structuredClone(activity.data.props);
      expect(current.prompt).not.toBe(prompt);
      activity.data.props.prompt = prompt;
      await seed._handler({ db }, {});
      expect(activity.data.props).toEqual(current);
      activity.data.props.prompt = prompt + " Local edit.";
      await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
      activity.data.props = current;
    }
    if (!inverse) {
      const phase = phases.find(
        (r) => r.data.metadata?.lesson65Example === 3 && r.data.phaseType === "worked_example",
      )!;
      const text = rows.find(
        (r) =>
          r.table === "phase_sections" &&
          r.data.phaseVersionId === phase.id &&
          r.data.sequenceOrder === 1,
      )!;
      const current = text.data.content.markdown;
      const previous = current.replace(
        String.raw`A charcoal sample contains 18.6% of its original Carbon-14. Estimate its age. Use two separately rounded values. Use a half-life of 5,730 years to find the lower and upper bounds. Use $k=0.00012$ per year to calculate the age.`,
        String.raw`Carbon-14 has decay constant $k=0.00012$ per year and a half-life of about 5730 years. A charcoal sample contains 18.6% of its original Carbon-14. Estimate its age.`,
      );
      expect(previous).not.toBe(current);
      text.data.content.markdown = previous;
      await seed._handler({ db }, {});
      expect(text.data.content.markdown).toBe(current);
      text.data.content.markdown = previous + " Local edit.";
      await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
      text.data.content.markdown = current;
    }
    const snapshot = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(snapshot);
  }
  if (file === "seed_lesson_9_3.ts") {
    const activity = activities.find(
      (row) => row.data.stableActivityId === "math.im3.lesson.9.3.example-4.independent",
    )!;
    const current = structuredClone(activity.data.props);
    const condition =
      "At time $t=0$, a point on the rim is closest to the machine edge. Its distance from the edge is $10$ inches.";
    expect(current.prompt).toContain(condition);
    const previous = current.prompt
      .replace(" Measure $t$ in seconds.", "")
      .replace(condition, "A marked point starts $10$ inches from the machine edge.");
    const grade = { activityId: activity.id, score: 5, maxScore: 6, attemptOrdinal: 1 };
    rows.push({ table: "activity_submissions", id: "activity_submissions:1", data: { ...grade } });
    activity.data.props.prompt = previous;
    await seed._handler({ db }, {});
    expect(activity.data.props).toEqual(current);
    expect(rows.filter((r) => r.table === "activity_submissions").map((r) => r.data)).toEqual([
      grade,
    ]);
    const snapshot = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(snapshot);
    activity.data.props.prompt = previous.replace("$24$", "$26$");
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    activity.data.props = current;
  }
  // Update each published exercise that has a corrected prompt, label or list of choices.
  for (const activity of activities) {
    const [, lesson, example, mode] =
      /^math\.im3\.lesson\.(.+)\.example-(\d+)\.(\w+)$/.exec(
        String(activity.data.stableActivityId),
      ) ?? [];
    const earlier = (previousPracticeText as Record<string, object>)[
      `${lesson}-${example} ${mode}`
    ];
    if (!earlier) continue;
    const saved = structuredClone(activity.data.props);
    activity.data.props = { ...structuredClone(saved), ...structuredClone(earlier) };
    await seed._handler({ db }, {});
    expect(activity.data.props).toEqual(saved);
    activity.data.props = { ...structuredClone(saved), prompt: "A different exercise" };
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    activity.data.props = saved;
  }
  for (const [lesson, task, id, current, previous] of [
    [
      "6.2",
      "2.guided",
      "guided-7-quadratic",
      "Quadratic equation with zero on one side. Divide both sides by 2.",
      "#7 quadratic equation in standard form",
    ],
    [
      "6.2",
      "2.independent",
      "independent-12-quadratic",
      "Quadratic equation with zero on one side and leading coefficient 6",
      "#12 quadratic equation in standard form",
    ],
    [
      "6.4",
      "5.independent",
      "independent-37-candidates",
      "Both algebraic candidates in exact form",
      "#37 algebraic candidates",
    ],
    [
      "7.4",
      "2.independent",
      "independent-7-at-6",
      "Model cost at 6 parts (cents per part)",
      "#7 cost for the sixth part (cents per part)",
    ],
  ] as const) {
    if (file !== `seed_lesson_${lesson.replace(".", "_")}.ts`) continue;
    const activity = activities.find(
      (row) => row.data.stableActivityId === `math.im3.lesson.${lesson}.example-${task}`,
    )!;
    const field = () => activity.data.props.fields.find((f: { id: string }) => f.id === id);
    expect(field().label).toBe(current);
    const saved = structuredClone(activity.data.props);
    // The earlier copies also have the earlier prompt and labels of a corrected exercise.
    const mode = task.replace(".", " ");
    Object.assign(
      activity.data.props,
      structuredClone((previousPracticeText as Record<string, object>)[`${lesson}-${mode}`]),
    );
    const published = structuredClone(activity.data.props);
    // The first edition had a worksheet number. The next edition removed it.
    const unnumbered = previous.replace(/^#\d+ ([a-z])/, (_, letter: string) =>
      letter.toUpperCase(),
    );
    const earlier = [previous, unnumbered];
    if (lesson === "6.2") earlier.push(field().label.replace("one side", "the right"));
    for (const label of earlier) {
      activity.data.props = structuredClone(published);
      field().label = label;
      await seed._handler({ db }, {});
      expect(activity.data.props).toEqual(saved);
    }
    const snapshot = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(snapshot);
    field().label = "Teacher instructions";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    expect(field().label).toBe("Teacher instructions");
    field().label = previous;
    activity.data.props.prompt = "A different model";
    await expect(seed._handler({ db }, {})).rejects.toThrow(/conflicts/);
    expect(activity.data.props.prompt).toBe("A different model");
    activity.data.props = saved;
  }
  if (file === "seed_lesson_4_6.ts" || file === "seed_lesson_5_2.ts") {
    const radical = file === "seed_lesson_4_6.ts";
    const sectionsFor = (type: string, order: number) =>
      phases
        .filter((phase) => phase.data.phaseType === type)
        .map((phase) =>
          rows.find(
            (row) =>
              row.table === "phase_sections" &&
              row.data.phaseVersionId === phase.id &&
              row.data.sequenceOrder === order,
          )!,
        );
    const links = sectionsFor("discourse", 2);
    expect(links).toHaveLength(2);
    const quiz = activities.find((a) => a.id === links[0].data.content.activityId)!;
    expect(links[1].data.content.activityId).toBe(quiz.id);
    const questions = quiz.data.props.questions;
    if (radical) {
      expect(questions[0].prompt).toContain("√(3x − 5) + 2 = 6");
      expect(questions[1].prompt).toContain("√x = −3");
      expect(questions[1].options).toEqual([
        "Both equations",
        "Only the squared equation",
        "Neither equation",
      ]);
      for (const section of sectionsFor("reflection", 1)) {
        expect(section.data.content.markdown).toContain("3x - 5");
        expect(section.data.content.markdown).toContain("\\sqrt{3x + 1} = \\sqrt{x + 9}");
      }
      for (const section of sectionsFor("learn", 1).filter((row) =>
        row.data.content.markdown.startsWith("## Solving Radical Equations by Graphing"),
      )) {
        expect(section.data.content.markdown).toContain("\\sqrt{2x + 5}");
      }
    } else {
      expect(questions[0].prompt).toContain("Keep the left side unchanged");
    }
    const key = radical
      ? ["Subtract 2 from both sides", "Only the squared equation"]
      : ["4", "x < y"];
    for (const q1 of questions[0].options)
      for (const q2 of questions[1].options) {
        const result = gradeServerOwnedSubmission(
          { id: quiz.id, componentKey: quiz.data.componentKey, props: quiz.data.props },
          buildPracticeSubmissionEnvelope({
            activityId: quiz.id,
            mode: "independent_practice",
            answers: { q1, q2 },
          }),
        );
        expect(result).toMatchObject({
          score: Number(q1 === key[0]) + Number(q2 === key[1]),
          maxScore: 2,
        });
      }

    // Recreate the former two-version installation with a saved answer.
    const expected = structuredClone(quiz.data.props);
    if (radical) {
      Object.assign(questions[0], {
        prompt: "What is the first step in solving a radical equation algebraically?",
        options: [
          "Square both sides immediately",
          "Isolate the radical on one side",
          "Check for extraneous solutions",
        ],
        correctAnswer: "Isolate the radical on one side",
      });
      Object.assign(questions[1], {
        prompt: "If you solve sqrt(x) = -3 and get x = 9, what can you conclude?",
        options: [
          "x = 9 is the correct solution",
          "x = 9 is an extraneous solution",
          "The equation has no solution",
        ],
        correctAnswer: "x = 9 is an extraneous solution",
      });
      for (const reflection of sectionsFor("reflection", 1))
        reflection.data.content = {
          markdown:
            "## Reflection\n\nToday you learned about solving radical equations. Consider the following:\n\n- Why must you check all results when solving radical equations?\n- How does graphing help you verify or find solutions to radical equations?\n- What questions do you still have about solving radical equations algebraically or by graphing?\n\n**Tip**: Always isolate the radical before raising both sides to a power, and always check your answers in the original equation to catch extraneous solutions.",
        };
      for (const learn of sectionsFor("learn", 1).filter((row) =>
        row.data.content.markdown.startsWith("## Solving Radical Equations by Graphing"),
      ))
        learn.data.content = { markdown: learn.data.content.markdown.replaceAll("\\sqrt", "sqrt") };
    } else questions[0].prompt = "To solve 4^(5x+1) = 64^7, what base should you rewrite 64 as?";
    const saved = {
      activityId: quiz.id,
      score: 1,
      submissionData: { answers: { q1: questions[0].options[0], q2: questions[1].correctAnswer } },
    };
    const receipt = await db.insert("activity_submissions", structuredClone(saved));
    const previous = structuredClone(quiz);
    const progress = await db.insert("student_progress", {
      userId: "student",
      phaseId: links[1].data.phaseVersionId,
      status: "completed",
    });
    quiz.data.approval = { status: "approved" };
    await seed._handler({ db }, {});
    expect(links[1].data.content.activityId).toBe(quiz.id);
    delete quiz.data.approval;
    questions[0].prompt = "Teacher revision";
    const custom = structuredClone(quiz);
    await seed._handler({ db }, {});
    expect(quiz).toEqual(custom);
    expect(links[1].data.content.activityId).toBe(quiz.id);
    quiz.data.props = structuredClone(previous.data.props);
    await seed._handler({ db }, {});
    expect(quiz).toEqual(previous);
    expect(await db.get(receipt)).toEqual({ _id: receipt, ...saved });
    expect(links[0].data.content.activityId).toBe(quiz.id);
    const revisedId = links[1].data.content.activityId;
    expect(revisedId).not.toBe(quiz.id);
    expect(await db.get(revisedId)).toMatchObject({ props: expected });
    const student = await (
      getLessonProgress as unknown as {
        _handler: (
          ctx: unknown,
          args: object,
        ) => Promise<{
          phases: Array<{
            sections: Array<{
              content: { activityId?: string; activityProps?: unknown; markdown?: string };
            }>;
          }>;
        }>;
      }
    )._handler(
      { db },
      { userId: "student", lessonIdentifier: rows.find((r) => r.table === "lessons")!.id },
    );
    const visible = student.phases.flatMap((phase) =>
      phase.sections.map((section) => section.content),
    );
    expect(visible.find((c) => c.activityId === revisedId)?.activityProps).toMatchObject(expected);
    expect(visible.some((c) => c.activityId === quiz.id)).toBe(false);
    if (radical) {
      expect(visible.some((c) => c.markdown?.includes("\\sqrt{3x + 1} = \\sqrt{x + 9}"))).toBe(
        true,
      );
      expect(visible.some((c) => c.markdown?.includes("\\sqrt{2x + 5}"))).toBe(true);
    }
    const upgraded = structuredClone(rows);
    await seed._handler({ db }, {});
    expect(rows).toEqual(upgraded);
    expect(await db.get(progress)).toMatchObject({
      status: "completed",
      phaseId: links[1].data.phaseVersionId,
    });
    const revised = rows.find((r) => r.id === revisedId)!;
    activities.push(revised);
    // An unrelated graded activity must not be accepted as a repaired quiz.
    revised.data.masteryNodeId = "different-skill";
    await expect(seed._handler({ db }, {})).rejects.toThrow(
      "conflicts with legacy section content",
    );
    delete revised.data.masteryNodeId;
    expect(rows).toEqual(upgraded);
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
    resolve(
      import.meta.dirname,
      `../../../curriculum/im3/modules/module-${module}-lesson-${lesson}`,
    ),
    "utf8",
  )
    .split("\n")[0]
    .replace(/^# Lesson \d+-\d+ [—-] /, "");
  for (const row of rows.filter(
    (row) => row.table === "lessons" || row.table === "lesson_versions",
  ))
    expect(row.data.title).toBe(heading);
});
