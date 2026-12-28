import { describe, it, expect, vi } from "vitest";
import { getStandardsCoverage } from "@/convex/teacher";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import {
  assignLessonToClassHandler,
  assignModuleToClassHandler,
  unassignLessonFromClassHandler,
  getTeacherClassesWithLessonsHandler,
  getAvailableLessonsHandler,
} from "@/convex/teacher/lessonAssignment";
import type { QueryCtx, MutationCtx } from "@/convex/_generated/server";

function makeQueryMockCtx(
  overrides: {
    profiles?: Array<{
      _id: Id<"profiles">;
      username: string;
      displayName?: string;
      metadata?: { isDeactivated: boolean };
      role: "student" | "teacher" | "admin";
      organizationId: Id<"organizations">;
    }>;
    classes?: Array<{
      courseKey?: string;
      _id: Id<"classes">;
      name: string;
      teacherId: Id<"profiles">;
      archived?: boolean;
      startUnit?: number;
      createdAt: number;
      updatedAt: number;
    }>;
    lessons?: Array<{
      courseKey?: string;
      _id: Id<"lessons">;
      title: string;
      slug: string;
      unitNumber: number;
      orderIndex: number;
      metadata?: { authoringTeacherId: Id<"profiles"> };
      createdAt: number;
      updatedAt: number;
    }>;
    versions?: Array<Pick<Doc<"lesson_versions">, "lessonId" | "version" | "status" | "title">>;
    classLessons?: Array<{
      _id: Id<"class_lessons">;
      classId: Id<"classes">;
      lessonId: Id<"lessons">;
      assignedAt: number;
      createdAt: number;
    }>;
  } = {},
) {
  const { profiles = [], classes = [], lessons = [], versions = [], classLessons = [] } = overrides;

  const mockCtx = {
    db: {
      get: vi.fn().mockImplementation((table: string, id: Id<any>) => {
        if (id === undefined) return Promise.resolve(profiles.find((p) => p._id === table) ?? null);
        if (table === "profiles") {
          return Promise.resolve(profiles.find((p) => p._id === id) ?? null);
        }
        if (table === "classes") {
          return Promise.resolve(classes.find((c) => c._id === id) ?? null);
        }
        if (table === "lessons") {
          return Promise.resolve(lessons.find((l) => l._id === id) ?? null);
        }
        return Promise.resolve(null);
      }),
      query: vi.fn().mockImplementation((table: string) => {
        if (table === "classes") {
          return {
            withIndex: vi.fn().mockImplementation((indexName: string, fn: (q: any) => any) => {
              if (indexName === "by_teacher") {
                const mockQ = { eq: vi.fn() };
                fn(mockQ);
                return {
                  collect: vi
                    .fn()
                    .mockResolvedValue(
                      classes.filter((c) => c.teacherId === mockQ.eq.mock.calls[0]?.[1]),
                    ),
                };
              }
              return {
                withIndex: vi.fn().mockReturnThis(),
                collect: vi.fn().mockResolvedValue([]),
              };
            }),
          };
        }
        if (
          table === "lessons" ||
          table === "lesson_standards" ||
          table === "competency_standards"
        ) {
          const rows: Record<string, unknown>[] =
            table === "lessons"
              ? lessons
              : table === "lesson_standards"
                ? versions.map((_, index) => ({
                    lessonVersionId: index,
                    standardId: "standard",
                    isPrimary: index === 1,
                  }))
                : [
                    { _id: "standard", isActive: true },
                    { _id: "inactive", isActive: false },
                    { _id: "unmapped", isActive: true },
                  ];
          return {
            collect: async () => rows,
            withIndex(_name: string, range?: (q: unknown) => void) {
              const eq = vi.fn();
              range?.({ eq });
              const [field, value] = eq.mock.calls[0] ?? [];
              const selected = rows.filter((row) => !field || row[field] === value);
              return {
                collect: async () => selected,
                async *[Symbol.asyncIterator]() {
                  yield* selected;
                },
              };
            },
          };
        }
        if (table === "lesson_versions") {
          return {
            collect: async () => versions.map((v, _id) => ({ ...v, _id })),
            withIndex(index: string, range: (q: unknown) => void) {
              const eq = vi.fn();
              range({ eq });
              const id = eq.mock.calls[0][1];
              const matches = versions
                .map((v, _id) => ({ ...v, _id }))
                .filter((v) => v.lessonId === id);
              if (index === "by_lesson_and_version") matches.sort((a, b) => a.version - b.version);
              return {
                order() {
                  matches.reverse();
                  return this;
                },
                filter(predicate: (q: unknown) => unknown) {
                  const keep = predicate({
                    field: (field: string) => field,
                    eq: (field: "status", value: string) => (row: (typeof matches)[number]) =>
                      row[field] === value,
                  }) as (row: (typeof matches)[number]) => boolean;
                  return { first: async () => matches.find(keep) ?? null };
                },
                first: async () => matches[0] ?? null,
              };
            },
          };
        }
        if (table === "class_lessons") {
          return {
            withIndex: vi.fn().mockImplementation((indexName: string, fn: (q: any) => any) => {
              let capturedClassId: Id<"classes"> | null = null;
              let capturedLessonId: Id<"lessons"> | null = null;
              const mockQ = {
                eq: vi.fn().mockImplementation((field: string, value: unknown) => {
                  if (field === "classId") capturedClassId = value as Id<"classes">;
                  if (field === "lessonId") capturedLessonId = value as Id<"lessons">;
                  return mockQ;
                }),
              };
              fn(mockQ);
              if (indexName === "by_class_and_lesson" && capturedClassId && capturedLessonId) {
                return {
                  first: vi
                    .fn()
                    .mockResolvedValue(
                      classLessons.find(
                        (cl) => cl.classId === capturedClassId && cl.lessonId === capturedLessonId,
                      ) ?? null,
                    ),
                  collect: vi
                    .fn()
                    .mockResolvedValue(
                      classLessons.filter(
                        (cl) => cl.classId === capturedClassId && cl.lessonId === capturedLessonId,
                      ),
                    ),
                };
              }
              if (indexName === "by_class_and_lesson" && capturedClassId) {
                return {
                  first: vi
                    .fn()
                    .mockResolvedValue(
                      classLessons.find((cl) => cl.classId === capturedClassId) ?? null,
                    ),
                  collect: vi
                    .fn()
                    .mockResolvedValue(classLessons.filter((cl) => cl.classId === capturedClassId)),
                };
              }
              return {
                first: vi.fn().mockResolvedValue(null),
                collect: vi.fn().mockResolvedValue([]),
              };
            }),
          };
        }
        return { withIndex: vi.fn().mockReturnThis(), collect: vi.fn().mockResolvedValue([]) };
      }),
    },
  } as unknown as QueryCtx;

  return mockCtx;
}

function makeMutationMockCtx(overrides: Parameters<typeof makeQueryMockCtx>[0] = {}) {
  let nextId = 1;
  const insertCalls: any[] = [];
  const deleteCalls: Id<"class_lessons">[] = [];
  const mockCtx = {
    db: {
      ...makeQueryMockCtx(overrides).db,
      insert: vi.fn().mockImplementation((table: string, doc: any) => {
        const newDoc = { ...doc, _id: `class_lesson_${nextId++}` as Id<"class_lessons"> };
        insertCalls.push(newDoc);
        return Promise.resolve(newDoc._id);
      }),
      delete: vi.fn().mockImplementation((id: Id<"class_lessons">) => {
        deleteCalls.push(id);
        return Promise.resolve();
      }),
    },
  } as unknown as MutationCtx;

  return { mockCtx, insertCalls, deleteCalls };
}

describe("getTeacherClassesWithLessons", () => {
  it("returns empty array for non-teacher", async () => {
    const ctx = makeQueryMockCtx({
      profiles: [
        {
          _id: "profile1" as Id<"profiles">,
          username: "student1",
          role: "student",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
    });

    const result = await getTeacherClassesWithLessonsHandler(ctx, {
      userId: "profile1" as Id<"profiles">,
    });

    expect(result).toEqual([]);
  });

  it("returns classes with assigned lessons for teacher", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const ctx = makeQueryMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [
        {
          _id: "cl1" as Id<"class_lessons">,
          classId,
          lessonId,
          assignedAt: Date.now(),
          createdAt: Date.now(),
        },
      ],
    });

    const result = await getTeacherClassesWithLessonsHandler(ctx, { userId: teacherId });

    expect(result).toHaveLength(1);
    expect(result[0].classId).toBe(classId);
    expect(result[0].className).toBe("Period 1");
    expect(result[0].assignedLessonIds).toContain(lessonId);
  });

  it("excludes archived classes", async () => {
    const teacherId = "teacher1" as Id<"profiles">;

    const ctx = makeQueryMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: "class1" as Id<"classes">,
          name: "Active Class",
          teacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          _id: "class2" as Id<"classes">,
          name: "Archived Class",
          teacherId,
          archived: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
    });

    const result = await getTeacherClassesWithLessonsHandler(ctx, { userId: teacherId });

    expect(result).toHaveLength(1);
    expect(result[0].className).toBe("Active Class");
  });
});

const owner = "owner" as Id<"profiles">;
const other = "other" as Id<"profiles">;
const targetClass = "class" as Id<"classes">;
const account = {
  _id: owner,
  username: "owner",
  role: "teacher" as const,
  organizationId: "org" as Id<"organizations">,
};
const ownedClass = {
  _id: targetClass,
  name: "Period 3",
  teacherId: owner,
  archived: false,
  createdAt: 0,
  updatedAt: 0,
};
function lesson(index: number, author?: Id<"profiles">) {
  return {
    _id: ("lesson" + index) as Id<"lessons">,
    title: "Lesson " + index,
    slug: "lesson-" + index,
    unitNumber: 1,
    orderIndex: index,
    createdAt: 0,
    updatedAt: 0,
    metadata: author ? { authoringTeacherId: author } : undefined,
  };
}
const catalog = {
  profiles: [account],
  classes: [ownedClass],
  lessons: [
    lesson(1),
    lesson(2),
    lesson(3),
    lesson(4, owner),
    lesson(5, other),
    lesson(6, owner),
    lesson(7),
  ],
  versions: [
    { lessonId: lesson(1)._id, version: 1, status: "published", title: "First" },
    { lessonId: lesson(1)._id, version: 2, status: "published", title: "Current" },
    { lessonId: lesson(1)._id, version: 3, status: "draft", title: "Pending" },
    { lessonId: lesson(2)._id, version: 1, status: "draft" },
    { lessonId: lesson(3)._id, version: 1, status: "archived" },
    { lessonId: lesson(4)._id, version: 1, status: "published" },
    { lessonId: lesson(5)._id, version: 1, status: "published" },
    { lessonId: lesson(6)._id, version: 1, status: "published" },
    { lessonId: lesson(6)._id, version: 2, status: "review" },
  ],
} satisfies Parameters<typeof makeQueryMockCtx>[0];

it.each([null, targetClass])(
  "limits assigned titles to the selected class and permitted authors (%s)",
  async (titlesForClassId) => {
    const ctx = makeQueryMockCtx({
      ...catalog,
      classes: [ownedClass, { ...ownedClass, _id: "second" as Id<"classes"> }],
      classLessons: [3, 5, 6, 99].map((n) => ({
        _id: String(n) as Id<"class_lessons">,
        classId: targetClass,
        lessonId: lesson(n)._id,
        assignedAt: 1,
        createdAt: 1,
      })),
    });
    const rows = await getTeacherClassesWithLessonsHandler(ctx, {
      userId: owner,
      titlesForClassId,
    });
    expect(rows[0].assignedLessonTitles).toEqual({ lesson3: "Lesson 3", lesson6: "Lesson 6" });
    expect(rows[1].assignedLessonTitles).toBeUndefined();
  },
);

it("denies the catalog, coverage and class changes to a deactivated teacher", async () => {
  const data = { ...catalog, profiles: [{ ...account, metadata: { isDeactivated: true } }] };
  const ctx = makeQueryMockCtx(data);
  expect(await Reflect.get(getStandardsCoverage, "_handler")(ctx, { userId: owner })).toBeNull();
  expect(await getTeacherClassesWithLessonsHandler(ctx, { userId: owner })).toEqual([]);
  expect(await getAvailableLessonsHandler(ctx, { userId: owner })).toEqual([]);
  const { mockCtx, insertCalls, deleteCalls } = makeMutationMockCtx(data);
  const args = { userId: owner, classId: targetClass, lessonId: lesson(1)._id };
  await expect(assignLessonToClassHandler(mockCtx, args)).rejects.toThrow(/Unauthorized/);
  await expect(unassignLessonFromClassHandler(mockCtx, args)).rejects.toThrow(/Unauthorized/);
  expect([...insertCalls, ...deleteCalls]).toEqual([]);
});

describe("module coverage", () => {
  const coverage = (role: "teacher" | "admin" | "student") => {
    const ctx = makeQueryMockCtx({
      ...catalog,
      profiles: [{ ...account, role }],
      lessons: [...catalog.lessons, { ...lesson(8), unitNumber: 2 }],
      versions: [...catalog.versions, { lessonId: lesson(8)._id, version: 1, status: "published" }],
    });
    return Reflect.get(getStandardsCoverage, "_handler")(ctx, { userId: owner, unitNumber: 1 });
  };
  it.each(["teacher", "admin"] as const)(
    "uses only the current available edition in the selected module for a %s",
    async (role) => {
      expect(await coverage(role)).toMatchObject({
        lessons: [
          { id: "lesson1", title: "Current" },
          { id: "lesson4", title: "Lesson 4" },
        ],
        standards: [
          {
            standardId: "standard",
            lessons: [
              { lessonId: "lesson1", lessonTitle: "Current", isPrimary: true },
              { lessonId: "lesson4", lessonTitle: "Lesson 4", isPrimary: false },
            ],
          },
          { standardId: "unmapped", lessons: [] },
        ],
      });
    },
  );
  it("does not show teacher coverage to a student", async () => {
    expect(await coverage("student")).toBeNull();
  });
});

describe("getAvailableLessons", () => {
  it("lists each published lesson once and keeps authored lessons with the owner", async () => {
    const result = await getAvailableLessonsHandler(makeQueryMockCtx(catalog), { userId: owner });
    expect(result.map((item) => [item.lessonId, item.title])).toEqual([
      [lesson(1)._id, "Current"],
      [lesson(4)._id, "Lesson 4"],
    ]);
  });

  it("does not return the catalog to a student", async () => {
    const ctx = makeQueryMockCtx({ ...catalog, profiles: [{ ...account, role: "student" }] });
    expect(await getAvailableLessonsHandler(ctx, { userId: owner })).toEqual([]);
  });
});

describe("assignLessonToClass", () => {
  it.each([1, 4])(
    "assigns published lesson %i to an active class owned by the teacher",
    async (n) => {
      const { mockCtx, insertCalls } = makeMutationMockCtx(catalog);
      const lessonId = lesson(n)._id;
      const result = await assignLessonToClassHandler(mockCtx, {
        userId: owner,
        classId: targetClass,
        lessonId,
      });
      expect(result).toEqual({ success: true, alreadyExists: false });
      expect(insertCalls).toMatchObject([{ classId: targetClass, lessonId }]);
    },
  );

  it.each([2, 3, 5, 6, 7, 8])(
    "rejects unavailable lesson %i even on direct submission",
    async (n) => {
      const { mockCtx, insertCalls } = makeMutationMockCtx(catalog);
      await expect(
        assignLessonToClassHandler(mockCtx, {
          userId: owner,
          classId: targetClass,
          lessonId: lesson(n)._id,
        }),
      ).rejects.toThrow(/available|published/);
      expect(insertCalls).toHaveLength(0);
    },
  );

  it("rejects new assignments if the class was archived after loading", async () => {
    const { mockCtx, insertCalls } = makeMutationMockCtx({
      ...catalog,
      classes: [{ ...ownedClass, archived: true }],
    });
    await expect(
      assignLessonToClassHandler(mockCtx, {
        userId: owner,
        classId: targetClass,
        lessonId: lesson(1)._id,
      }),
    ).rejects.toThrow();
    expect(insertCalls).toHaveLength(0);
  });

  it("returns alreadyExists true when assignment exists", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const { mockCtx } = makeMutationMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [
        {
          _id: "existing" as Id<"class_lessons">,
          classId,
          lessonId,
          assignedAt: Date.now(),
          createdAt: Date.now(),
        },
      ],
    });

    const result = await assignLessonToClassHandler(mockCtx, {
      userId: teacherId,
      classId,
      lessonId,
    });

    expect(result.success).toBe(true);
    expect(result.alreadyExists).toBe(true);
  });

  it("throws error when teacher does not own class", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const otherTeacherId = "teacher2" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const { mockCtx } = makeMutationMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
        {
          _id: otherTeacherId,
          username: "teacher2",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId: otherTeacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [],
    });

    await expect(
      assignLessonToClassHandler(mockCtx, {
        userId: teacherId,
        classId,
        lessonId,
      }),
    ).rejects.toThrow("Unauthorized");
  });
});

describe("unassignLessonFromClass", () => {
  it("removes an existing assignment even if the lesson is no longer published", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const { mockCtx, deleteCalls } = makeMutationMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [
        {
          _id: "cl1" as Id<"class_lessons">,
          classId,
          lessonId,
          assignedAt: Date.now(),
          createdAt: Date.now(),
        },
      ],
    });

    const result = await unassignLessonFromClassHandler(mockCtx, {
      userId: teacherId,
      classId,
      lessonId,
    });

    expect(result.success).toBe(true);
    expect(result.wasDeleted).toBe(true);
    expect(deleteCalls).toHaveLength(1);
  });

  it("returns wasDeleted false when no assignment exists", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const { mockCtx, deleteCalls } = makeMutationMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [],
    });

    const result = await unassignLessonFromClassHandler(mockCtx, {
      userId: teacherId,
      classId,
      lessonId,
    });

    expect(result.success).toBe(true);
    expect(result.wasDeleted).toBe(false);
    expect(deleteCalls).toHaveLength(0);
  });

  it("throws error when teacher does not own class", async () => {
    const teacherId = "teacher1" as Id<"profiles">;
    const otherTeacherId = "teacher2" as Id<"profiles">;
    const classId = "class1" as Id<"classes">;
    const lessonId = "lesson1" as Id<"lessons">;

    const { mockCtx } = makeMutationMockCtx({
      profiles: [
        {
          _id: teacherId,
          username: "teacher1",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
        {
          _id: otherTeacherId,
          username: "teacher2",
          role: "teacher",
          organizationId: "org1" as Id<"organizations">,
        },
      ],
      classes: [
        {
          _id: classId,
          name: "Period 1",
          teacherId: otherTeacherId,
          archived: false,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ],
      classLessons: [],
    });

    await expect(
      unassignLessonFromClassHandler(mockCtx, {
        userId: teacherId,
        classId,
        lessonId,
      }),
    ).rejects.toThrow("Unauthorized");
  });
});

describe("teacher course boundaries", () => {
  const im2 = { ...lesson(8), courseKey: "im2", slug: lesson(1).slug };
  const second = { ...ownedClass, _id: "second" as Id<"classes">, courseKey: "im2" };
  const data = {
    ...catalog,
    classes: [ownedClass, second],
    lessons: [...catalog.lessons, im2],
    versions: [
      ...catalog.versions,
      { lessonId: im2._id, version: 1, status: "published" as const },
    ],
    classLessons: [lesson(1), im2].map(({ _id }, n) => ({
      _id: String(n) as Id<"class_lessons">,
      classId: second._id,
      lessonId: _id,
      assignedAt: 1,
      createdAt: 1,
    })),
  };
  it("lists all owned courses for class navigation only on request", async () => {
    const ctx = makeQueryMockCtx(data);
    expect(
      await getTeacherClassesWithLessonsHandler(ctx, { userId: owner, allCourses: true }),
    ).toMatchObject([
      { classId: targetClass, courseKey: "im3", assignedLessonIds: [] },
      { classId: second._id, courseKey: "im2", assignedLessonIds: [im2._id] },
    ]);
    expect(
      await getTeacherClassesWithLessonsHandler(ctx, {
        userId: owner,
        allCourses: true,
        courseKey: "im2",
      }),
    ).toMatchObject([{ classId: second._id, courseKey: "im2" }]);
  });
  it("shows only the selected catalog, roster and authorized titles", async () => {
    const ctx = makeQueryMockCtx(data);
    const args = { userId: owner, courseKey: "im2", titlesForClassId: null };
    expect(await getTeacherClassesWithLessonsHandler(ctx, args)).toMatchObject([
      {
        classId: second._id,
        assignedLessonIds: [im2._id],
        assignedLessonTitles: { lesson8: "Lesson 8" },
      },
    ]);
    expect(await getTeacherClassesWithLessonsHandler(ctx, { userId: owner })).toMatchObject([
      { classId: targetClass },
    ]);
    expect(await getAvailableLessonsHandler(ctx, args)).toMatchObject([{ lessonId: im2._id }]);
    expect(await getAvailableLessonsHandler(ctx, { ...args, courseKey: "unknown" })).toEqual([]);
    expect(await Reflect.get(getStandardsCoverage, "_handler")(ctx, args)).toMatchObject({
      lessons: [{ id: im2._id }],
      standards: [{ standardId: "standard", lessons: [{ lessonId: im2._id }] }],
    });
  });
  it("assigns a new lesson to a class in the same course", async () => {
    const { mockCtx, insertCalls } = makeMutationMockCtx({ ...data, classLessons: [] });
    await expect(
      assignLessonToClassHandler(mockCtx, {
        userId: owner,
        courseKey: "im2",
        lessonId: im2._id,
        classId: second._id,
      }),
    ).resolves.toEqual({ success: true, alreadyExists: false });
    expect(insertCalls).toHaveLength(1);
  });
  it("returns the class start only when the teacher selected one", async () => {
    const { mockCtx } = makeMutationMockCtx({
      ...data,
      classes: [{ ...second, startUnit: 6 }],
    });
    const read = { userId: owner, courseKey: "im2" };
    await expect(getTeacherClassesWithLessonsHandler(mockCtx, read)).resolves.toMatchObject([
      { classId: second._id, startUnit: 6 },
    ]);
    const plain = await getTeacherClassesWithLessonsHandler(
      makeMutationMockCtx({ ...data, classes: [second] }).mockCtx,
      read,
    );
    expect(plain[0]).not.toHaveProperty("startUnit");
  });
  it("assigns the published lessons of one module and keeps earlier assignments", async () => {
    const module6 = [11, 12, 13].map((n) => ({ ...lesson(n), courseKey: "im2", unitNumber: 6 }));
    const { mockCtx, insertCalls, deleteCalls } = makeMutationMockCtx({
      ...data,
      lessons: [...data.lessons, ...module6],
      versions: [
        ...data.versions,
        ...module6.map(({ _id }, n) => ({
          lessonId: _id,
          version: 1,
          status: n === 2 ? ("draft" as const) : ("published" as const),
        })),
      ],
      classLessons: [
        {
          _id: "kept" as Id<"class_lessons">,
          classId: second._id,
          lessonId: module6[0]._id,
          assignedAt: 1,
          createdAt: 1,
        },
      ],
    });
    const args = { userId: owner, courseKey: "im2", classId: second._id, unitNumber: 6 };
    await expect(assignModuleToClassHandler(mockCtx, args)).resolves.toEqual({
      success: true,
      added: 1,
    });
    expect(insertCalls.map((row) => row.lessonId)).toEqual([module6[1]._id]);
    expect(deleteCalls).toEqual([]);
    await expect(
      assignModuleToClassHandler(mockCtx, { ...args, classId: targetClass }),
    ).rejects.toThrow("Unauthorized");
    await expect(assignModuleToClassHandler(mockCtx, { ...args, unitNumber: 7 })).rejects.toThrow(
      "not available",
    );
    expect(insertCalls).toHaveLength(1);
  });
  it("rejects mixed course IDs before reusing or changing an assignment", async () => {
    const { mockCtx, insertCalls, deleteCalls } = makeMutationMockCtx(data);
    const foreign = {
      userId: owner,
      courseKey: "im2",
      classId: second._id,
      lessonId: lesson(1)._id,
    };
    await expect(assignLessonToClassHandler(mockCtx, foreign)).rejects.toThrow();
    await expect(unassignLessonFromClassHandler(mockCtx, foreign)).rejects.toThrow();
    await expect(
      assignLessonToClassHandler(mockCtx, { ...foreign, classId: targetClass, lessonId: im2._id }),
    ).rejects.toThrow();
    await expect(
      assignLessonToClassHandler(mockCtx, { ...foreign, lessonId: im2._id }),
    ).resolves.toMatchObject({ alreadyExists: true });
    expect(insertCalls).toEqual([]);
    expect(deleteCalls).toEqual([]);
  });
});
