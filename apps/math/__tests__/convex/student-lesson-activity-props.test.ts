import { describe, expect, it } from "vitest";

import { getLessonProgress } from "@/convex/student";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import {
  IM3_EQUATION_RATE_NODE,
  IM3_EQUATION_RATE_WORKED_ACTIVITY_ID,
} from "@/lib/practice/learning-evidence-pilot";

const LESSON_ID = "lessons:equation-rate";
const LESSON_VERSION_ID = "lesson_versions:equation-rate";
const PHASE_ID = "phase_versions:equation-rate:1";
const VALID_ACTIVITY_ID = "activities:equation-worked";
const INVALID_ACTIVITY_ID = "activities:missing";
const ACTIVITY_PROPS = {
  sourceType: "function",
  data: { expression: "f(x) = -x^2 + 2x - 1" },
  interval: { start: -4, end: 4 },
};

type Row = Record<string, unknown> & { _id: string };

function createQueryContext() {
  const rows: Record<string, Row[]> = {
    lessons: [
      {
        _id: LESSON_ID,
        slug: "module-1-lesson-1",
        title: "Equation rate",
        unitNumber: 1,
        orderIndex: 1,
      },
    ],
    lesson_versions: [
      {
        _id: LESSON_VERSION_ID,
        lessonId: LESSON_ID,
        version: 1,
        status: "published",
      },
    ],
    phase_versions: [
      {
        _id: PHASE_ID,
        lessonVersionId: LESSON_VERSION_ID,
        phaseNumber: 1,
        phaseType: "worked_example",
      },
    ],
    student_progress: [],
    phase_sections: [
      {
        _id: "phase_sections:text",
        phaseVersionId: PHASE_ID,
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: "Read this." },
      },
      {
        _id: "phase_sections:valid-activity",
        phaseVersionId: PHASE_ID,
        sequenceOrder: 2,
        sectionType: "activity",
        content: {
          componentKey: "rate-of-change-calculator",
          activityId: VALID_ACTIVITY_ID,
        },
      },
      {
        _id: "phase_sections:invalid-activity",
        phaseVersionId: PHASE_ID,
        sequenceOrder: 3,
        sectionType: "activity",
        content: {
          componentKey: "rate-of-change-calculator",
          activityId: INVALID_ACTIVITY_ID,
        },
      },
    ],
    activities: [
      {
        _id: VALID_ACTIVITY_ID,
        componentKey: "rate-of-change-calculator",
        props: ACTIVITY_PROPS,
        stableActivityId: IM3_EQUATION_RATE_WORKED_ACTIVITY_ID,
        masteryNodeId: IM3_EQUATION_RATE_NODE,
        learningEvidenceMode: "worked_example",
        srsEligible: false,
      },
    ],
  };

  const query = (tableName: string) => ({
    withIndex: (
      _indexName: string,
      configure: (query: { eq(field: string, value: unknown): unknown }) => unknown,
    ) => {
      const conditions = new Map<string, unknown>();
      const index = {
        eq(field: string, value: unknown) {
          conditions.set(field, value);
          return index;
        },
      };
      configure(index);
      const selected = () =>
        (rows[tableName] ?? []).filter((row) =>
          [...conditions].every(([field, value]) => row[field] === value),
        );
      return {
        unique: async () => selected()[0] ?? null,
        collect: async () => selected(),
      };
    },
  });

  const db = {
    get: async (id: string) =>
      Object.values(rows)
        .flat()
        .find((row) => row._id === id) ?? null,
    normalizeId: (tableName: string, id: string) =>
      tableName === "activities" && rows.activities.some((row) => row._id === id) ? id : null,
    query,
  };

  return { db, rows };
}

type GetLessonProgressHandler = (
  ctx: unknown,
  args: { userId: string; lessonIdentifier: string },
) => Promise<{
  phases: Array<{ sections: Array<{ sectionType: string; content: unknown }> }>;
}>;

const getLessonProgressHandler = (
  getLessonProgress as unknown as { _handler: GetLessonProgressHandler }
)._handler;

describe("getLessonProgress activity props", () => {
  it.each([
    ["1.2", 5],
    ["2.2", 3],
    ["6.2", 2],
    ["7.1", 1],
    ["7.1", 2],
  ] as const)("only sends Guided hints for lesson %s example %i", async (lesson, number) => {
    const { db, rows } = createQueryContext();
    const [unitNumber, orderIndex] = lesson.split(".").map(Number);
    const slug = `module-${unitNumber}-lesson-${orderIndex}`;
    Object.assign(rows.lessons[0], { unitNumber, orderIndex, slug });
    const example = AUTHORED_LESSON_EXAMPLES[lesson].find((item) => item.number === number)!;
    const modes = ["guided", "independent"] as const;
    rows.phase_versions = modes.map((mode, i) => ({
      _id: mode,
      lessonVersionId: LESSON_VERSION_ID,
      phaseNumber: i + 1,
      phaseType: mode + "_practice",
    }));
    rows.phase_sections = modes.map((mode) => ({
      _id: "section-" + mode,
      phaseVersionId: mode,
      sequenceOrder: 1,
      sectionType: "activity",
      content: { componentKey: LESSON11_COMPONENT, activityId: "activity-" + mode },
    }));
    rows.activities = modes.map((mode) => ({
      _id: "activity-" + mode,
      componentKey: LESSON11_COMPONENT,
      stableActivityId: `math.im3.lesson.${lesson}.example-${number}.${mode}`,
      props: publicLesson11Practice(example[mode]),
    }));
    const guided = publicLesson11Practice(example.guided);
    const independent = publicLesson11Practice(example.independent);
    expect(guided.fields?.some((field) => field.hint)).toBe(true);
    expect(independent.fields?.some((field) => field.hint)).toBe(true);
    const expected = {
      ...independent,
      fields: independent.fields?.map(({ hint: _hint, ...field }) => field),
    };
    for (const lessonIdentifier of [LESSON_ID, slug]) {
      const { phases } = await getLessonProgressHandler(
        { db },
        { userId: "profiles:learner", lessonIdentifier },
      );
      expect(phases[0].sections[0].content).toHaveProperty("activityProps", guided);
      expect(phases[1].sections[0].content).toHaveProperty("activityProps", expected);
      expect(rows.activities[1].props).toEqual(independent);
    }
  });

  it("adds referenced activity props and preserves invalid and text sections", async () => {
    const { db } = createQueryContext();

    const result = await getLessonProgressHandler(
      { db },
      { userId: "profiles:learner", lessonIdentifier: LESSON_ID },
    );
    const sections = result.phases[0]?.sections ?? [];

    expect(sections[0]).toEqual({
      id: "phase_sections:text",
      sequenceOrder: 1,
      sectionType: "text",
      content: { markdown: "Read this." },
    });
    expect(sections[1]).toEqual({
      id: "phase_sections:valid-activity",
      sequenceOrder: 2,
      sectionType: "activity",
      content: {
        componentKey: "rate-of-change-calculator",
        activityId: VALID_ACTIVITY_ID,
        activityProps: ACTIVITY_PROPS,
        stableActivityId: IM3_EQUATION_RATE_WORKED_ACTIVITY_ID,
        masteryNodeId: IM3_EQUATION_RATE_NODE,
        learningEvidenceMode: "worked_example",
        srsEligible: false,
      },
    });
    expect(sections[2]).toEqual({
      id: "phase_sections:invalid-activity",
      sequenceOrder: 3,
      sectionType: "activity",
      content: {
        componentKey: "rate-of-change-calculator",
        activityId: INVALID_ACTIVITY_ID,
      },
    });
  });
});

it("reads each phase activity once and starts independent reads together", async () => {
  const { db, rows } = createQueryContext();
  const other = "activities:second";
  rows.activities.push({ ...rows.activities[0], _id: other });
  rows.phase_versions.push({ ...rows.phase_versions[0], _id: "next", phaseNumber: 2 });
  rows.phase_sections.push({
    ...rows.phase_sections[1],
    _id: "second",
    phaseVersionId: "next",
    content: { componentKey: "rate-of-change-calculator", activityId: other },
  });
  const get = db.get;
  const reads: string[] = [];
  let inFlight = 0;
  let peak = 0;
  db.get = async (id) => {
    if (id !== VALID_ACTIVITY_ID && id !== other) return get(id);
    reads.push(id);
    peak = Math.max(peak, ++inFlight);
    await Promise.resolve();
    inFlight--;
    return get(id);
  };
  const result = await getLessonProgressHandler(
    { db },
    { userId: "student", lessonIdentifier: LESSON_ID },
  );
  expect(result.phases).toHaveLength(2);
  expect(reads.sort()).toEqual([VALID_ACTIVITY_ID, other].sort());
  expect(peak).toBe(2);
});
