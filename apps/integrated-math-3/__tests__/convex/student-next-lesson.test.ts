import { describe, expect, it } from "vitest";
import * as studentModule from "@/convex/student";

// The namespace import loads the module once, outside the test bodies.
const studentExports = studentModule as unknown as { getNextLesson?: unknown };

type Row = Record<string, unknown> & { _id: string };
type NextLessonArgs = { unitNumber: number; orderIndex: number };
type NextLessonResult = {
  unitNumber: number;
  lessonNumber: number;
  title: string;
  slug: string;
} | null;

/** A chainable index range that records its conditions. */
function makeRange(conditions: Array<{ op: string; field: string; value: unknown }>) {
  const chain = {
    eq: (field: string, value: unknown) => {
      conditions.push({ op: "eq", field, value });
      return chain;
    },
    gt: (field: string, value: unknown) => {
      conditions.push({ op: "gt", field, value });
      return chain;
    },
    gte: (field: string, value: unknown) => {
      conditions.push({ op: "gte", field, value });
      return chain;
    },
    lt: (field: string, value: unknown) => {
      conditions.push({ op: "lt", field, value });
      return chain;
    },
    lte: (field: string, value: unknown) => {
      conditions.push({ op: "lte", field, value });
      return chain;
    },
  };
  return chain;
}

type Condition = { op: string; field: string; value: unknown };

function matches(row: Row, conditions: Condition[]) {
  return conditions.every((condition) => {
    const left = row[condition.field] as number;
    if (condition.op === "eq") return row[condition.field] === condition.value;
    if (condition.op === "gt") return left > (condition.value as number);
    if (condition.op === "gte") return left >= (condition.value as number);
    if (condition.op === "lt") return left < (condition.value as number);
    if (condition.op === "lte") return left <= (condition.value as number);
    return false;
  });
}

function makeQuery(rows: Row[]) {
  return {
    collect: async () => [...rows],
    first: async () => rows[0] ?? null,
    take: async (count: number) => rows.slice(0, count),
    unique: async () => rows[0] ?? null,
    order: (direction?: string) =>
      makeQuery(direction === "desc" ? [...rows].reverse() : [...rows]),
    [Symbol.asyncIterator]: async function* () {
      for (const row of rows) yield row;
    },
  };
}

/**
 * An in-memory database. The lessons table returns rows in index order,
 * whatever order the fixture inserts them.
 */
function createDb(input: { lessons: Row[]; lessonVersions: Row[]; classLessons?: Row[] }) {
  const usedIndexes: string[] = [];
  const lessonsByIndexOrder = [...input.lessons].sort(
    (a, b) =>
      (a.unitNumber as number) - (b.unitNumber as number) ||
      (a.orderIndex as number) - (b.orderIndex as number),
  );
  const tables: Record<string, Row[]> = {
    lessons: lessonsByIndexOrder,
    lesson_versions: input.lessonVersions,
    class_lessons: input.classLessons ?? [],
  };

  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    normalizeId: (tableName: string, id: string) =>
      (tables[tableName] ?? []).some((row) => row._id === id) ? id : null,
    query: (tableName: string) => {
      const rows = tables[tableName] ?? [];
      return {
        withIndex: (
          indexName: string,
          configure: (chain: ReturnType<typeof makeRange>) => void,
        ) => {
          usedIndexes.push(indexName);
          const conditions: Condition[] = [];
          configure(makeRange(conditions));
          return makeQuery(rows.filter((row) => matches(row, conditions)));
        },
        collect: async () => [...rows],
        first: async () => rows[0] ?? null,
        take: async (count: number) => rows.slice(0, count),
        unique: async () => rows[0] ?? null,
        order: (direction?: string) =>
          makeQuery(direction === "desc" ? [...rows].reverse() : [...rows]),
        [Symbol.asyncIterator]: async function* () {
          for (const row of rows) yield row;
        },
      };
    },
  };

  return { db, usedIndexes };
}

function lesson(
  id: string,
  unitNumber: number,
  orderIndex: number,
  slug: string,
  title: string,
): Row {
  return { _id: id, slug, title, unitNumber, orderIndex };
}

function version(
  id: string,
  lessonId: string,
  versionNumber: number,
  status: string,
  title?: string,
): Row {
  return {
    _id: id,
    lessonId,
    version: versionNumber,
    status,
    ...(title === undefined ? {} : { title }),
  };
}

async function runNextLesson(db: unknown, args: NextLessonArgs): Promise<NextLessonResult> {
  expect(studentExports.getNextLesson).toBeDefined();
  const registered = studentExports.getNextLesson as {
    _handler: (ctx: { db: unknown }, args: NextLessonArgs) => Promise<NextLessonResult>;
  };
  return registered._handler({ db }, args);
}

describe("getNextLesson", () => {
  it("returns the next lesson in the same unit", async () => {
    const { db, usedIndexes } = createDb({
      // Inserted out of order. The index returns them in unit and order.
      lessons: [
        lesson("lessons:c", 1, 3, "module-1-lesson-3", "Lesson 1.3"),
        lesson("lessons:a", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
        lesson("lessons:b", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
      ],
      lessonVersions: [
        version("lv:a", "lessons:a", 1, "published"),
        version("lv:b", "lessons:b", 1, "published", "Quadratic Functions"),
        version("lv:c", "lessons:c", 1, "published"),
      ],
    });

    const result = await runNextLesson(db, { unitNumber: 1, orderIndex: 1 });

    expect(result).toEqual({
      unitNumber: 1,
      lessonNumber: 2,
      title: "Quadratic Functions",
      slug: "module-1-lesson-2",
    });
    expect(usedIndexes).toContain("by_unit_and_order");
  });

  it("returns the first lesson of the next unit after the last lesson of a unit", async () => {
    const { db } = createDb({
      lessons: [
        lesson("lessons:u2", 2, 1, "module-2-lesson-1", "Unit 2 start"),
        lesson("lessons:u1b", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
        lesson("lessons:u1a", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
      ],
      lessonVersions: [
        version("lv:u1a", "lessons:u1a", 1, "published"),
        version("lv:u1b", "lessons:u1b", 1, "published"),
        version("lv:u2", "lessons:u2", 1, "published"),
      ],
    });

    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 2 })).toEqual({
      unitNumber: 2,
      lessonNumber: 1,
      title: "Unit 2 start",
      slug: "module-2-lesson-1",
    });
  });

  it("does not select a lesson without a published version", async () => {
    const { db } = createDb({
      lessons: [
        lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
        lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
        lesson("lessons:3", 1, 3, "module-1-lesson-3", "Lesson 1.3"),
      ],
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "draft"),
        version("lv:3", "lessons:3", 1, "published"),
      ],
    });

    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 1 })).toEqual({
      unitNumber: 1,
      lessonNumber: 3,
      title: "Lesson 1.3",
      slug: "module-1-lesson-3",
    });
  });

  it("returns null after the last published lesson", async () => {
    const lessons = [
      lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
      lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
    ];
    const lessonVersions = [
      version("lv:1", "lessons:1", 1, "published"),
      version("lv:2", "lessons:2", 1, "published"),
    ];
    const { db } = createDb({ lessons, lessonVersions });

    // Positive control: the same database gives an earlier lesson.
    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 1 })).not.toBeNull();
    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 2 })).toBeNull();
  });

  it("ignores a later draft version for the title", async () => {
    const { db } = createDb({
      lessons: [
        lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
        lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
      ],
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "published", "Published title"),
        version("lv:3", "lessons:2", 2, "draft", "Draft title"),
      ],
    });

    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 1 })).toEqual({
      unitNumber: 1,
      lessonNumber: 2,
      title: "Published title",
      slug: "module-1-lesson-2",
    });
  });

  it("uses the lesson title when the published version has no title", async () => {
    const { db } = createDb({
      lessons: [
        lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
        lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson two"),
      ],
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "published"),
      ],
    });

    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 1 })).toEqual({
      unitNumber: 1,
      lessonNumber: 2,
      title: "Lesson two",
      slug: "module-1-lesson-2",
    });
  });

  it("never returns the current lesson", async () => {
    const lessons = [
      lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
      lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
    ];
    const { db: withPublishedNext } = createDb({
      lessons,
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "published"),
      ],
    });
    expect(await runNextLesson(withPublishedNext, { unitNumber: 1, orderIndex: 1 })).toEqual({
      unitNumber: 1,
      lessonNumber: 2,
      title: "Lesson 1.2",
      slug: "module-1-lesson-2",
    });

    const { db: withoutPublishedNext } = createDb({
      lessons,
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "draft"),
      ],
    });
    expect(await runNextLesson(withoutPublishedNext, { unitNumber: 1, orderIndex: 1 })).toBeNull();
  });

  it("keeps the order when a class assigns a later lesson", async () => {
    const { db } = createDb({
      lessons: [
        lesson("lessons:1", 1, 1, "module-1-lesson-1", "Lesson 1.1"),
        lesson("lessons:2", 1, 2, "module-1-lesson-2", "Lesson 1.2"),
        lesson("lessons:3", 1, 3, "module-1-lesson-3", "Lesson 1.3"),
      ],
      lessonVersions: [
        version("lv:1", "lessons:1", 1, "published"),
        version("lv:2", "lessons:2", 1, "published"),
        version("lv:3", "lessons:3", 1, "published"),
      ],
      classLessons: [{ _id: "class_lessons:1", classId: "classes:1", lessonId: "lessons:3" }],
    });

    expect(await runNextLesson(db, { unitNumber: 1, orderIndex: 1 })).toEqual({
      unitNumber: 1,
      lessonNumber: 2,
      title: "Lesson 1.2",
      slug: "module-1-lesson-2",
    });
  });

  it("is registered as an internal query", () => {
    const registered = studentExports.getNextLesson as { isInternal?: boolean } | undefined;
    expect(registered?.isInternal).toBe(true);
  });
});
