import {
  buildTeacherLessonMonitoringViewModel,
  type TeacherLessonMonitoringQueryData,
} from "@/lib/teacher/lesson-monitoring";
import { toPublishedContentBlock } from "@/lib/curriculum/published-lesson-presentation";
import { describe, expect, it, vi } from "vitest";
import { getFunctionName, type FunctionReference } from "convex/server";
import { buildPracticeSubmissionEnvelope } from "@/lib/practice/contract";
import { calculateScore } from "@/lib/assessments/scoring";
import type { Activity } from "@/lib/schemas/activity-schemas";

import type { MutationCtx } from "@/convex/_generated/server";
import * as manifest from "@/lib/curriculum/published-manifest";
import { buildPublishedCurriculumSeedPlan } from "@/lib/curriculum/published-manifest";
import { BM2_PILOT_SOURCE_ACTIVITY_ID } from "@/lib/learning-evidence/bm2-pilot";

const ADMIN_EMAIL = "seed-stable-activity-id-admin@example.test";
const LEGACY_SOURCE_DOCUMENT_ID = "activities:bm2-legacy-source-row";
const STABLE_SOURCE_DOCUMENT_ID = "activities:bm2-stable-source-row";

type Row = Record<string, unknown> & { _id: string };
type SeedHandler = (ctx: MutationCtx, args: Record<string, never>) => Promise<unknown>;

async function loadSeedHandler(): Promise<SeedHandler> {
  const { publishLessons } = await vi.importActual<typeof import("@/convex/seed")>("@/convex/seed");
  return (ctx) => publishLessons(ctx, buildPublishedCurriculumSeedPlan().lessons);
}

function pilotSourcePlan() {
  const lesson = buildPublishedCurriculumSeedPlan().lessons.find(
    (candidate) => candidate.slug === "unit-1-lesson-1",
  );
  const activity = lesson?.activities.find(
    (candidate) => candidate.key === "unit-1-lesson-1-activity-1",
  );
  if (!activity) {
    throw new Error("Missing the authored Unit 1 Lesson 1 pilot source activity.");
  }
  return activity;
}

function nonpilotSourcePlan() {
  const source = buildPublishedCurriculumSeedPlan()
    .lessons.flatMap((lesson) => lesson.activities)
    .find((activity) => activity.key !== pilotSourcePlan().key);
  if (!source) {
    throw new Error("Missing a nonpilot authored activity.");
  }
  return source;
}

function createHarness(initialActivities: Row[] = []) {
  const tables: Record<string, Row[]> = {
    profiles: [
      {
        _id: "profiles:bm2-seed-admin",
        username: ADMIN_EMAIL,
        role: "admin",
        organizationId: "organizations:bm2-seed",
        createdAt: 1,
        updatedAt: 1,
      },
    ],
    activities: [...initialActivities],
    lessons: [],
    lesson_versions: [],
    competency_standards: [],
    lesson_standards: [],
    phase_versions: [],
    phase_sections: [],
  };
  const nextIds = new Map<string, number>();

  function select(tableName: string, conditions: ReadonlyMap<string, unknown>): Row[] {
    return (tables[tableName] ?? []).filter((row) =>
      [...conditions].every(([field, value]) => row[field] === value),
    );
  }

  const ctx = {
    auth: {
      getUserIdentity: async () => ({ email: ADMIN_EMAIL }),
    },
    db: {
      get: async (id: string) =>
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null,
      query: (tableName: string) => {
        const conditions = new Map<string, unknown>();
        const index = {
          eq(field: string, value: unknown) {
            conditions.set(field, value);
            return index;
          },
        };
        let direction: "asc" | "desc" = "asc";
        const result = {
          [Symbol.asyncIterator]: async function* () {
            yield* select(tableName, conditions);
          },
          unique: async () => {
            const rows = select(tableName, conditions);
            if (rows.length > 1) throw new Error(`Expected one ${tableName} row`);
            return rows[0] ?? null;
          },
          first: async () => {
            const rows = select(tableName, conditions);
            return direction === "desc" ? (rows.at(-1) ?? null) : (rows[0] ?? null);
          },
          collect: async () => select(tableName, conditions),
          take: async (limit: number) => select(tableName, conditions).slice(0, limit),
          order(nextDirection: "asc" | "desc") {
            direction = nextDirection;
            return result;
          },
        };
        return {
          ...result,
          withIndex: (_indexName: string, configure: (query: typeof index) => unknown) => {
            configure(index);
            return result;
          },
        };
      },
      insert: async (tableName: string, document: Record<string, unknown>) => {
        const nextId = (nextIds.get(tableName) ?? 0) + 1;
        nextIds.set(tableName, nextId);
        const id = `${tableName}:${nextId}`;
        (tables[tableName] ??= []).push({ _id: id, ...document });
        return id;
      },
      patch: async (id: string, document: Record<string, unknown>) => {
        const row = Object.values(tables)
          .flat()
          .find((candidate) => candidate._id === id);
        if (!row) throw new Error(`Unknown patch target: ${id}`);
        Object.assign(row, document);
      },
      delete: async (id: string) => {
        for (const rows of Object.values(tables)) {
          const index = rows.findIndex((row) => row._id === id);
          if (index >= 0) {
            rows.splice(index, 1);
            return;
          }
        }
      },
    },
  } as unknown as MutationCtx;

  return { ctx, tables };
}

describe("BM2 published activity stable identity seed migration", () => {
  it("resolves Lesson 1.2 notebook modes on read and saves the two server scores", async () => {
    const seed = await loadSeedHandler();
    const { ctx, tables } = createHarness();
    await seed(ctx, {});
    const api =
      await vi.importActual<
        Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
      >("@/convex/activities");
    const lesson = tables.lessons.find((row) => row.slug === "unit-1-lesson-2")!;
    const version = tables.lesson_versions.find(
      (row) => row.lessonId === lesson._id && row.status === "published",
    )!;
    const load = (activityId: string) =>
      api.getActivityById._handler(ctx, { activityId, userId: "student" });
    for (const [phaseNumber, mode, itemCount] of [
      [3, "guided_practice", 11],
      [4, "independent_practice", 12],
    ] as const) {
      const phase = tables.phase_versions.find(
        (row) => row.lessonVersionId === version._id && row.phaseNumber === phaseNumber,
      )!;
      const section = tables.phase_sections.find(
        (row) => row.phaseVersionId === phase._id && row.sectionType === "activity",
      )!;
      const { activityId } = section.content as { activityId: string };
      const stored = tables.activities.find((row) => row._id === activityId)!;
      const original = structuredClone(stored);
      const activity = (await load(activityId)) as Activity & {
        props: { mode: typeof mode; items: { id: string; category: string }[] };
      };
      expect(activity.props.mode).toBe(mode);
      expect(stored).toEqual(original);
      const answers = Object.fromEntries(
        activity.props.items.map(({ id, category }) => [id, category]),
      );
      const submissionData = buildPracticeSubmissionEnvelope({
        activityId,
        mode: activity.props.mode,
        answers,
      });
      const { score, maxScore } = calculateScore(activity, answers);
      await api.submitAssessment._handler(ctx, {
        userId: "student",
        activityId,
        submissionData,
        score,
        maxScore,
      });
      expect(tables.activity_submissions.at(-1)).toMatchObject({
        activityId,
        score: itemCount,
        maxScore: itemCount,
        gradedAt: expect.any(Number),
        submissionData: { mode, status: "graded" },
      });
      expect(await load(activityId)).toMatchObject({
        notebookReview: { answers, missedNoteIds: [] },
      });
      expect(
        (
          (await api.getActivityById._handler(ctx, { activityId, userId: "other" })) as {
            notebookReview?: unknown;
          }
        ).notebookReview,
      ).toBeUndefined();
      version.status = "archived";
      expect(await load(activityId)).toBeNull();
      version.status = "published";
    }
  });

  it("seeds three distinct required event activities and preserves their physical IDs", async () => {
    const handler = await loadSeedHandler();
    const { ctx, tables } = createHarness();
    await handler(ctx, {});
    const events = () =>
      tables.activities.filter((row) => row.componentKey === "accounting-equation-event");
    const ids = events().map((row) => row._id);
    expect(ids).toHaveLength(3);
    for (const event of events()) {
      expect(event.stableActivityId).toEqual((event.props as { activityId: string }).activityId);
      expect(tables.phase_sections).toContainEqual(
        expect.objectContaining({
          content: { activityId: event._id, required: true },
        }),
      );
    }
    await handler(ctx, {});
    expect(events().map((row) => row._id)).toEqual(ids);
    Object.assign(events()[0], { props: { changed: true } });
    await expect(handler(ctx, {})).rejects.toThrow(/published pilot/);
  });

  it("inserts the authored source UUID as stableActivityId on a new physical activity row", async () => {
    const handler = await loadSeedHandler();
    const { ctx, tables } = createHarness();

    await handler(ctx, {});

    expect(tables.activities).toContainEqual(
      expect.objectContaining({
        stableActivityId: BM2_PILOT_SOURCE_ACTIVITY_ID,
        componentKey: "notebook-organizer",
        displayName: "The Notebook Organizer",
      }),
    );
  });

  it("keeps an unmapped version 1 notebook separate from the published pilot", async () => {
    const seed = await loadSeedHandler();
    const { ctx, tables } = createHarness();
    await seed(ctx, {});
    const old = tables.activities.find((a) => a.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID)!;
    delete old.stableActivityId;
    old.props = { legacy: true };
    const oldCopy = structuredClone(old);
    const version = tables.lesson_versions[0];
    version.version = 1;
    const link = tables.phase_sections.find((s) => s.sectionType === "activity")!;
    link.content = { activityId: old._id, required: true };
    await seed(ctx, {});
    await seed(ctx, {});
    expect(old).toEqual(oldCopy);
    expect(
      tables.activities.filter((a) => a.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID),
    ).toHaveLength(1);
    expect(link.content).toMatchObject({ activityId: old._id });
    const mapped = tables.activities.find(
      (a) => a.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID,
    )!;
    tables.phase_sections.push({
      ...link,
      _id: "mapped-link",
      content: { activityId: mapped._id, required: true },
    });
    mapped.props = { changed: true };
    await expect(seed(ctx, {})).rejects.toThrow(/published pilot/);
  });

  it("migrates a signature-matched legacy source row on reseed without replacing its physical ID", async () => {
    const handler = await loadSeedHandler();
    const source = pilotSourcePlan();
    const legacySource: Row = {
      _id: LEGACY_SOURCE_DOCUMENT_ID,
      componentKey: source.componentKey,
      displayName: source.displayName,
      description: source.description,
      props: { stale: true },
      gradingConfig: {},
      createdAt: 1,
      updatedAt: 1,
    };
    const { ctx, tables } = createHarness([legacySource]);

    await handler(ctx, {});

    expect(tables.activities).toContainEqual(
      expect.objectContaining({
        _id: LEGACY_SOURCE_DOCUMENT_ID,
        stableActivityId: BM2_PILOT_SOURCE_ACTIVITY_ID,
        componentKey: source.componentKey,
        displayName: source.displayName,
      }),
    );
    expect(
      tables.activities.filter((row) => row.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID),
    ).toHaveLength(1);
  });

  it("patches a stale existing source row by stableActivityId before it considers a legacy signature", async () => {
    const handler = await loadSeedHandler();
    const source = pilotSourcePlan();
    const staleStableSource: Row = {
      _id: STABLE_SOURCE_DOCUMENT_ID,
      stableActivityId: BM2_PILOT_SOURCE_ACTIVITY_ID,
      componentKey: "legacy-component-key",
      displayName: "Legacy source title",
      description: "Legacy source description",
      props: { stale: true },
      gradingConfig: {},
      createdAt: 1,
      updatedAt: 1,
    };
    const { ctx, tables } = createHarness([staleStableSource]);

    await handler(ctx, {});

    const matchingStableRows = tables.activities.filter(
      (row) => row.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID,
    );
    expect(matchingStableRows).toEqual([
      expect.objectContaining({
        _id: STABLE_SOURCE_DOCUMENT_ID,
        componentKey: source.componentKey,
        displayName: source.displayName,
        description: source.description,
        props: source.props,
        gradingConfig: source.gradingConfig,
      }),
    ]);
  });

  it("keeps one visible pilot row after repeated safe seed calls", async () => {
    const handler = await loadSeedHandler();
    const { ctx, tables } = createHarness();

    await handler(ctx, {});
    await handler(ctx, {});

    expect(
      tables.activities.filter((row) => row.stableActivityId === BM2_PILOT_SOURCE_ACTIVITY_ID),
    ).toHaveLength(1);
  });

  it("patches a signature-matched nonpilot row with its authored content", async () => {
    const handler = await loadSeedHandler();
    const source = nonpilotSourcePlan();
    const legacySource: Row = {
      _id: "activities:bm2-nonpilot-signature-row",
      componentKey: source.componentKey,
      displayName: source.displayName,
      description: source.description,
      props: { stale: true },
      gradingConfig: { stale: true },
      createdAt: 1,
      updatedAt: 1,
    };
    const { ctx, tables } = createHarness([legacySource]);

    await handler(ctx, {});

    expect(tables.activities).toContainEqual(
      expect.objectContaining({
        _id: legacySource._id,
        componentKey: source.componentKey,
        displayName: source.displayName,
        description: source.description,
        props: source.props,
        gradingConfig: source.gradingConfig,
      }),
    );
  });
});

it("uses inserted IDs and skips lookups for records which cannot exist on the first load", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  const read = vi.spyOn(ctx.db, "get");
  const query = vi.spyOn(ctx.db, "query");
  await handler(ctx, {});
  expect(tables.lessons).toHaveLength(101);
  expect(tables.lesson_versions).toHaveLength(101);
  expect(tables.phase_versions).toHaveLength(508);
  expect(read.mock.calls.length).toBe(0);
  expect(
    query.mock.calls.filter(([table]) =>
      ["lesson_versions", "phase_versions", "lesson_standards"].includes(table),
    ),
  ).toHaveLength(0);
});
it("reads each section once on repeat publication and keeps unchanged standard links", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await handler(ctx, {});
  const links = structuredClone(tables.lesson_standards);
  const query = vi.spyOn(ctx.db, "query");
  await handler(ctx, {});
  expect(query.mock.calls.filter(([table]) => table === "phase_sections").length).toBe(
    tables.phase_versions.length,
  );
  expect(tables.lesson_standards).toEqual(links);
  const reads = query.mock.calls.map(([table]) => table);
  expect(reads.filter((t) => t === "lesson_versions")).toHaveLength(101);
  expect(reads).not.toContain("student_progress");
  expect(reads).not.toContain("activity_submissions");
});

it("checks legacy activity references only once when publishing a new edition", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const earlier = tables.activities
    .filter((a) => a.componentKey === "comprehension-quiz")
    .slice(0, 2);
  for (const a of earlier) a.props = { changed: true };
  for (const version of tables.lesson_versions) version.version = 0;
  const old = structuredClone(earlier);
  const query = vi.spyOn(ctx.db, "query");
  await seed(ctx, {});
  expect(earlier).toEqual(old);
  expect(query.mock.calls.filter(([table]) => table === "phase_sections")).toHaveLength(1);
});
it("uses the exact edition on repeat instead of reading all references for an older namesake", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const current = tables.activities.find(
    (a) => a.componentKey === "comprehension-quiz" && !a.stableActivityId,
  )!;
  const earlier = { ...current, _id: "earlier", props: { changed: true } };
  tables.activities.unshift(earlier);
  tables.phase_sections.push({
    _id: "earlierSection",
    phaseVersionId: "earlierPhase",
    sectionType: "activity",
    content: { activityId: "earlier" },
  });
  const old = structuredClone(tables);
  const query = vi.spyOn(ctx.db, "query");
  await seed(ctx, {});
  expect(tables).toEqual(old);
  expect(query.mock.calls.filter(([table]) => table === "phase_sections")).toHaveLength(
    tables.phase_versions.length,
  );
});
it("makes no writes on a repeat publication, even after object keys change order", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  for (const activity of tables.activities)
    activity.props = Object.fromEntries(
      Object.entries(activity.props as Record<string, unknown>).reverse(),
    );
  const patch = vi.spyOn(ctx.db, "patch");
  const insert = vi.spyOn(ctx.db, "insert");
  const remove = vi.spyOn(ctx.db, "delete");
  await seed(ctx, {});
  expect(patch.mock.calls.length).toBe(0);
  expect(insert.mock.calls.length).toBe(0);
  expect(remove.mock.calls.length).toBe(0);
});

it("rejects an older course before replacing a newer published lesson title", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const lesson = tables.lessons[0];
  const version = tables.lesson_versions[0];
  const newer = {
    ...version,
    _id: "latest",
    version: Number(version.version) + 1,
    title: "Revised lesson",
  };
  tables.lesson_versions.push(newer);
  lesson.title = newer.title;
  await expect(seed(ctx, {})).rejects.toThrow("newer published");
  expect(lesson.title).toBe(newer.title);
});

it("preserves later drafts and updates only changed standards and lesson metadata", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const lesson = tables.lessons[0];
  const standard = tables.competency_standards[0];
  const description = standard.description;
  const metadata = lesson.metadata;
  const version = tables.lesson_versions[0];
  const draft = {
    ...version,
    _id: "draft",
    version: Number(version.version) + 1,
    status: "draft",
    title: "In progress",
  };
  tables.lesson_versions.push(draft);
  lesson.metadata = {};
  standard.description = "Old wording";
  const patch = vi.spyOn(ctx.db, "patch");
  await seed(ctx, {});
  expect(lesson.metadata).toEqual(metadata);
  expect(standard.description).toBe(description);
  expect(draft).toMatchObject({ status: "draft", title: "In progress" });
  expect(patch.mock.calls.map(([id]) => id).sort()).toEqual([lesson._id, standard._id].sort());
});

it("does not choose between duplicate lesson version numbers", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  tables.lesson_versions.push({ ...tables.lesson_versions[0], _id: "duplicate" });
  await expect(seed(ctx, {})).rejects.toThrow(/duplicate|Expected one/i);
});

it.each(["lessons", "competency_standards", "phase_versions"])(
  "rejects ambiguous published rows in %s",
  async (table) => {
    const handler = await loadSeedHandler();
    const { ctx, tables } = createHarness();
    await handler(ctx, {});
    tables[table].push({ ...tables[table][0], _id: "duplicate" });
    await expect(handler(ctx, {})).rejects.toThrow(/duplicate|Expected one/i);
  },
);

it("preserves phase IDs and completed progress when the same curriculum is seeded again", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await handler(ctx, {});
  const phaseIds = tables.phase_versions.map((phase) => phase._id);
  tables.student_progress = [{ _id: "progress:1", phaseId: phaseIds[0], status: "completed" }];
  await handler(ctx, {});
  expect(tables.phase_versions.map((phase) => phase._id)).toEqual(phaseIds);
  expect(
    tables.phase_versions.some((phase) => phase._id === tables.student_progress[0].phaseId),
  ).toBe(true);
});

it("keeps earlier submissions and progress visible after wording corrections", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const phase = tables.phase_sections.find((row) =>
    JSON.stringify(row.content).includes("Supplies is an asset. Record Supplies Expense"),
  )!;
  const quiz = tables.activities.find((row) =>
    JSON.stringify(row.props).includes("Hours beyond 40"),
  )!;
  const original = structuredClone([phase, quiz]);
  phase.content = JSON.parse(
    JSON.stringify(phase.content).replace(
      "Supplies is an asset. Record Supplies Expense when the business uses the supplies. The payment reduces the amount owed.",
      "Do not record the supplies expense twice.",
    ),
  );
  const question = (quiz.props as { questions: { text: string; correctAnswer: number }[] })
    .questions[0];
  const previous =
    "Using the same overtime policy, an employee works 42 hours at 24. What is gross pay?";
  question.text = previous;
  tables.student_progress = [{ _id: "done", phaseId: phase.phaseVersionId, status: "completed" }];
  tables.activity_submissions = [{ _id: "answer", activityId: quiz._id, score: 1 }];
  await seed(ctx, {});
  expect([phase, quiz]).toMatchObject(original.map(({ updatedAt: _time, ...rest }) => rest));
  expect(tables.student_progress[0].phaseId).toBe(phase.phaseVersionId);
  expect(tables.activity_submissions[0].activityId).toBe(quiz._id);
  const changed = (quiz.props as { questions: { text: string; correctAnswer: number }[] })
    .questions[0];
  changed.text = previous;
  changed.correctAnswer = 42;
  await expect(seed(ctx, {})).rejects.toThrow(/new lesson version/);
  expect(changed.correctAnswer).toBe(42);
});

it("upgrades only the two exact Unit 1 paragraphs and preserves linked work", async () => {
  const { previousTicket, previousStory } = await import("@/lib/curriculum/previous-unit-one-text");
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const expected = structuredClone(tables.phase_sections);
  const activities = structuredClone(tables.activities);
  const sections = [
    ["If you miss the target", previousTicket],
    ["The Report That", previousStory],
  ].map(([fragment, old]) => {
    const row = tables.phase_sections.find((r) =>
      String((r.content as { markdown?: string }).markdown).includes(fragment),
    )!;
    row.content = { markdown: old };
    return row;
  });
  tables.student_progress = sections.map((row, i) => ({
    _id: "done" + i,
    phaseId: row.phaseVersionId,
    status: "completed",
  }));
  const progress = structuredClone(tables.student_progress);
  await seed(ctx, {});
  expect(tables.phase_sections).toEqual(expected);
  expect(tables.student_progress).toEqual(progress);
  expect(tables.activities).toEqual(activities);
  sections[0].content = { markdown: previousTicket + " unknown change" };
  await expect(seed(ctx, {})).rejects.toThrow(/new lesson version/);
});

it("updates only the old pacing estimates without resetting student work", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await handler(ctx, {});
  const phase = tables.phase_versions[0];
  const id = phase._id;
  tables.student_progress = [{ _id: "done", phaseId: id, status: "completed" }];
  phase.estimatedMinutes = 10;
  await handler(ctx, {});
  expect(phase.estimatedMinutes).toBe(3);
  expect(tables.student_progress[0].phaseId).toBe(id);
  expect(tables.phase_versions[0]._id).toBe(id);
  phase.estimatedMinutes = 999;
  await expect(handler(ctx, {})).rejects.toThrow("new lesson version");
});

it("publishes the revised 24 project stages without replacing earlier workbooks or progress", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  const plan = buildPublishedCurriculumSeedPlan();
  const projects = plan.lessons.filter((lesson) => lesson.lessonType === "project_sprint");
  expect(projects).toHaveLength(24);
  const earlier = structuredClone(projects);
  for (const lesson of earlier) {
    lesson.version.version = lesson.unitNumber === 1 ? 2 : 3;
    lesson.phases[1].title = "Workshop";
    lesson.phases[1].estimatedMinutes = 23;
    lesson.phases[2].estimatedMinutes = 9;
  }
  const mock = vi
    .spyOn(manifest, "buildPublishedCurriculumSeedPlan")
    .mockReturnValueOnce({ ...plan, lessons: earlier })
    .mockReturnValue({ ...plan, lessons: projects });
  try {
    await seed(ctx, {});
    const workbookIds = new Set(
      tables.activities.filter((a) => a.componentKey === "spreadsheet-evaluator").map((a) => a._id),
    );
    const workbookLinks = () =>
      tables.phase_sections.filter((s) =>
        workbookIds.has((s.content as { activityId: string }).activityId),
      );
    const links = workbookLinks();
    expect(links).toHaveLength(24);
    const { activityId } = links[0].content as { activityId: string };
    tables.student_progress = [
      { _id: "done", phaseId: links[0].phaseVersionId, status: "completed" },
    ];
    tables.student_spreadsheet_responses = [
      { _id: "draft", activityId, draftData: [[{ value: "=A2" }]] },
    ];
    tables.activity_submissions = [{ _id: "grade", activityId, score: 8 }];
    const old = structuredClone(tables);
    await seed(ctx, {});
    await seed(ctx, {});
    expect(tables.lesson_versions).toHaveLength(48);
    expect(tables.phase_versions).toHaveLength(192);
    expect(tables.phase_versions.slice(0, 96)).toEqual(old.phase_versions);
    expect(tables.activities).toEqual(old.activities);
    expect(workbookLinks().map((s) => s.content)).toEqual(
      [...links, ...links].map((s) => s.content),
    );
    expect(tables.student_progress).toEqual(old.student_progress);
    expect(tables.student_spreadsheet_responses).toEqual(old.student_spreadsheet_responses);
    expect(tables.activity_submissions).toEqual(old.activity_submissions);
  } finally {
    mock.mockRestore();
  }
});

it("rejects edits to an existing published version", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await handler(ctx, {});
  const section = tables.phase_sections[0];
  section.content = { markdown: "Existing published content must remain available." };
  await expect(handler(ctx, {})).rejects.toThrow("new lesson version");
  expect(section.content).toEqual({
    markdown: "Existing published content must remain available.",
  });
});

it("keeps earlier phases and progress when publishing the reviewed version", async () => {
  const handler = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await handler(ctx, {});
  const lesson = tables.lessons.find((row) => row.slug === "unit-2-lesson-1")!;
  const version = tables.lesson_versions.find((row) => row.lessonId === lesson._id)!;
  expect(version.version).toBeGreaterThan(1);
  version.version = 1;
  const phases = tables.phase_versions.filter((row) => row.lessonVersionId === version._id);
  tables.student_progress = [
    { _id: "progress:history", phaseId: phases[0]._id, status: "completed" },
  ];
  await handler(ctx, {});
  expect(tables.lesson_versions.filter((row) => row.lessonId === lesson._id)).toHaveLength(2);
  expect(tables.phase_versions.filter((row) => row.lessonVersionId === version._id)).toEqual(
    phases,
  );
  expect(tables.student_progress[0].phaseId).toBe(phases[0]._id);
});

it("keeps submitted journals and each published project version when reseeding", async () => {
  const seed = await loadSeedHandler();
  const api = await vi.importActual<Record<string, { _handler: SeedHandler }>>("@/convex/seed");
  const { ctx, tables } = createHarness();
  const plan = buildPublishedCurriculumSeedPlan();
  const lesson = plan.lessons.find((candidate) => candidate.slug === "unit-8-lesson-8")!;
  const key = "unit-8-lesson-8-project-evidence";
  const activity = {
    key,
    componentKey: "reflection-journal",
    displayName: "Project evidence",
    props: { templateId: key } as Record<string, unknown>,
  };
  lesson.activities = [activity];
  lesson.phases = [
    { ...lesson.phases[0], sections: [{ sectionType: "activity", content: { activityId: key } }] },
  ];
  const mock = vi
    .spyOn(manifest, "buildPublishedCurriculumSeedPlan")
    .mockReturnValue({ ...plan, lessons: [lesson] });
  try {
    await seed(ctx, {});
    const journal = tables.activities[0];
    activity.componentKey = "spreadsheet-evaluator";
    activity.props = { templateId: key, teacherReview: true, initialData: [[{ value: "" }]] };
    lesson.version.version++;
    expect(api).not.toHaveProperty("repairPublishedActivityProps");
    expect(journal.componentKey).toBe("reflection-journal");
    await seed(ctx, {});
    const first = tables.activities.at(-1)!;
    expect(first.stableActivityId).toBe(key);
    const old = JSON.stringify(first);
    lesson.version.version++;
    activity.props = { ...activity.props, initialData: [[{ value: 25, readOnly: true }]] };
    await seed(ctx, {});
    await seed(ctx, {});
    expect(JSON.stringify(first)).toBe(old);
    expect(tables.activities).toHaveLength(3);
    expect(tables.activities.filter((row) => row.stableActivityId === key)).toHaveLength(2);
    expect(tables.phase_sections.map((section) => section.content)).toEqual(
      tables.activities.map((row) => ({ activityId: row._id })),
    );
  } finally {
    mock.mockRestore();
  }
});

describe("Business Math class provisioning", () => {
  async function rosterFixture() {
    const { ctx, tables } = createHarness();
    tables.classes = [];
    tables.class_enrollments = [];
    tables.auth_credentials = [];
    const org = tables.profiles[0].organizationId;
    for (const [username, role] of [
      ["teacher", "teacher"],
      ["student", "student"],
      ["other", "student"],
    ]) {
      tables.profiles.push({
        _id: username,
        username,
        role,
        organizationId: username === "other" ? "other-org" : org,
      });
    }
    tables.auth_credentials = tables.profiles.map(({ _id, role, organizationId }) => ({
      _id: "credential-" + _id,
      profileId: _id,
      role,
      organizationId,
      isActive: true,
    }));
    const api =
      await vi.importActual<
        Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
      >("@/convex/seed");
    const assign = (studentUsernames = ["student"]) =>
      api.assignWorkbookRoster._handler(ctx, { teacherUsername: "teacher", studentUsernames });
    return { assign, ctx, tables, api };
  }
  it("matches every teacher plan and activity link to the current student lesson", async () => {
    const { ctx, tables } = await rosterFixture();
    await (
      await loadSeedHandler()
    )(ctx, {});
    type Query<T> = { _handler: (ctx: MutationCtx, args: unknown) => Promise<T> };
    const { getTeacherLessonMonitoringData } = await vi.importActual<{
      getTeacherLessonMonitoringData: Query<TeacherLessonMonitoringQueryData>;
    }>("@/convex/teacher");
    const { getLessonWithContent } = await vi.importActual<{
      getLessonWithContent: Query<{
        lesson: { title: string };
        phases: {
          _id: string;
          estimatedMinutes: number;
          sections: { _id: string; sectionType: string; content: unknown }[];
        }[];
      }>;
    }>("@/convex/api");
    tables.phase_sections.reverse();
    tables.phase_versions.reverse();
    tables.lesson_versions.push({
      ...tables.lesson_versions[0],
      _id: "newer",
      status: "draft",
      version: 1000,
      title: "Unpublished",
    });
    let phases = 0,
      activities = 0;
    expect(tables.lessons).toHaveLength(101);
    for (const lesson of tables.lessons) {
      const student = await getLessonWithContent._handler(ctx, { slug: lesson.slug });
      const teacher = buildTeacherLessonMonitoringViewModel(
        await getTeacherLessonMonitoringData._handler(ctx, {
          userId: "teacher",
          lessonId: lesson._id,
          unitNumber: lesson.unitNumber,
        }),
      );
      expect(teacher.lesson.title).toEqual(student.lesson.title);
      expect(teacher.phases.map((p) => p.id)).toEqual(student.phases.map((p) => p._id));
      for (const [i, phase] of student.phases.entries()) {
        phases++;
        expect(teacher.phases[i].estimatedMinutes).toBe(phase.estimatedMinutes);
        const expected = phase.sections.map((section, index) => {
          const block = toPublishedContentBlock(section, index + 1);
          if (block.type !== "activity") return block;
          activities++;
          const linked = tables.activities.find((a) => a._id === block.activityId);
          expect(linked?.displayName).toBeTruthy();
          return { ...block, activityTitle: linked?.displayName };
        });
        expect(teacher.phases[i].contentBlocks).toEqual(expected);
      }
    }
    expect({ phases, activities }).toEqual({ phases: 508, activities: 228 });
  });
  it("lets only an admin assign students from the same organization", async () => {
    const { assign, ctx, tables } = await rosterFixture();
    await expect(assign(["other"])).rejects.toThrow("Invalid student");
    await expect(assign(["teacher"])).rejects.toThrow("Invalid student");
    ctx.auth.getUserIdentity = async () => ({ email: "teacher" }) as never;
    await expect(assign()).rejects.toThrow("Unauthorized");
    ctx.auth.getUserIdentity = async () => null;
    await expect(assign()).rejects.toThrow("Unauthenticated");
    expect(tables.class_enrollments).toEqual([]);
  });
  it("adds each explicit membership once and leaves withdrawn memberships unchanged", async () => {
    const { assign, tables } = await rosterFixture();
    await assign(["student", "student"]);
    await assign();
    expect(tables.classes).toMatchObject([{ teacherId: "teacher", archived: false }]);
    expect(tables.class_enrollments).toMatchObject([{ studentId: "student", status: "active" }]);
    tables.class_enrollments[0].status = "withdrawn";
    const saved = JSON.stringify(tables);
    expect(await assign()).toMatchObject({ added: 0, inactive: 1 });
    expect(JSON.stringify(tables)).toBe(saved);
  });
  it("restarts an interrupted publication without duplicates or changes to saved work", async () => {
    const { ctx, api, tables } = await rosterFixture();
    const publish = api.publishCurriculum;
    expect(publish).toHaveProperty("isAction", true);
    expect(publish).toHaveProperty("isInternal", true);
    expect(api.publishUnit).toHaveProperty("isMutation", true);
    expect(api.publishUnit).toHaveProperty("isInternal", true);
    const run = vi.fn(
      async (ref: FunctionReference<"mutation", "internal">, args: { unitNumber: number }) => {
        expect(getFunctionName(ref)).toBe("seed:publishUnit");
        if (args.unitNumber === 4 && run.mock.calls.length === 4) throw Error("interrupted");
        return api.publishUnit._handler(ctx, args);
      },
    );
    Object.assign(ctx, { runMutation: run });
    await expect(publish._handler(ctx, {})).rejects.toThrow("interrupted");
    expect(tables.lessons).toHaveLength(33);
    const saved = structuredClone(tables.phase_sections);
    tables.student_progress = [{ _id: "old", phaseId: tables.phase_versions[0]._id }];
    await expect(publish._handler(ctx, {})).resolves.toMatchObject({
      status: "seeded",
      lessonCount: 101,
      instructionalUnitCount: 8,
      capstoneLessonCount: 13,
    });
    expect(tables.phase_sections.slice(0, saved.length)).toEqual(saved);
    expect(tables.lessons).toHaveLength(101);
    expect(tables.lesson_versions).toHaveLength(101);
    const snapshot = structuredClone(tables);
    await publish._handler(ctx, {});
    expect(tables).toEqual(snapshot);
    run.mockResolvedValueOnce([]);
    await expect(publish._handler(ctx, {})).rejects.toThrow(/incomplete/i);
  });
  it("builds exactly the same course by unit", () => {
    const full = buildPublishedCurriculumSeedPlan();
    const parts = Array.from(
      { length: 9 },
      (_, i) => buildPublishedCurriculumSeedPlan(i + 1).lessons,
    ).flat();
    expect(parts.length).toBe(101);
    expect(parts).toEqual(full.lessons);
  });
  it("lets the operator publish on a blank deployment without an app identity", async () => {
    const { ctx, api, tables } = await rosterFixture();
    ctx.auth.getUserIdentity = async () => null;
    tables.profiles = [];
    tables.auth_credentials = [];
    expect(api.seedPublishedCurriculum).toHaveProperty("isInternal", true);
    expect(api.seedUnit1Lesson1).toHaveProperty("isInternal", true);
    Object.assign(ctx, {
      runMutation: (_ref: unknown, args: unknown) => api.publishUnit._handler(ctx, args),
    });
    await api.seedPublishedCurriculum._handler(ctx, {});
    expect(tables.lessons).toHaveLength(101);
    expect(tables.profiles).toHaveLength(0);
  });
  async function firstTeacherFixture() {
    const { ctx, api, tables } = await rosterFixture();
    ctx.auth.getUserIdentity = async () => null;
    const passwords = await vi.importActual<typeof api>("@/convex/passwords");
    const hash = vi.fn(async (ref: FunctionReference<"action", "internal">, args: unknown) => {
      expect(getFunctionName(ref)).toBe("passwords:hashPasswords");
      return passwords.hashPasswords._handler(ctx, args);
    });
    Object.assign(ctx, {
      runQuery(ref: FunctionReference<"query", "internal">, args: unknown) {
        return api[getFunctionName(ref).split(":")[1]]._handler(ctx, args);
      },
      runAction: hash,
      runMutation(ref: FunctionReference<"mutation", "internal">, args: unknown) {
        return api[getFunctionName(ref).split(":")[1]]._handler(ctx, args);
      },
    });
    const setup = () => api.createFirstTeacher._handler(ctx, {});
    return { ctx, api, tables, hash, setup };
  }
  it("sets up one teacher on an empty database and rejects other school accounts before hashing", async () => {
    const { ctx, api, tables, hash, setup } = await firstTeacherFixture();
    const { webcrypto } = await import("node:crypto");
    const { verifyPassword } = await import("@math-platform/core-auth/session");
    const { PASSWORD_HASH_ITERATIONS } = await import("@math-platform/core-auth/constants");
    vi.stubGlobal("crypto", webcrypto);
    try {
      const password = crypto.randomUUID() + "a1";
      expect(api.createFirstTeacher).toHaveProperty("isInternal", true);
      expect(api.createFirstTeacher).toHaveProperty("isAction", true);
      const schoolTables = ["organizations", "profiles", "auth_credentials"];
      for (const table of schoolTables) tables[table] = [];
      vi.stubEnv("BM2_SEED_DEMO", undefined);
      vi.stubEnv("BM2_SCHOOL_NAME", " ");
      vi.stubEnv("BM2_TEACHER_USERNAME", "instructor");
      vi.stubEnv("BM2_TEACHER_PASSWORD", password);
      await expect(setup()).rejects.toThrow("settings");
      vi.stubEnv("BM2_SCHOOL_NAME", " School ");
      vi.stubEnv("BM2_TEACHER_USERNAME", " Demo_Admin ");
      await expect(setup()).rejects.toThrow("settings");
      vi.stubEnv("BM2_TEACHER_USERNAME", " instructor ");
      vi.stubEnv("BM2_TEACHER_PASSWORD", password.slice(0, 4));
      await expect(setup()).rejects.toThrow("settings");
      vi.stubEnv("BM2_TEACHER_PASSWORD", password);
      vi.stubEnv("BM2_SEED_DEMO", "true");
      await expect(setup()).rejects.toThrow("demo");
      vi.stubEnv("BM2_SEED_DEMO", undefined);
      for (const table of schoolTables) {
        tables[table] = [{ _id: "existing" }];
        await expect(setup()).rejects.toThrow("school");
        tables[table] = [];
      }
      expect(hash.mock.calls.length).toBe(0);
      expect(await setup()).toBeNull();
      await expect(setup()).rejects.toThrow("school");
      expect(hash.mock.calls.length).toBe(1);
      expect(schoolTables.map((table) => tables[table].length)).toEqual([1, 1, 1]);
      expect(tables.organizations[0]).toMatchObject({ name: "School" });
      const owner = {
        role: "teacher",
        username: "instructor",
        organizationId: tables.organizations[0]._id,
      };
      expect(tables.profiles[0]).toMatchObject(owner);
      const credential = tables.auth_credentials[0];
      const { username, role, organizationId, profileId, isActive, passwordHashIterations } =
        credential;
      expect({
        username,
        role,
        organizationId,
        profileId,
        isActive,
        passwordHashIterations,
      }).toEqual({
        ...owner,
        profileId: tables.profiles[0]._id,
        isActive: true,
        passwordHashIterations: PASSWORD_HASH_ITERATIONS,
      });
      expect(
        await verifyPassword(password, {
          salt: String(credential.passwordSalt),
          iterations: PASSWORD_HASH_ITERATIONS,
          passwordHash: String(credential.passwordHash),
        }),
      ).toBe(true);
      expect(JSON.stringify(tables).includes(password)).toBe(false);
      const auth =
        await vi.importActual<
          Record<
            string,
            { _handler: (ctx: MutationCtx, args: unknown) => Promise<Record<string, unknown>> }
          >
        >("@/convex/auth");
      const teacher = await auth.getCredentialByUsername._handler(ctx, {
        username: owner.username,
      });
      expect(teacher.profileId).toBe(profileId);
      const student = await auth.createStudentAccount._handler(ctx, {
        teacherProfileId: teacher.profileId,
        student: {
          preferredUsername: "student",
          passwordHash: "fixture",
          passwordSalt: "fixture",
          passwordHashIterations: 1,
        },
      });
      expect(student.ok).toBe(true);
      expect(tables.classes).toMatchObject([{ teacherId: profileId }]);
      expect(tables.class_enrollments).toMatchObject([
        { classId: tables.classes[0]._id, studentId: student.studentId, status: "active" },
      ]);
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("retires only the three demo accounts and prevents later demo provisioning", async () => {
    const { ctx, api, tables, setup, hash } = await firstTeacherFixture();
    const auth = await vi.importActual<typeof api>("@/convex/auth");
    const { webcrypto } = await import("node:crypto");
    vi.stubGlobal("crypto", webcrypto);
    try {
      vi.stubEnv("BM2_SEED_DEMO", undefined);
      vi.stubEnv("BM2_SCHOOL_NAME", "School");
      vi.stubEnv("BM2_TEACHER_USERNAME", "instructor");
      vi.stubEnv("BM2_TEACHER_PASSWORD", crypto.randomUUID() + "a1");
      tables.organizations = [{ _id: "demo", slug: "demo-org" }];
      const demos = ["admin", "teacher", "student"].map((role) => ({
        _id: role,
        username: "demo_" + role,
        role,
        organizationId: "demo",
      }));
      tables.profiles = [...demos];
      tables.auth_credentials = demos.map((profile) => ({
        ...profile,
        _id: "credential-" + profile.role,
        profileId: profile._id,
        isActive: true,
      }));
      tables.student_progress = [{ _id: "progress", studentId: "student" }];
      const before = structuredClone(tables);
      tables.profiles[0].role = "student";
      await expect(setup()).rejects.toThrow("school");
      tables.profiles[0].role = "admin";
      tables.auth_credentials[0].profileId = "missing";
      await expect(setup()).rejects.toThrow("school");
      tables.auth_credentials[0].profileId = "admin";
      for (const table of ["profiles", "auth_credentials"]) {
        tables[table].push({ _id: "other", username: "real", isActive: false });
        await expect(setup()).rejects.toThrow("school");
        tables[table].pop();
      }
      expect(hash.mock.calls.length).toBe(0);
      // A different operator creates an account between the first check and the write.
      hash.mockImplementationOnce(async () => {
        tables.profiles.push({ _id: "other", username: "real" });
        return ["synthetic"];
      });
      await expect(setup()).rejects.toThrow("school");
      tables.profiles.pop();
      expect(tables).toEqual(before);
      expect(await setup()).toBeNull();
      expect(tables.student_progress).toEqual(before.student_progress);
      expect(tables.profiles.slice(0, 3)).toEqual(before.profiles);
      expect(tables.organizations).toHaveLength(2);
      expect(tables.auth_credentials).toHaveLength(4);
      ctx.auth.getUserIdentity = async () => ({
        email: "demo_admin",
        subject: "demo_admin",
        issuer: "test",
        tokenIdentifier: "test|demo_admin",
      });
      vi.stubEnv("BM2_SEED_DEMO", "true");
      await expect(api.seedDemoAccounts._handler(ctx, {})).rejects.toThrow("disabled");
      for (const { username, role } of demos) {
        await expect(
          auth.ensureProfileByUsername._handler(ctx, { username, role }),
        ).resolves.toMatchObject({ ok: false });
        await expect(
          auth.upsertCredentialByUsername._handler(ctx, { username, role, isActive: true }),
        ).resolves.toMatchObject({ ok: false });
        await expect(auth.getCredentialByUsername._handler(ctx, { username })).resolves.toBeNull();
      }
      expect(tables.auth_credentials.map((row) => row.isActive)).toEqual([
        false,
        false,
        false,
        true,
      ]);
      // Even a new administrator in the old organization cannot restore the demo student.
      const admin = { username: "operator", role: "admin", organizationId: "demo" };
      tables.profiles.push({ _id: "operator", ...admin });
      tables.auth_credentials.push({
        _id: "operator-credential",
        ...admin,
        profileId: "operator",
        isActive: true,
      });
      await expect(
        auth.updateStudentAccount._handler(ctx, {
          teacherProfileId: "operator",
          studentProfileId: "student",
          deactivate: false,
        }),
      ).resolves.toMatchObject({ ok: false, reason: "student_not_found" });
      expect(tables.auth_credentials[2].isActive).toBe(false);
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("requires both an explicit demo setting and an administrator", async () => {
    const { ctx, api, tables } = await rosterFixture();
    try {
      expect(api.seedDemoAccounts).toHaveProperty("isInternal", true);
      vi.stubEnv("BM2_SEED_DEMO", undefined);
      await expect(api.seedDemoAccounts._handler(ctx, {})).rejects.toThrow("disabled");
      vi.stubEnv("BM2_SEED_DEMO", "true");
      ctx.auth.getUserIdentity = async () => null;
      await expect(api.seedDemoAccounts._handler(ctx, {})).rejects.toThrow("Unauthenticated");
      expect(tables.profiles.some((row) => String(row.username).startsWith("demo_"))).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("gives the demo teacher one demo student on a fresh seed and rerun", async () => {
    const { ctx, api, tables } = await rosterFixture();
    const { webcrypto } = await import("node:crypto");
    vi.stubGlobal("crypto", webcrypto);
    vi.stubEnv("BM2_SEED_DEMO", "true");
    try {
      await api.seedDemoAccounts._handler(ctx, {});
      await api.seedDemoAccounts._handler(ctx, {});
      const demo = (role: string) =>
        tables.profiles.find((row) => row.username === "demo_" + role)!._id;
      expect(tables.classes).toMatchObject([{ teacherId: demo("teacher") }]);
      expect(tables.class_enrollments).toMatchObject([
        { classId: tables.classes[0]._id, studentId: demo("student"), status: "active" },
      ]);
    } finally {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    }
  });
  it("enrolls only the newly created accounts in the creating teacher's active class", async () => {
    const { ctx, tables } = await rosterFixture();
    const org = tables.profiles[0].organizationId;
    tables.profiles.push({
      _id: "second-teacher",
      username: "second-teacher",
      role: "teacher",
      organizationId: org,
    });
    tables.classes.push({
      _id: "archived",
      teacherId: "teacher",
      name: "Business Math",
      archived: true,
    });
    tables.classes.push({
      _id: "different-teacher",
      teacherId: "second-teacher",
      name: "Business Math",
      archived: false,
    });
    const api = await vi.importActual<
      Record<
        string,
        {
          _handler: (
            ctx: MutationCtx,
            args: unknown,
          ) => Promise<{ studentId?: string; students?: { studentId: string }[] }>;
        }
      >
    >("@/convex/auth");
    const student = {
      preferredUsername: "student",
      passwordHash: "fixture",
      passwordSalt: "fixture",
      passwordHashIterations: 1,
    };
    const one = await api.createStudentAccount._handler(ctx, {
      teacherProfileId: "teacher",
      student,
    });
    const batch = await api.bulkCreateStudentAccounts._handler(ctx, {
      teacherProfileId: "teacher",
      students: [student, student],
    });
    expect(one).toMatchObject({ className: "Business Math" });
    expect(batch).toMatchObject({ className: "Business Math" });
    const active = tables.classes.filter(
      (row) => row.teacherId === "teacher" && row.archived === false,
    );
    expect(active).toHaveLength(1);
    const ids = [one.studentId, ...(batch.students ?? []).map((item) => item.studentId)];
    expect(ids).toHaveLength(3);
    expect(tables.class_enrollments.map((row) => row.studentId)).toEqual(ids);
    expect(
      tables.class_enrollments.every(
        (row) => row.classId === active[0]._id && row.status === "active",
      ),
    ).toBe(true);
    expect(tables.class_enrollments.some((row) => row.studentId === "student")).toBe(false);
  });

  it("creates no teacher membership for an administrator or a rejected student caller", async () => {
    const { ctx, tables } = await rosterFixture();
    const api =
      await vi.importActual<
        Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
      >("@/convex/auth");
    const student = {
      preferredUsername: "newstudent",
      passwordHash: "fixture",
      passwordSalt: "fixture",
      passwordHashIterations: 1,
    };
    const admin = tables.profiles.find((row) => row.role === "admin")!;
    expect(
      await api.createStudentAccount._handler(ctx, { teacherProfileId: admin._id, student }),
    ).toMatchObject({ ok: true });
    expect(
      await api.bulkCreateStudentAccounts._handler(ctx, {
        teacherProfileId: "student",
        students: [student],
      }),
    ).toMatchObject({ ok: false, reason: "forbidden" });
    expect(tables.classes).toEqual([]);
    expect(tables.class_enrollments).toEqual([]);
  });
});

it("restores each student's saved quiz and counts only submitted attempts for all ten limited checks", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const api =
    await vi.importActual<
      Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
    >("@/convex/activities");
  const quizzes = tables.activities.filter(
    (row) => (row.props as { maxAttempts?: number }).maxAttempts === 2,
  );
  expect(quizzes).toHaveLength(10);
  for (const quiz of quizzes) {
    const activityId = quiz._id;
    const read = (userId: string) => api.getActivityById._handler(ctx, { activityId, userId });
    const save = (key: string, value: string, status: "submitted" | "draft" = "submitted") =>
      api.submitAssessment._handler(ctx, {
        userId: "learner",
        activityId,
        idempotencyKey: activityId + key,
        score: 0,
        maxScore: 7,
        submissionData: buildPracticeSubmissionEnvelope({
          activityId,
          mode: "assessment",
          status,
          answers: { q1: value },
        }),
      });
    await save("old", "draft", "draft");
    await save("a", "first");
    await save("a", "first");
    await save("new", "other draft", "draft");
    expect(await read("learner")).toMatchObject({
      savedQuiz: { answers: { q1: "first" }, attempts: 1 },
    });
    expect(((await read("another")) as { savedQuiz?: unknown }).savedQuiz).toBeUndefined();
    await save("b", "second");
    expect(await read("learner")).toMatchObject({
      savedQuiz: { answers: { q1: "second" }, attempts: 2 },
    });
    expect(await save("a", "first")).toMatchObject({
      savedQuiz: { answers: { q1: "second" }, attempts: 2 },
    });
    await expect(save("c", "third")).rejects.toThrow("attempt_limit_reached");
  }
});

it("restores only the student's latest fill-in work on reload and replay", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const api =
    await vi.importActual<
      Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
    >("@/convex/activities");
  const fills = tables.activities.filter((row) => row.componentKey === "fill-in-the-blank");
  expect(fills).toHaveLength(2);
  for (const fill of fills) {
    const activityId = fill._id;
    const sentences = (fill.props as { sentences: { id: string }[] }).sentences;
    const save = (word: string) =>
      api.submitAssessment._handler(ctx, {
        userId: "learner",
        activityId,
        idempotencyKey: activityId + word,
        submissionData: buildPracticeSubmissionEnvelope({
          activityId,
          mode: "guided_practice",
          status: "submitted",
          answers: Object.fromEntries(sentences.map(({ id }) => [id, word])),
        }),
      });
    await save("first");
    await save("second");
    const latest = { savedQuiz: { attempts: 2, answers: { [sentences[0].id]: "second" } } };
    expect(
      await api.getActivityById._handler(ctx, { activityId, userId: "learner" }),
    ).toMatchObject(latest);
    expect(await save("first")).toMatchObject(latest);
    expect(
      ((await api.getActivityById._handler(ctx, { activityId, userId: "another" })) as Row)
        .savedQuiz,
    ).toBeUndefined();
  }
});

it("checks peer feedback before saving and restores only the student's submitted work", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  await seed(ctx, {});
  const api =
    await vi.importActual<
      Record<string, { _handler: (ctx: MutationCtx, args: unknown) => Promise<unknown> }>
    >("@/convex/activities");
  const peer = tables.activities.find((row) => row.componentKey === "peer-critique-form")!;
  const journal = tables.activities.find((row) => row.componentKey === "reflection-journal")!;
  const read = (activityId: string, userId?: string) =>
    api.getActivityById._handler(ctx, { activityId, userId });
  const save = (
    activityId: string,
    answers: Record<string, unknown>,
    status: "submitted" | "draft" = "submitted",
  ) =>
    api.submitAssessment._handler(ctx, {
      activityId,
      userId: "learner",
      submissionData: buildPracticeSubmissionEnvelope({
        activityId,
        mode: "independent_practice",
        status,
        answers,
      }),
    });
  const ratings = { r1: 1, r2: 2, r3: 4, r4: 5 };
  const comments = {
    r1: "Check totals",
    r2: "Fix a formula",
    r3: "Label bars",
    r4: "Show the change",
  };
  for (const answers of [
    { ratings },
    { ratings, comments: { ...comments, r1: "  " } },
    { ratings: { ...ratings, r2: 6 }, comments },
    { ratings: { ...ratings, r2: 1.5 }, comments },
    { ratings, comments, overallComments: 42 },
  ]) {
    await expect(save(peer._id, { ...answers, peerName: "Team 2" })).rejects.toThrow(
      "required_answers_missing",
    );
  }
  for (const peerName of [undefined, "   ", "Partner group", 3]) {
    await expect(save(peer._id, { ratings, comments, peerName })).rejects.toThrow(
      "required_answers_missing",
    );
  }
  const answers = {
    ratings,
    comments,
    overallComments: "Check B15",
    reviewerName: "Student",
    peerName: "Team 2",
  };
  await save(peer._id, answers);
  await save(peer._id, { comments: {} }, "draft");
  expect(await read(peer._id, "learner")).toMatchObject({ peerReview: answers });
  for (const other of ["another", undefined])
    expect(((await read(peer._id, other)) as Row).peerReview).toBeUndefined();
  const saved = tables.activity_submissions.find((row) => row.activityId === peer._id)!;
  const prior = (saved.submissionData as { answers: Record<string, unknown> }).answers;
  delete prior.peerName;
  expect(await read(peer._id, "learner")).toMatchObject({ peerReview: { ratings, comments } });
  const responses = Object.fromEntries(
    (journal.props as { prompts: Array<{ id: string }> }).prompts.map(({ id }) => [
      id,
      "I compared both totals.",
    ]),
  );
  await save(journal._id, responses, "draft");
  expect(await read(journal._id, "learner")).toMatchObject({
    journalReview: { answers: responses, submitted: false },
  });
  await save(journal._id, responses);
  expect(await read(journal._id, "learner")).toMatchObject({
    journalReview: { answers: responses, submitted: true },
  });
  await save(journal._id, { a: "More work" }, "draft");
  expect(await read(journal._id, "learner")).toMatchObject({
    journalReview: { answers: { a: "More work" }, submitted: true },
  });
  expect(((await read(journal._id, "another")) as Row).journalReview).toBeUndefined();
});

it("keeps the submitted final model when the single lesson becomes Week 13", async () => {
  const seed = await loadSeedHandler();
  const { ctx, tables } = createHarness();
  const plan = buildPublishedCurriculumSeedPlan();
  const old = structuredClone(plan.lessons.at(-1)!);
  old.orderIndex = old.lessonNumber = 1;
  old.version.version = 3;
  old.activities = old.activities.slice(0, 1);
  old.phases[3].sections = old.phases[3].sections.filter((s) => s.sectionType !== "activity");
  const mock = vi
    .spyOn(manifest, "buildPublishedCurriculumSeedPlan")
    .mockReturnValueOnce({ ...plan, lessons: [old], capstoneLessonCount: 1 });
  try {
    await seed(ctx, {});
    const model = tables.activities.find(
      (a) => a.stableActivityId === "capstone-investor-ready-plan-project-evidence",
    )!;
    const id = tables.lessons[0]._id;
    const before = structuredClone(model);
    const previous = structuredClone(plan.lessons.at(-1)!);
    previous.version.version = 4;
    previous.phases[3].title = "Day 5 · Reflection";
    mock.mockReturnValueOnce({ ...plan, lessons: [previous], capstoneLessonCount: 1 });
    await seed(ctx, {});
    const record = structuredClone(
      tables.activities.find((a) => a.stableActivityId === "capstone-presentation-record"),
    );
    expect(record).toBeDefined();
    await seed(ctx, {});
    await seed(ctx, {});
    expect(tables.lessons.find((l) => l._id === id)).toMatchObject({ orderIndex: 13 });
    expect(tables.lesson_versions.filter((v) => v.lessonId === id).map((v) => v.version)).toEqual([
      3, 4, 5,
    ]);
    expect(tables.activities.filter((a) => a.stableActivityId === before.stableActivityId)).toEqual(
      [before],
    );
    expect(
      tables.activities.filter((a) => a.stableActivityId === "capstone-presentation-record"),
    ).toEqual([record]);
  } finally {
    mock.mockRestore();
  }
});
