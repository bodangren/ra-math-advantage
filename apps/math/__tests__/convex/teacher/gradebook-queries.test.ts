import { AUTHORED_LESSON_EXAMPLES, authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import exerciseSkills from "@/curriculum/im3/exercise-skills.json";
import { currentSkillId, getSkill } from "@/lib/mastery/graph";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { describe, it, expect, vi } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import {
  getTeacherCourseOverviewDataHandler,
  recordCompetency,
  getTeacherGradebookDataHandler,
  getSubmissionDetailHandler,
  getTeacherCompetencyHeatmapDataHandler,
  getTeacherStudentCompetencyDetailHandler,
  getLessonErrorSummary,
  getTeacherLessonMonitoringData,
} from "@/convex/teacher";

const callGetLessonErrorSummary = (
  getLessonErrorSummary as unknown as {
    _handler(
      ctx: QueryCtx,
      args: {
        userId: Id<"profiles">;
        lessonId: Id<"lessons">;
        classId?: string;
        q?: string;
        now?: number;
      },
    ): Promise<unknown>;
  }
)._handler;

// ---------------------------------------------------------------------------
// Mock DB factory
// ---------------------------------------------------------------------------

function createMockDb(documents: Record<string, Record<string, unknown>[]>) {
  const tables: Record<string, Record<string, unknown>[]> = JSON.parse(
    JSON.stringify({
      classes: [{ _id: "period", teacherId: mockTeacherId, name: "Period 1", archived: false }],
      class_enrollments: [mockStudentId, mockOtherStudentId].map((studentId) => ({
        classId: "period",
        studentId,
        status: "active",
        enrolledAt: 1,
      })),
      ...documents,
    }),
  );

  function makeQuery(table: string) {
    let data = tables[table] || [];

    return {
      collect: () => Promise.resolve([...data]),
      take: (n: number) => Promise.resolve(data.slice(0, n)),
      withIndex: (
        _index: string,
        builder: (q: {
          eq: (field: string, value: unknown) => { eq: (field: string, value: unknown) => unknown };
        }) => unknown,
      ) => {
        let filtered = [...data];
        const eqChain = {
          gt: (field: string, value: number) => {
            filtered = filtered.filter((d) => Number(d[field]) > value);
            return eqChain;
          },
          eq: (field: string, value: unknown) => {
            filtered = filtered.filter((d) => d[field] === value);
            return eqChain;
          },
        };
        builder(eqChain);
        data = filtered;
        return {
          async *[Symbol.asyncIterator]() {
            yield* data;
          },
          unique: () => Promise.resolve(data[0] ?? null),
          collect: () => Promise.resolve([...data]),
          take: (n: number) => Promise.resolve(data.slice(0, n)),
          order: (direction: "asc" | "desc") => {
            if (_index === "by_lesson_and_version")
              data.sort((a, b) => Number(a.version) - Number(b.version));
            const ordered = direction === "desc" ? [...data].reverse() : [...data];
            return {
              first: async () => ordered[0] ?? null,
              take: async (n: number) => ordered.slice(0, n),
              paginate: async ({
                cursor,
                numItems,
              }: {
                cursor: string | null;
                numItems: number;
              }) => {
                const start = Number(cursor ?? 0);
                const end = start + numItems;
                return {
                  page: ordered.slice(start, end),
                  continueCursor: String(end),
                  isDone: end >= ordered.length,
                };
              },
              filter: (
                predicate: (q: {
                  field: (name: string) => string;
                  eq: (name: string, value: unknown) => (doc: Record<string, unknown>) => boolean;
                  neq: (name: string, value: unknown) => (doc: Record<string, unknown>) => boolean;
                }) => (doc: Record<string, unknown>) => boolean,
              ) => ({
                first: async () =>
                  ordered.find(
                    predicate({
                      field: (name) => name,
                      eq: (name, value) => (doc) => doc[name] === value,
                      neq: (name, value) => (doc) => {
                        const submission = doc.submissionData as { status?: string };
                        expect(name).toBe("submissionData.status");
                        return submission.status !== value;
                      },
                    }),
                  ) ?? null,
              }),
            };
          },
          filter: (
            filterBuilder: (q: {
              eq: (accessor: unknown, value: unknown) => (doc: Record<string, unknown>) => boolean;
              field: (name: string) => (doc: Record<string, unknown>) => unknown;
              or: (
                ...exprs: Array<(doc: Record<string, unknown>) => boolean>
              ) => (doc: Record<string, unknown>) => boolean;
            }) => unknown,
          ) => {
            let filterData = [...data];

            const eq = (accessor: unknown, value: unknown) => {
              if (
                typeof accessor === "function" &&
                (accessor as unknown as { _fieldName?: string })._fieldName
              ) {
                const fieldName = (accessor as unknown as { _fieldName: string })._fieldName;
                return (doc: Record<string, unknown>) => doc[fieldName] === value;
              }
              return () => true;
            };

            const field = (name: string) => {
              const fn = (doc: Record<string, unknown>) => doc[name];
              (fn as unknown as { _fieldName: string })._fieldName = name;
              return fn;
            };

            const or = (...exprs: Array<(doc: Record<string, unknown>) => boolean>) => {
              return (doc: Record<string, unknown>) => exprs.some((e) => e(doc));
            };

            const result = filterBuilder({ eq, field, or });
            if (typeof result === "function") {
              filterData = filterData.filter(result as (doc: Record<string, unknown>) => boolean);
            }

            data = filterData;
            return {
              collect: () => Promise.resolve([...data]),
              take: (n: number) => Promise.resolve(data.slice(0, n)),
            };
          },
        };
      },
      filter: (
        filterBuilder: (q: {
          eq: (accessor: unknown, value: unknown) => (doc: Record<string, unknown>) => boolean;
          field: (name: string) => (doc: Record<string, unknown>) => unknown;
          or: (
            ...exprs: Array<(doc: Record<string, unknown>) => boolean>
          ) => (doc: Record<string, unknown>) => boolean;
        }) => unknown,
      ) => {
        let filterData = [...data];

        const eq = (accessor: unknown, value: unknown) => {
          if (
            typeof accessor === "function" &&
            (accessor as unknown as { _fieldName?: string })._fieldName
          ) {
            const fieldName = (accessor as unknown as { _fieldName: string })._fieldName;
            return (doc: Record<string, unknown>) => doc[fieldName] === value;
          }
          return () => true;
        };

        const field = (name: string) => {
          const fn = (doc: Record<string, unknown>) => doc[name];
          (fn as unknown as { _fieldName: string })._fieldName = name;
          return fn;
        };

        const or = (...exprs: Array<(doc: Record<string, unknown>) => boolean>) => {
          return (doc: Record<string, unknown>) => exprs.some((e) => e(doc));
        };

        const result = filterBuilder({ eq, field, or });
        if (typeof result === "function") {
          filterData = filterData.filter(result as (doc: Record<string, unknown>) => boolean);
        }

        data = filterData;
        return {
          collect: () => Promise.resolve([...data]),
          take: (n: number) => Promise.resolve(data.slice(0, n)),
        };
      },
    };
  }

  return {
    query: vi.fn((table: string) => makeQuery(table)),
    insert: vi.fn(async (table: string, row: object) => {
      const rows = (tables[table] ??= []);
      const _id = table + rows.length;
      rows.push({ _id, ...row });
      return _id;
    }),
    patch: vi.fn(async (id: string, changes: object) => {
      const row = Object.values(tables)
        .flat()
        .find((r) => r._id === id);
      if (!row) throw new Error("Missing row");
      Object.assign(row, changes);
    }),
    normalizeId: vi.fn((_table: string, id: string) => id),
    get: vi.fn((id: string) => {
      for (const table of Object.keys(tables)) {
        const found = tables[table].find((d) => d._id === id);
        if (found) return Promise.resolve(found);
      }
      return Promise.resolve(null);
    }),
  };
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const mockOrgId = "org1" as Id<"organizations">;
const mockTeacherId = "teacher1" as Id<"profiles">;
const mockStudentId = "student1" as Id<"profiles">;
const mockOtherStudentId = "student2" as Id<"profiles">;
const mockLessonId = "lesson1" as Id<"lessons">;
const mockLessonVersionId = "lv1" as Id<"lesson_versions">;
const mockPhaseVersionId = "pv1" as Id<"phase_versions">;
const mockStandardId = "std1" as Id<"competency_standards">;
const mockActivityId = "act1" as Id<"activities">;

const teacherProfile = {
  _id: mockTeacherId,
  _creationTime: 1000,
  organizationId: mockOrgId,
  username: "teacher1",
  role: "teacher",
  displayName: "Teacher One",
  createdAt: 1000,
  updatedAt: 1000,
};

const studentProfile = {
  _id: mockStudentId,
  _creationTime: 1000,
  organizationId: mockOrgId,
  username: "student1",
  role: "student",
  displayName: "Student One",
  createdAt: 1000,
  updatedAt: 1000,
};

const otherStudentProfile = {
  _id: mockOtherStudentId,
  _creationTime: 1000,
  organizationId: mockOrgId,
  username: "student2",
  role: "student",
  displayName: "Student Two",
  createdAt: 1000,
  updatedAt: 1000,
};

it("excludes automatic fixed lesson scores from all three standard reports and keeps other decisions", async () => {
  const standards = ["held", "teacher", "unknown", "ordinary"].map((_id) => ({
    _id,
    code: _id,
    description: _id,
    isActive: true,
  }));
  const db = createMockDb({
    profiles: [teacherProfile, studentProfile, otherStudentProfile],
    lessons: [{ _id: mockLessonId, unitNumber: 1, orderIndex: 1, title: "Lesson 1" }],
    lesson_versions: [
      { _id: mockLessonVersionId, lessonId: mockLessonId, version: 1, status: "published" },
    ],
    lesson_standards: standards.map(({ _id }) => ({
      lessonVersionId: mockLessonVersionId,
      standardId: _id,
      isPrimary: true,
    })),
    competency_standards: standards,
    activities: [
      { _id: "act-fixed", componentKey: "lesson-1-1-practice" },
      { _id: "act-other", componentKey: "lesson-1-1-practice" },
      { _id: "act-quiz", componentKey: "fill-in-the-blank" },
    ],
    student_competency: [
      ...[mockStudentId, mockOtherStudentId].map((studentId) => ({
        studentId,
        standardId: "held",
        masteryLevel: 100,
        evidenceActivityId: "act-fixed",
        updatedBy: studentId,
      })),
      {
        studentId: mockStudentId,
        standardId: "teacher",
        masteryLevel: 60,
        evidenceActivityId: "act-fixed",
        updatedBy: mockTeacherId,
      },
      {
        studentId: mockStudentId,
        standardId: "unknown",
        masteryLevel: 70,
        evidenceActivityId: "act-other",
      },
      {
        studentId: mockStudentId,
        standardId: "ordinary",
        masteryLevel: 80,
        evidenceActivityId: "act-quiz",
        updatedBy: mockStudentId,
      },
    ],
  });
  const ctx = { db } as unknown as QueryCtx;
  const args = { userId: mockTeacherId };
  const overview = await getTeacherCourseOverviewDataHandler(ctx, args);
  const heatmap = await getTeacherCompetencyHeatmapDataHandler(ctx, args);
  const detail = await getTeacherStudentCompetencyDetailHandler(ctx, {
    ...args,
    studentId: mockStudentId,
  });

  expect(overview?.rows.map((row) => row.cells[0].avgMastery)).toEqual([70, null]);
  const scores = [null, 60, 70, 80];
  expect(heatmap?.rows.map((row) => row.cells.map((cell) => cell.masteryLevel))).toEqual([
    scores,
    [null, null, null, null],
  ]);
  expect(detail?.competencies.map((row) => row.masteryLevel)).toEqual(scores);
  const reads = db.get.mock.calls.flatMap(([id]) => (id.startsWith("act-") ? [id] : []));
  expect(reads.sort()).toEqual([
    "act-fixed",
    "act-fixed",
    "act-fixed",
    "act-quiz",
    "act-quiz",
    "act-quiz",
  ]);
});

// ---------------------------------------------------------------------------
// getTeacherCourseOverviewDataHandler
// ---------------------------------------------------------------------------

describe("getTeacherCourseOverviewDataHandler", () => {
  it("returns null for unauthorized user", async () => {
    const mockDb = createMockDb({
      profiles: [
        { _id: "bad", role: "student", organizationId: mockOrgId } as unknown as Record<
          string,
          unknown
        >,
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCourseOverviewDataHandler(ctx, {
      userId: "bad" as Id<"profiles">,
    });
    expect(result).toBeNull();
  });

  it("returns empty rows and units when no lessons exist", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCourseOverviewDataHandler(ctx, { userId: mockTeacherId });
    expect(result).toEqual({ rows: [], units: [] });
  });

  it("returns course overview with student list and module mastery", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile, otherStudentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      lesson_standards: [
        {
          _id: "ls1",
          lessonVersionId: mockLessonVersionId,
          standardId: mockStandardId,
          isPrimary: true,
          createdAt: 1,
        },
      ],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_competency: [
        {
          _id: "sc1",
          studentId: mockStudentId,
          standardId: mockStandardId,
          masteryLevel: 85,
          lastUpdated: 1,
          createdAt: 1,
        },
        {
          _id: "sc2",
          studentId: mockOtherStudentId,
          standardId: mockStandardId,
          masteryLevel: 65,
          lastUpdated: 1,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCourseOverviewDataHandler(ctx, { userId: mockTeacherId });

    expect(result).not.toBeNull();
    expect(result?.units).toEqual([{ unitNumber: 1 }]);
    expect(result?.rows).toHaveLength(2);

    const studentOneRow = result?.rows.find((r) => r.studentId === mockStudentId);
    expect(studentOneRow?.cells[0].avgMastery).toBe(85);
    expect(studentOneRow?.cells[0].color).toBe("green");

    const studentTwoRow = result?.rows.find((r) => r.studentId === mockOtherStudentId);
    expect(studentTwoRow?.cells[0].avgMastery).toBe(65);
    expect(studentTwoRow?.cells[0].color).toBe("yellow");
  });

  it("returns gray cells when no competency data exists", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      lesson_standards: [
        {
          _id: "ls1",
          lessonVersionId: mockLessonVersionId,
          standardId: mockStandardId,
          isPrimary: true,
          createdAt: 1,
        },
      ],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_competency: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCourseOverviewDataHandler(ctx, { userId: mockTeacherId });

    expect(result?.rows[0].cells[0].avgMastery).toBeNull();
    expect(result?.rows[0].cells[0].color).toBe("gray");
  });
});

// ---------------------------------------------------------------------------
// getTeacherGradebookDataHandler
// ---------------------------------------------------------------------------

describe("getTeacherGradebookDataHandler", () => {
  it("uses the same published editions as the lesson preview and omits private or draft columns", async () => {
    const lessons = ["shared", "draft", "old", "other", "own"].map((_id, i) => ({
      _id,
      unitNumber: 5,
      orderIndex: i + 1,
      title: "Draft title",
      metadata: i >= 2 ? { authoringTeacherId: _id === "other" ? "different" : mockTeacherId } : {},
    }));
    const versions = lessons.map((l) => ({
      _id: l._id + "-v1",
      lessonId: l._id,
      version: 1,
      status: l._id === "draft" ? "draft" : "published",
      title: l._id + " current",
    }));
    const db = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons,
      lesson_versions: [
        ...versions,
        ...["shared", "old"].map((lessonId) => ({
          _id: lessonId + "-v2",
          lessonId,
          version: 2,
          status: "draft",
        })),
      ],
      phase_versions: versions.map((v) => ({
        _id: v._id + "-phase",
        lessonVersionId: v._id,
        phaseNumber: 1,
        phaseType: "learn",
      })),
    });
    const book = await getTeacherGradebookDataHandler({ db } as unknown as QueryCtx, {
      userId: mockTeacherId,
      unitNumber: 5,
    });
    expect(book?.lessons.map((l) => [l.lessonTitle, l.orderIndex])).toEqual([
      ["shared current", 1],
      ["own current", 5],
    ]);
    expect(book?.rows[0]?.cells).toHaveLength(2);
  });

  it("returns null for unauthorized user", async () => {
    const mockDb = createMockDb({
      profiles: [
        { _id: "bad", role: "student", organizationId: mockOrgId } as unknown as Record<
          string,
          unknown
        >,
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherGradebookDataHandler(ctx, {
      userId: "bad" as Id<"profiles">,
      unitNumber: 1,
    });
    expect(result).toBeNull();
  });

  it("returns empty rows and lessons when unit has no lessons", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherGradebookDataHandler(ctx, {
      userId: mockTeacherId,
      unitNumber: 99,
    });
    expect(result).toEqual({
      rows: [],
      lessons: [],
      classes: [{ id: "period", name: "Period 1" }],
    });
  });

  it("keeps the same standard score out of a completed and an untouched lesson", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
        { _id: "lesson2", unitNumber: 1, orderIndex: 2, title: "Lesson 2", slug: "l2" },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
        { _id: "version2", lessonId: "lesson2", version: 1, status: "published" },
      ],
      phase_versions: [
        {
          _id: mockPhaseVersionId,
          lessonVersionId: mockLessonVersionId,
          phaseNumber: 1,
          phaseType: "learn",
          createdAt: 1,
        },
        { _id: "phase2", lessonVersionId: "version2", phaseNumber: 1, phaseType: "learn" },
      ],
      lesson_standards: [
        {
          _id: "ls1",
          lessonVersionId: mockLessonVersionId,
          standardId: mockStandardId,
          isPrimary: true,
          createdAt: 1,
        },
        { _id: "ls2", lessonVersionId: "version2", standardId: mockStandardId, isPrimary: true },
      ],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_progress: [
        {
          _id: "sp1",
          userId: mockStudentId,
          phaseId: mockPhaseVersionId,
          status: "completed",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      student_competency: [
        {
          _id: "sc1",
          studentId: mockStudentId,
          standardId: mockStandardId,
          masteryLevel: 92,
          lastUpdated: 1,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherGradebookDataHandler(ctx, {
      userId: mockTeacherId,
      unitNumber: 1,
    });

    expect(result).not.toBeNull();
    expect(result?.lessons).toHaveLength(2);
    expect(result?.rows).toHaveLength(1);

    const cell = result?.rows[0].cells[0];
    expect(cell?.completionStatus).toBe("completed");
    expect(cell?.masteryLevel).toBeNull();
    expect(result?.rows[0].cells[1]).toMatchObject({
      completionStatus: "not_started",
      masteryLevel: null,
      color: "gray",
    });
    expect(cell?.color).toBe("green");
  });

  it("returns not_started when no progress exists", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      phase_versions: [
        {
          _id: mockPhaseVersionId,
          lessonVersionId: mockLessonVersionId,
          phaseNumber: 1,
          phaseType: "learn",
          createdAt: 1,
        },
      ],
      lesson_standards: [],
      student_progress: [],
      student_competency: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherGradebookDataHandler(ctx, {
      userId: mockTeacherId,
      unitNumber: 1,
    });

    expect(result?.rows[0].cells[0].completionStatus).toBe("not_started");
    expect(result?.rows[0].cells[0].color).toBe("gray");
  });
});

// ---------------------------------------------------------------------------
// getSubmissionDetailHandler
// ---------------------------------------------------------------------------

describe("getSubmissionDetailHandler", () => {
  it.each(["guided_practice", "independent_practice"])(
    "checks the first %s record before comparing a Guided graph correction",
    async (mode) => {
      const practice = AUTHORED_LESSON_EXAMPLES["1.1"][0].guided;
      function attempt(attemptOrdinal: number, range: string) {
        const table = [1, -2, -3, -2, 1];
        const answers = {
          axis: "x=2",
          vertex: "(2,-3)",
          domain: "R",
          range,
          offsets: [1, 2],
          table,
          plot: table.map((y, x) => ({ x, y })),
        };
        const parts = gradeLesson11Practice(practice, answers);
        return {
          userId: mockStudentId,
          activityId: mockActivityId,
          attemptOrdinal,
          gradedAt: attemptOrdinal,
          submittedAt: attemptOrdinal,
          score: parts.filter((part) => part.isCorrect).length,
          maxScore: parts.length,
          submissionData: {
            activityId: mockActivityId,
            contractVersion: "practice.v1",
            status: "graded",
            mode: attemptOrdinal === 1 ? mode : "guided_practice",
            attemptNumber: attemptOrdinal,
            answers,
            parts,
          },
        };
      }
      const lesson = publishedActivities([mockActivityId]);
      lesson.phase_versions[0].phaseType = "guided_practice";
      const db = createMockDb({
        ...lesson,
        profiles: [teacherProfile, studentProfile],
        lessons: [{ _id: mockLessonId, title: "Graph a quadratic" }],
        activities: [
          {
            _id: mockActivityId,
            stableActivityId: "math.im3.lesson.1.1.example-1.guided",
            componentKey: "lesson-1-1-practice",
            props: publicLesson11Practice(practice),
          },
        ],
        activity_submissions: [attempt(1, "y<=-3"), attempt(2, "y>=-3")],
      });
      const detail = await getSubmissionDetailHandler({ db } as unknown as QueryCtx, {
        userId: mockTeacherId,
        studentId: mockStudentId,
        lessonId: mockLessonId,
        studentName: "Student One",
      });
      const evidence = detail?.phases[0].evidence[0];
      expect(evidence).toMatchObject({ score: 7, maxScore: 7, attemptNumber: 2 });
      if (mode === "guided_practice") {
        expect(evidence?.comparison).toMatchObject({
          firstScore: 6,
          currentScore: 7,
          maxScore: 7,
          parts: [{ label: "Range", firstAnswer: "y<=-3", currentAnswer: "y>=-3" }],
        });
      } else expect(evidence).not.toHaveProperty("comparison");
      expect(evidence).not.toHaveProperty("sharedChecks");
      expect(evidence).not.toHaveProperty("stepProgress");
    },
  );

  it("returns null for unauthorized user", async () => {
    const mockDb = createMockDb({
      profiles: [
        { _id: "bad", role: "student", organizationId: mockOrgId } as unknown as Record<
          string,
          unknown
        >,
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: "bad" as Id<"profiles">,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });
    expect(result).toBeNull();
  });

  it("returns null when student is not in teacher org", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, { ...studentProfile, organizationId: "other-org" }],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });
    expect(result).toBeNull();
  });

  it("returns null when no published lesson versions exist", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });
    expect(result).toBeNull();
  });

  it("returns phase evidence and practice submissions", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      phase_versions: [
        {
          _id: mockPhaseVersionId,
          lessonVersionId: mockLessonVersionId,
          phaseNumber: 1,
          phaseType: "guided_practice",
          title: "Practice",
          createdAt: 1,
        },
      ],
      phase_sections: [
        {
          phaseVersionId: mockPhaseVersionId,
          sectionType: "activity",
          content: { activityId: mockActivityId },
        },
      ],
      student_progress: [
        {
          _id: "sp1",
          userId: mockStudentId,
          phaseId: mockPhaseVersionId,
          status: "completed",
          completedAt: 1000,
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activity_completions: [
        {
          _id: "ac1",
          studentId: mockStudentId,
          lessonId: mockLessonId,
          phaseNumber: 1,
          activityId: mockActivityId,
          completedAt: 1000,
          idempotencyKey: "key1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activities: [
        {
          _id: mockActivityId,
          displayName: "Graphing Activity",
          componentKey: "graphing-explorer",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activity_submissions: [
        {
          _id: "as1",
          userId: mockStudentId,
          activityId: mockActivityId,
          submissionData: { contractVersion: "practice.v1", attemptNumber: 1, parts: [] },
          score: 8,
          maxScore: 10,
          submittedAt: 1000,
          createdAt: 1,
          updatedAt: 1000,
        },
      ],
      student_spreadsheet_responses: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });

    expect(result).not.toBeNull();
    expect(result?.studentName).toBe("Student One");
    expect(result?.lessonTitle).toBe("Lesson 1");
    expect(result?.phases).toHaveLength(1);

    const phase = result?.phases[0];
    expect(phase?.status).toBe("completed");
    expect(phase?.completedAt).toBe(1000);
    expect(phase?.evidence).toHaveLength(1);
    expect(phase?.evidence[0].kind).toBe("practice");
    expect(phase?.evidence[0].score).toBe(8);
    expect(phase?.evidence[0].activityTitle).toBe("Graphing Activity");
  });

  it("returns spreadsheet evidence when present", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      phase_versions: [
        {
          _id: mockPhaseVersionId,
          lessonVersionId: mockLessonVersionId,
          phaseNumber: 1,
          phaseType: "independent_practice",
          createdAt: 1,
        },
      ],
      student_progress: [],
      activity_completions: [
        {
          _id: "ac1",
          studentId: mockStudentId,
          lessonId: mockLessonId,
          phaseNumber: 1,
          activityId: mockActivityId,
          completedAt: 1000,
          idempotencyKey: "key1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activities: [
        {
          _id: mockActivityId,
          displayName: "Spreadsheet Activity",
          componentKey: "spreadsheet",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activity_submissions: [],
      student_spreadsheet_responses: [
        {
          _id: "ss1",
          studentId: mockStudentId,
          activityId: mockActivityId,
          spreadsheetData: { cells: [["1", "2"]] },
          isCompleted: true,
          attempts: 1,
          createdAt: 1,
          updatedAt: 1000,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });

    expect(result?.phases[0].evidence).toHaveLength(1);
    expect(result?.phases[0].evidence[0].kind).toBe("spreadsheet");
    expect(result?.phases[0].evidence[0].spreadsheetData).toEqual({ cells: [["1", "2"]] });
    expect(result?.phases[0].spreadsheetData).toEqual({ cells: [["1", "2"]] });
  });

  it("picks the latest stored practice submission", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      phase_versions: [
        {
          _id: mockPhaseVersionId,
          lessonVersionId: mockLessonVersionId,
          phaseNumber: 1,
          phaseType: "assessment",
          createdAt: 1,
        },
      ],
      phase_sections: [
        {
          phaseVersionId: mockPhaseVersionId,
          sectionType: "activity",
          content: { activityId: mockActivityId },
        },
      ],
      student_progress: [],
      activity_completions: [
        {
          _id: "ac1",
          studentId: mockStudentId,
          lessonId: mockLessonId,
          phaseNumber: 1,
          activityId: mockActivityId,
          completedAt: 1000,
          idempotencyKey: "key1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activities: [
        {
          _id: mockActivityId,
          displayName: "Quiz",
          componentKey: "comprehension-quiz",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      activity_submissions: [
        {
          _id: "as1",
          userId: mockStudentId,
          activityId: mockActivityId,
          submissionData: { attemptNumber: 1 },
          score: 5,
          submittedAt: 500,
          createdAt: 1,
          updatedAt: 500,
        },
        {
          _id: "as2",
          userId: mockStudentId,
          activityId: mockActivityId,
          submissionData: { attemptNumber: 2 },
          score: 9,
          submittedAt: 1000,
          createdAt: 1,
          updatedAt: 1000,
        },
      ],
      student_spreadsheet_responses: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });

    expect(result?.phases[0].evidence).toHaveLength(1);
    expect(result?.phases[0].evidence[0].score).toBe(9);
    expect(result?.phases[0].evidence[0].attemptNumber).toBe(2);
  });

  it("keeps finalized evidence when a newer QF allocation is pending", async () => {
    const finalData = {
      contractVersion: "practice.v1",
      activityId: mockActivityId,
      mode: "guided_practice",
      status: "graded",
      attemptNumber: 1,
      submittedAt: "2026-01-01T00:00:00.000Z",
      answers: { discriminant: "16", x1: "2", x2: "-2" },
      parts: [
        { partId: "discriminant", rawAnswer: "16", isCorrect: true, score: 1, maxScore: 1 },
        { partId: "x1", rawAnswer: "2", isCorrect: true, score: 1, maxScore: 1 },
        { partId: "x2", rawAnswer: "-2", isCorrect: true, score: 1, maxScore: 1 },
      ],
    };
    const ctx = {
      db: createMockDb({
        profiles: [teacherProfile, studentProfile],
        lessons: [{ _id: mockLessonId, title: "Lesson 1" }],
        lesson_versions: [
          { _id: mockLessonVersionId, lessonId: mockLessonId, version: 1, status: "published" },
        ],
        phase_versions: [
          {
            _id: mockPhaseVersionId,
            lessonVersionId: mockLessonVersionId,
            phaseNumber: 1,
            phaseType: "guided_practice",
          },
        ],
        phase_sections: [
          {
            phaseVersionId: mockPhaseVersionId,
            sectionType: "activity",
            content: { activityId: mockActivityId },
          },
        ],
        student_progress: [],
        activity_completions: [
          {
            _id: "complete",
            studentId: mockStudentId,
            lessonId: mockLessonId,
            phaseNumber: 1,
            activityId: mockActivityId,
          },
        ],
        activities: [
          {
            _id: mockActivityId,
            displayName: "Quadratic Formula",
            componentKey: "quadratic-formula",
          },
        ],
        activity_submissions: [
          {
            _id: "final",
            userId: mockStudentId,
            activityId: mockActivityId,
            submissionData: finalData,
            score: 3,
            maxScore: 3,
            submittedAt: 100,
            updatedAt: 100,
          },
          {
            _id: "pending",
            userId: mockStudentId,
            activityId: mockActivityId,
            submissionData: {
              ...finalData,
              status: "draft",
              attemptNumber: 2,
              answers: {},
              parts: [],
            },
            allocatedVariantKey: "PRIVATE_VARIANT",
            submittedAt: 200,
            updatedAt: 200,
          },
        ],
        student_spreadsheet_responses: [],
      }),
    } as unknown as QueryCtx;
    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });
    expect(result?.phases[0].evidence[0]).toMatchObject({
      score: 3,
      maxScore: 3,
      submissionData: finalData,
    });
    expect(JSON.stringify(result)).not.toContain("PRIVATE_VARIANT");
  });

  it.each([
    ["active", false, mockTeacherId, "teacher", 1],
    ["active", false, mockTeacherId, "teacher", 6],
    ["active", true, mockTeacherId, "teacher", 0],
    ["withdrawn", false, mockTeacherId, "teacher", 0],
    ["completed", false, mockTeacherId, "teacher", 0],
    ["active", false, "another-teacher", "teacher", 0],
    ["active", false, mockTeacherId, "admin", 0],
  ] as const)(
    "checks shared practice after correction for %s enrollment, archived %s, class owner %s, viewer %s and %i visible attempts before the limit",
    async (status, archived, teacherId, role, count) => {
      const practice = AUTHORED_LESSON_EXAMPLES["1.5"].find((e) => e.number === 8)!.independent;
      const step = {
        step: "constant",
        prompt: "Find c so that x² − 10x + c is a perfect square.",
        first: ["5"],
        retry: ["25"],
      };
      const submission = (attempt: number, corrected = false) => {
        const answers = {
          normalized: "x²+6x+19=0",
          "square-term": corrected ? "9" : "3",
          "squared-form": "(x+3)^2=-10",
          "real-part": "-3",
          radicand: "10",
          "positive-branch": "1",
          "negative-branch": "-1",
        };
        return {
          userId: mockStudentId,
          activityId: mockActivityId,
          attemptOrdinal: attempt,
          submittedAt: attempt,
          gradedAt: attempt,
          score: corrected ? 7 : 6,
          maxScore: 7,
          submissionData: {
            contractVersion: "practice.v1",
            activityId: mockActivityId,
            attemptNumber: attempt,
            status: "graded",
            mode: "independent_practice",
            answers,
            parts: gradeLesson11Practice(practice, answers),
          },
        };
      };
      const shares = Array.from({ length: count || 1 }, (_, i) => ({
        ...submission(i + 2),
        sharedStepAt: i + 2,
        sharedSteps: [step],
      }));
      const db = createMockDb({
        profiles: [{ ...teacherProfile, role }, studentProfile],
        classes: [{ _id: "c", teacherId, archived }],
        class_enrollments: [
          { classId: "c", studentId: mockOtherStudentId, status: "active", enrolledAt: 1 },
          { classId: "c", studentId: mockStudentId, status, enrolledAt: 1 },
        ],
        lessons: [{ _id: mockLessonId, title: "Completing the square" }],
        lesson_versions: [
          { _id: mockLessonVersionId, lessonId: mockLessonId, version: 1, status: "published" },
        ],
        phase_versions: [
          { _id: mockPhaseVersionId, lessonVersionId: mockLessonVersionId, phaseNumber: 1 },
        ],
        phase_sections: [
          {
            phaseVersionId: mockPhaseVersionId,
            sectionType: "activity",
            content: { activityId: mockActivityId },
          },
        ],
        activities: [
          {
            _id: mockActivityId,
            componentKey: "lesson-1-1-practice",
            stableActivityId: "math.im3.lesson.1.5.example-8.independent",
            props: publicLesson11Practice(practice),
          },
        ],
        activity_submissions: [
          submission(1),
          ...shares,
          { ...shares[0], userId: mockOtherStudentId },
          { ...shares[0], activityId: "different" },
          submission(shares.length + 2, true),
        ],
      });
      const detail = await getSubmissionDetailHandler({ db } as unknown as QueryCtx, {
        userId: mockTeacherId,
        studentId: mockStudentId,
        lessonId: mockLessonId,
        studentName: "Student One",
      });
      if (role === "teacher" && (status !== "active" || archived || teacherId !== mockTeacherId)) {
        expect(detail).toBeNull();
        return;
      }
      const evidence = detail?.phases[0].evidence[0];
      expect(evidence).toMatchObject({ score: 7, maxScore: 7, attemptNumber: shares.length + 2 });
      expect(evidence?.submissionData).not.toHaveProperty("sharedSteps");
      expect(JSON.stringify(detail?.studentErrorSummary)).not.toContain(step.prompt);
      if (!count) {
        expect(evidence).not.toHaveProperty("sharedChecks");
        expect(JSON.stringify(detail)).not.toContain(step.prompt);
        return;
      }
      expect(evidence?.sharedChecks).toEqual({
        hasOlder: count > 5,
        attempts: shares
          .reverse()
          .slice(0, 5)
          .map(({ attemptOrdinal }) => ({
            attempt: attemptOrdinal,
            steps: [
              expect.objectContaining({
                prompt: step.prompt,
                first: step.first,
                retry: step.retry,
                firstCorrect: false,
                retryCorrect: true,
                source: "IM2 Lesson 12.5",
                labels: ["Value of c"],
              }),
            ],
          })),
      });
    },
  );

  it.each([
    ["example-8", "independent_practice", "graded", true, "constant"],
    ["example-8", "independent_practice", "graded", true, undefined, undefined, true],
    ["example-8", "independent_practice", "graded", true, undefined, "Changed equation"],
    ["example-8", "guided_practice", "graded", true, undefined],
    ["example-8", "independent_practice", "submitted", true, undefined],
    ["example-8", "independent_practice", "graded", undefined, undefined],
    ["example-9", "independent_practice", "graded", true, undefined],
  ] as const)(
    "selects the first verified review for %s %s %s with normalization %s",
    async (
      example,
      mode,
      status,
      normalized,
      review,
      previousPrompt?: string,
      fullyCorrected?: boolean,
    ) => {
      const practice = AUTHORED_LESSON_EXAMPLES["1.5"].find(
        (e) => e.number === Number(example.split("-")[1]),
      )!.independent;
      const props = publicLesson11Practice(practice);
      const score = fullyCorrected ? 7 : 1;
      const parts = fullyCorrected
        ? gradeLesson11Practice(practice, {
            normalized: "x²+6x+19=0",
            "square-term": "9",
            "squared-form": "(x+3)^2=-10",
            "real-part": "-3",
            radicand: "10",
            "positive-branch": "1",
            "negative-branch": "-1",
          })
        : [
            {
              partId: "normalized",
              isCorrect: normalized,
              rawAnswer: "x²+6x+19=0",
              score: 1,
              maxScore: 1,
            },
            ...[
              "squared-form",
              "square-term",
              "real-part",
              "radicand",
              "positive-branch",
              "negative-branch",
            ].map((partId) => ({
              partId,
              isCorrect: false,
              rawAnswer: "20",
              score: 0,
              maxScore: 1,
            })),
          ];
      const original = parts.map((p) => ({ ...p, rawAnswer: "20", isCorrect: false, score: 0 }));
      const first = {
        userId: mockStudentId,
        activityId: mockActivityId,
        attemptOrdinal: 1,
        gradedAt: 2,
        submittedAt: 2,
        score: 0,
        maxScore: 7,
        submissionData: {
          activityId: mockActivityId,
          attemptNumber: 1,
          status: "graded",
          mode: "independent_practice",
          contractVersion: "practice.v1",
          answers: Object.fromEntries(original.map((part) => [part.partId, part.rawAnswer])),
          parts: original,
        },
      };
      const ctx = {
        db: createMockDb({
          profiles: [teacherProfile, studentProfile],
          lessons: [{ _id: mockLessonId, title: "Completing the square" }],
          lesson_versions: [
            { _id: mockLessonVersionId, lessonId: mockLessonId, version: 1, status: "published" },
          ],
          phase_versions: [
            { _id: mockPhaseVersionId, lessonVersionId: mockLessonVersionId, phaseNumber: 1 },
          ],
          phase_sections: [
            {
              phaseVersionId: mockPhaseVersionId,
              sectionType: "activity",
              content: { activityId: mockActivityId },
            },
          ],
          activities: [
            {
              _id: mockActivityId,
              componentKey: "lesson-1-1-practice",
              stableActivityId: "math.im3.lesson.1.5." + example + ".independent",
              props: previousPrompt ? { ...props, prompt: previousPrompt } : props,
            },
          ],
          activity_submissions: [
            first,
            { ...first, userId: mockOtherStudentId },
            { ...first, activityId: "other-activity" },
            {
              ...first,
              attemptOrdinal: 2,
              gradedAt: 4,
              submittedAt: 4,
              score,
              submissionData: {
                ...first.submissionData,
                attemptNumber: 2,
                status,
                mode,
                review: "imaginary",
                answers: Object.fromEntries(parts.map((part) => [part.partId, part.rawAnswer])),
                parts,
              },
            },
            {
              ...first,
              attemptOrdinal: 3,
              submissionData: { ...first.submissionData, status: "draft", attemptNumber: 3 },
            },
          ],
        }),
      } as unknown as QueryCtx;
      const detail = await getSubmissionDetailHandler(ctx, {
        userId: mockTeacherId,
        studentId: mockStudentId,
        lessonId: mockLessonId,
        studentName: "Student One",
      });
      const evidence = detail?.phases[0].evidence[0];
      expect(evidence).toMatchObject({ score, maxScore: 7 });
      if (review) expect(evidence).toHaveProperty("review", review);
      else expect(evidence).not.toHaveProperty("review");
      expect(evidence).not.toHaveProperty("followUp");
      if (review || fullyCorrected) {
        expect(evidence).toMatchObject({
          comparison: {
            attempt: 2,
            firstScore: 0,
            currentScore: score,
            maxScore: 7,
            parts: expect.arrayContaining([
              expect.objectContaining({
                partId: "normalized",
                firstAnswer: "20",
                firstCorrect: false,
                currentAnswer: "x²+6x+19=0",
                currentCorrect: true,
              }),
            ]),
          },
        });
      } else {
        expect(evidence).not.toHaveProperty("comparison");
      }
    },
  );

  it("finds written responses for the latest published lesson without a completion row", async () => {
    const written = "Would you use an exercise room if one were available?";
    const ctx = {
      db: createMockDb({
        profiles: [teacherProfile, studentProfile],
        lessons: [{ _id: mockLessonId, title: "Random Sampling" }],
        lesson_versions: [
          { _id: "old-version", lessonId: mockLessonId, version: 1, status: "published" },
          { _id: mockLessonVersionId, lessonId: mockLessonId, version: 2, status: "published" },
          { _id: "draft-version", lessonId: mockLessonId, version: 3, status: "draft" },
        ],
        phase_versions: [
          { _id: "old-phase", lessonVersionId: "old-version", phaseNumber: 1 },
          { _id: mockPhaseVersionId, lessonVersionId: mockLessonVersionId, phaseNumber: 1 },
          { _id: "draft-phase", lessonVersionId: "draft-version", phaseNumber: 1 },
        ],
        phase_sections: [
          {
            phaseVersionId: "old-phase",
            sectionType: "activity",
            content: { activityId: "old-activity" },
          },
          {
            phaseVersionId: mockPhaseVersionId,
            sectionType: "activity",
            content: { activityId: mockActivityId },
          },
          {
            phaseVersionId: "draft-phase",
            sectionType: "activity",
            content: { activityId: "draft-activity" },
          },
        ],
        activities: [
          {
            _id: mockActivityId,
            displayName: "Survey design",
            componentKey: "lesson-1-1-practice",
          },
        ],
        activity_completions: [
          {
            _id: "old-completion",
            studentId: mockStudentId,
            lessonId: mockLessonId,
            phaseNumber: 1,
            activityId: "old-activity",
          },
        ],
        activity_submissions: [
          {
            userId: mockStudentId,
            activityId: "old-activity",
            submissionData: { answers: { question: "Old" } },
            submittedAt: 2,
          },
          {
            userId: mockStudentId,
            activityId: "draft-activity",
            submissionData: { answers: { question: "Unpublished" } },
            submittedAt: 3,
          },
          {
            userId: mockStudentId,
            activityId: mockActivityId,
            submissionData: { status: "graded", answers: { question: written }, parts: [] },
            submittedAt: 4,
          },
        ],
      }),
    } as unknown as QueryCtx;

    const result = await getSubmissionDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      lessonId: mockLessonId,
      studentName: "Student One",
    });

    expect(result?.phases).toHaveLength(1);
    expect(result?.phases[0].phaseId).toBe(mockPhaseVersionId);
    expect(result?.phases[0].evidence).toHaveLength(1);
    expect(result?.phases[0].evidence[0]).toMatchObject({
      activityId: mockActivityId,
      submissionData: { answers: { question: written } },
    });
  });
});

function publishedActivities(ids: string[]) {
  return {
    lesson_versions: [
      { _id: mockLessonVersionId, lessonId: mockLessonId, status: "published", version: 2 },
    ],
    phase_versions: [
      {
        _id: mockPhaseVersionId,
        lessonVersionId: mockLessonVersionId,
        phaseNumber: 1,
        phaseType: "independent_practice",
      },
    ],
    phase_sections: ids.map((activityId) => ({
      phaseVersionId: mockPhaseVersionId,
      sectionType: "activity",
      content: { activityId },
    })),
  };
}
function marked(userId: string, activityId: string, correct: boolean, tag = "sign") {
  return {
    userId,
    activityId,
    score: Number(correct),
    maxScore: 1,
    submittedAt: 100,
    updatedAt: 100,
    submissionData: {
      contractVersion: "practice.v1",
      activityId,
      mode: "independent_practice",
      status: "graded",
      attemptNumber: 1,
      submittedAt: "2026-01-01T00:00:00Z",
      answers: {},
      parts: [
        {
          partId: "x",
          rawAnswer: "private response",
          isCorrect: correct,
          score: Number(correct),
          maxScore: 1,
          misconceptionTags: [tag],
        },
      ],
    },
  };
}
function summaryContext(rows: Record<string, unknown>[], ids = ["shared", "second"]) {
  return {
    db: createMockDb({
      profiles: [teacherProfile, studentProfile, otherStudentProfile],
      lessons: [{ _id: mockLessonId, title: "Lesson 1" }],
      ...publishedActivities(ids),
      activity_completions: rows.map(({ userId, activityId }) => ({
        studentId: userId,
        activityId,
        lessonId: mockLessonId,
        phaseNumber: 1,
      })),
      activity_submissions: rows,
    }),
  } as unknown as QueryCtx;
}
const summaryArgs = { userId: mockTeacherId, lessonId: mockLessonId, now: 500 };
it("keeps both learners on one error and counts each learner once across activities", async () => {
  const ctx = summaryContext([
    marked(mockStudentId, "shared", false),
    marked(mockOtherStudentId, "shared", false),
    marked(mockStudentId, "second", true),
    marked(mockOtherStudentId, "retired", false, "retired"),
  ]);
  const result = await callGetLessonErrorSummary(ctx, summaryArgs);
  expect(result).toMatchObject({
    studentCount: 2,
    averageAccuracy: 1 / 3,
    generatedAt: 500,
    topMisconceptions: [
      { tag: "sign", count: 2, affectedStudents: [mockStudentId, mockOtherStudentId] },
    ],
    partSummaries: [
      {
        totalAttempts: 3,
        incorrectCount: 2,
        commonMisconceptions: [{ affectedStudents: [mockStudentId, mockOtherStudentId] }],
      },
    ],
  });
  expect(JSON.stringify(result)).not.toContain("private response");
  const one = await getSubmissionDetailHandler(ctx, {
    ...summaryArgs,
    studentId: mockStudentId,
    studentName: "Student One",
  });
  expect(one?.studentErrorSummary).toMatchObject({
    studentCount: 1,
    averageAccuracy: 0.5,
    topMisconceptions: [{ count: 1, affectedStudents: [mockStudentId] }],
  });
});
it("drops a corrected error, counts saved work without a completion and ignores an unmarked answer", async () => {
  const waiting = marked(mockStudentId, "second", false, "pending");
  const rows = [
    marked(mockStudentId, "shared", false, "old"),
    marked(mockOtherStudentId, "shared", false, "remaining"),
    marked(mockStudentId, "shared", true),
    {
      ...waiting,
      score: undefined,
      maxScore: undefined,
      submissionData: { ...waiting.submissionData, status: "submitted" },
    },
  ];
  const ctx = {
    db: createMockDb({
      profiles: [teacherProfile, studentProfile, otherStudentProfile],
      lessons: [{ _id: mockLessonId, title: "Lesson 1" }],
      ...publishedActivities(["shared", "second", "shared"]),
      activity_submissions: rows,
    }),
  } as unknown as QueryCtx;
  expect(await callGetLessonErrorSummary(ctx, summaryArgs)).toMatchObject({
    studentCount: 2,
    averageAccuracy: 0.5,
    topMisconceptions: [{ tag: "remaining", count: 1, affectedStudents: [mockOtherStudentId] }],
  });
});
it("does not diagnose malformed, unmatched, unmarked or incomplete work", async () => {
  const row = marked(mockStudentId, "shared", false);
  for (const patch of [
    { score: undefined },
    { score: 2 },
    { maxScore: 0 },
    { submissionData: { ...row.submissionData, activityId: "other" } },
    { submissionData: { ...row.submissionData, parts: [{ partId: "x", rawAnswer: "?" }] } },
    { submissionData: { ...row.submissionData, status: "submitted" } },
    { submissionData: { contractVersion: "practice.v1" } },
  ]) {
    const ctx = summaryContext([{ ...row, ...patch }]);
    expect(await callGetLessonErrorSummary(ctx, summaryArgs), JSON.stringify(patch)).toBeNull();
  }
});
describe("getLessonErrorSummary", () => {
  it("uses finalized QF evidence when a newer allocation is pending", async () => {
    const finalData = {
      contractVersion: "practice.v1",
      activityId: mockActivityId,
      mode: "guided_practice",
      status: "graded",
      attemptNumber: 1,
      submittedAt: "2026-01-01T00:00:00.000Z",
      answers: { discriminant: "16", x1: "2", x2: "-2" },
      parts: [
        { partId: "discriminant", rawAnswer: "16", isCorrect: true, score: 1, maxScore: 1 },
        { partId: "x1", rawAnswer: "2", isCorrect: true, score: 1, maxScore: 1 },
        { partId: "x2", rawAnswer: "-2", isCorrect: true, score: 1, maxScore: 1 },
      ],
    };
    const ctx = {
      db: createMockDb({
        profiles: [teacherProfile, studentProfile],
        lessons: [{ _id: mockLessonId, title: "Lesson 1" }],
        ...publishedActivities([mockActivityId]),
        activity_completions: [
          {
            _id: "complete",
            studentId: mockStudentId,
            lessonId: mockLessonId,
            phaseNumber: 1,
            activityId: mockActivityId,
          },
        ],
        activity_submissions: [
          {
            _id: "final",
            userId: mockStudentId,
            activityId: mockActivityId,
            submissionData: finalData,
            score: 1,
            maxScore: 1,
            submittedAt: 100,
            updatedAt: 100,
          },
          {
            _id: "pending",
            userId: mockStudentId,
            activityId: mockActivityId,
            submissionData: {
              ...finalData,
              status: "draft",
              attemptNumber: 2,
              answers: {},
              parts: [],
            },
            allocatedVariantKey: "PRIVATE_VARIANT",
            submittedAt: 200,
            updatedAt: 200,
          },
        ],
      }),
    } as unknown as QueryCtx;
    const result = await callGetLessonErrorSummary(ctx, {
      userId: mockTeacherId,
      lessonId: mockLessonId,
    });
    expect(result).toMatchObject({ averageAccuracy: 1, studentCount: 1 });
    const otherClass = { userId: mockTeacherId, lessonId: mockLessonId, classId: "other" };
    expect(await callGetLessonErrorSummary(ctx, otherClass)).toBeNull();
    expect(JSON.stringify(result)).not.toContain("PRIVATE_VARIANT");
  });
});

// ---------------------------------------------------------------------------
// getTeacherCompetencyHeatmapDataHandler
// ---------------------------------------------------------------------------

describe("getTeacherCompetencyHeatmapDataHandler", () => {
  it("returns null for unauthorized user", async () => {
    const mockDb = createMockDb({
      profiles: [
        { _id: "bad", role: "student", organizationId: mockOrgId } as unknown as Record<
          string,
          unknown
        >,
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCompetencyHeatmapDataHandler(ctx, {
      userId: "bad" as Id<"profiles">,
    });
    expect(result).toBeNull();
  });

  it("returns empty heatmap when no students exist", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCompetencyHeatmapDataHandler(ctx, { userId: mockTeacherId });
    expect(result).not.toBeNull();
    expect(result?.rows).toEqual([]);
    expect(result?.standards).toHaveLength(1);
  });

  it("returns heatmap with student mastery by standard", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile, otherStudentProfile],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_competency: [
        {
          _id: "sc1",
          studentId: mockStudentId,
          standardId: mockStandardId,
          masteryLevel: 85,
          lastUpdated: 1,
          createdAt: 1,
        },
        {
          _id: "sc2",
          studentId: mockOtherStudentId,
          standardId: mockStandardId,
          masteryLevel: 45,
          lastUpdated: 1,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCompetencyHeatmapDataHandler(ctx, { userId: mockTeacherId });

    expect(result).not.toBeNull();
    expect(result?.rows).toHaveLength(2);

    const studentOneRow = result?.rows.find((r) => r.studentId === mockStudentId);
    expect(studentOneRow?.cells[0].masteryLevel).toBe(85);
    expect(studentOneRow?.cells[0].color).toBe("green");

    const studentTwoRow = result?.rows.find((r) => r.studentId === mockOtherStudentId);
    expect(studentTwoRow?.cells[0].masteryLevel).toBe(45);
    expect(studentTwoRow?.cells[0].color).toBe("red");
  });

  it("filters inactive standards", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
        { _id: "std2", code: "F.IF.1", description: "Inactive", isActive: false, createdAt: 1 },
      ],
      student_competency: [
        {
          _id: "sc1",
          studentId: mockStudentId,
          standardId: mockStandardId,
          masteryLevel: 85,
          lastUpdated: 1,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherCompetencyHeatmapDataHandler(ctx, { userId: mockTeacherId });

    expect(result?.standards).toHaveLength(1);
    expect(result?.standards[0].code).toBe("A.SSE.1");
    expect(result?.rows[0].cells).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// getTeacherStudentCompetencyDetailHandler
// ---------------------------------------------------------------------------

describe("getTeacherStudentCompetencyDetailHandler", () => {
  it("returns null for unauthorized user", async () => {
    const mockDb = createMockDb({
      profiles: [
        { _id: "bad", role: "student", organizationId: mockOrgId } as unknown as Record<
          string,
          unknown
        >,
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherStudentCompetencyDetailHandler(ctx, {
      userId: "bad" as Id<"profiles">,
      studentId: mockStudentId,
    });
    expect(result).toBeNull();
  });

  it("returns null when student is not in teacher org", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, { ...studentProfile, organizationId: "other-org" }],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherStudentCompetencyDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
    });
    expect(result).toBeNull();
  });

  it("returns detail with mastery and lesson context", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_competency: [
        {
          _id: "sc1",
          studentId: mockStudentId,
          standardId: mockStandardId,
          masteryLevel: 75,
          lastUpdated: 1,
          createdAt: 1,
        },
      ],
      lessons: [
        {
          _id: mockLessonId,
          unitNumber: 1,
          orderIndex: 1,
          title: "Lesson 1",
          slug: "l1",
          createdAt: 1,
          updatedAt: 1,
        },
      ],
      lesson_versions: [
        {
          _id: mockLessonVersionId,
          lessonId: mockLessonId,
          version: 1,
          status: "published",
          createdAt: 1,
        },
      ],
      lesson_standards: [
        {
          _id: "ls1",
          lessonVersionId: mockLessonVersionId,
          standardId: mockStandardId,
          isPrimary: true,
          createdAt: 1,
        },
      ],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherStudentCompetencyDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
    });

    expect(result).not.toBeNull();
    expect(result?.studentId).toBe(mockStudentId);
    expect(result?.displayName).toBe("Student One");
    expect(result?.competencies).toHaveLength(1);
    expect(result?.competencies[0].masteryLevel).toBe(75);
    expect(result?.competencies[0].unitNumber).toBe(1);
    expect(result?.competencies[0].lessonTitle).toBe("Lesson 1");
  });

  it("returns null for missing competency data", async () => {
    const mockDb = createMockDb({
      profiles: [teacherProfile, studentProfile],
      competency_standards: [
        {
          _id: mockStandardId,
          code: "A.SSE.1",
          description: "Description",
          isActive: true,
          createdAt: 1,
        },
      ],
      student_competency: [],
      lessons: [],
      lesson_versions: [],
      lesson_standards: [],
    });
    const ctx = { db: mockDb } as unknown as QueryCtx;

    const result = await getTeacherStudentCompetencyDetailHandler(ctx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
    });

    expect(result?.competencies[0].masteryLevel).toBeNull();
    expect(result?.competencies[0].unitNumber).toBeNull();
    expect(result?.competencies[0].lessonTitle).toBeNull();
  });
});

describe("dated Independent evidence for the student standards report", () => {
  const name = "math.im3.lesson.1.5.example-8.independent";
  const skill = credit.assigned["1.5-8"];
  const parts = [
    "normalized",
    "square-term",
    "squared-form",
    "real-part",
    "radicand",
    "positive-branch",
    "negative-branch",
  ].map((partId, i) => ({
    partId,
    rawAnswer: "private response",
    score: i === 1 ? 0 : 1,
    maxScore: 1,
    isCorrect: i !== 1,
  }));
  const data = {
    activityId: mockActivityId,
    contractVersion: "practice.v1",
    mode: "independent_practice",
    status: "graded",
    attemptNumber: 1,
    parts,
    answers: Object.fromEntries(parts.map((part) => [part.partId, part.rawAnswer])),
  };
  const row = {
    _id: "attempt1",
    userId: mockStudentId,
    activityId: mockActivityId,
    submissionData: data,
    submittedAt: 1000,
    gradedAt: 1000,
    score: 6,
    maxScore: 7,
    attemptOrdinal: 1,
  };
  const activity = {
    _id: mockActivityId,
    stableActivityId: name,
    props: publicLesson11Practice(
      AUTHORED_LESSON_EXAMPLES["1.5"].find((e) => e.number === 8)!.independent,
    ),
    componentKey: "lesson-1-1-practice",
    srsEligible: false,
  };
  const item = { activityId: mockActivityId, practiceItemId: name, variantKey: name };
  const variant = { variantKey: name, componentKey: activity.componentKey, objectiveIds: [skill] };
  function detail(tables: Record<string, Record<string, unknown>[]> = {}, cursor?: string) {
    const db = createMockDb({
      profiles: [teacherProfile, studentProfile, otherStudentProfile],
      activities: [activity],
      practice_items: [item],
      practice_variants: [variant],
      activity_submissions: [row],
      ...tables,
    });
    return getTeacherStudentCompetencyDetailHandler({ db } as unknown as QueryCtx, {
      userId: mockTeacherId,
      studentId: mockStudentId,
      cursor,
    });
  }
  it("shows step progress across history pages without exposing answers", async () => {
    const exercise = AUTHORED_LESSON_EXAMPLES["1.5"].find((e) => e.number === 8)!.independent;
    const answers = Object.fromEntries(
      exercise.fields.map((f) => [
        f.id,
        f.id === "square-term" ? "999" : Array.isArray(f.answer) ? f.answer[0] : f.answer,
      ]),
    );
    const newData = {
      ...data,
      answers,
      submittedAt: new Date(1000).toISOString(),
      parts: gradeLesson11Practice(exercise, answers, true).map((p) => ({
        ...p,
        hintsUsed: 0,
        revealStepsSeen: 0,
      })),
    };
    const scores = [
      { ...row, submissionData: newData },
      ...Array.from({ length: 40 }, (_, i) => ({
        ...row,
        _id: "guided" + i,
        activityId: "guided-activity",
        submissionData: { ...data, activityId: "guided-activity", mode: "guided_practice" },
      })),
    ];
    const first = await detail({ activity_submissions: scores });
    expect(first?.history).toHaveLength(0);
    expect(first?.stepProgress).toEqual([
      { lesson: "1.5", title: "Complete the square", example: 8, correct: 0 },
    ]);
    const older = await detail({ activity_submissions: scores }, first!.nextCursor!);
    expect(older?.stepProgress).toEqual(first?.stepProgress);
    expect(older?.history).toHaveLength(1);
  });
  it("withholds a current standard link when the saved exercise has different givens", async () => {
    const old = { ...activity, props: { ...activity.props, prompt: "Use a different quadratic." } };
    expect((await detail({ activities: [old] }))?.history).toEqual([]);
    expect((await detail())?.history).toMatchObject([
      { score: 6, maxScore: 7, review: "constant" },
    ]);
  });

  it("keeps each dated score separate and exposes the exact check without an answer or standard award", async () => {
    const later = {
      ...row,
      _id: "attempt2",
      attemptOrdinal: 2,
      score: 7,
      submittedAt: 2000,
      gradedAt: 2000,
      submissionData: {
        ...data,
        attemptNumber: 2,
        parts: parts.map((p) => ({ ...p, score: 1, isCorrect: true })),
      },
    };
    const result = await detail({
      activity_submissions: [row, later, { ...row, userId: mockOtherStudentId }],
    });
    expect(result?.competencies).toEqual([]);
    expect(result?.history).toMatchObject([
      {
        lesson: "1.5",
        example: 8,
        attempt: 2,
        score: 7,
        maxScore: 7,
        at: 2000,
        skill: getSkill(skill)!.title,
      },
      {
        lesson: "1.5",
        example: 8,
        attempt: 1,
        score: 6,
        maxScore: 7,
        at: 1000,
        review: "constant",
        standards: [
          { code: "N-CN.C.7", scope: "direct" },
          { code: "A-REI.B.4b", scope: "component" },
        ],
      },
    ]);
    expect(result?.history[0].review).toBeUndefined();
    expect(result?.nextCursor).toBeNull();
    expect(JSON.stringify(result)).not.toContain("private response");
  });
  it("excludes contradictory responses from the standards report even with full points", async () => {
    for (const answers of [{}, { ...data.answers, "square-term": "a different answer" }]) {
      for (const correct of [true, false]) {
        const graded = correct ? parts.map((p) => ({ ...p, isCorrect: true, score: 1 })) : parts;
        const submission = {
          ...row,
          score: correct ? 7 : 6,
          submissionData: { ...data, answers, parts: graded },
        };
        const report = await detail({ activity_submissions: [submission] });
        expect(report?.history).toEqual([]);
        expect(report?.competencies).toEqual([]);
      }
    }
  });

  it("preserves navigation through pages without matching evidence", async () => {
    const guided = { ...row, submissionData: { ...data, mode: "guided_practice" } };
    const tables = { activity_submissions: [row, ...Array.from({ length: 40 }, () => guided)] };
    const current = await detail(tables);
    expect(current?.history).toEqual([]);
    expect(current?.nextCursor).toBeTruthy();
    const older = await detail(tables, current!.nextCursor!);
    expect(older?.history).toHaveLength(1);
    expect(older?.nextCursor).toBeNull();
  });
  it("requires every scored response from the authored task even when totals agree", async () => {
    for (const submitted of [
      parts.slice(0, 1),
      parts.map((p, i) => (i === 1 ? { ...p, partId: "invented" } : p)),
      parts.map((p, i) => (i === 1 ? { ...p, rawAnswer: " " } : p)),
    ]) {
      const incomplete = {
        ...row,
        score: submitted.filter((p) => p.isCorrect).length,
        maxScore: submitted.length,
        submissionData: { ...data, parts: submitted },
      };
      expect((await detail({ activity_submissions: [incomplete] }))?.history).toEqual([]);
    }
  });
  it("does not attribute a shared standard to the last lesson in storage order", async () => {
    const result = await detail({
      competency_standards: [
        { _id: mockStandardId, code: "A-REI.B.4b", description: "Quadratics", isActive: true },
      ],
      lessons: [1, 2].map((n) => ({ _id: "l" + n, title: "Lesson " + n, unitNumber: n })),
      lesson_versions: [1, 2].map((n) => ({
        _id: "v" + n,
        lessonId: "l" + n,
        version: 1,
        status: "published",
      })),
      lesson_standards: [1, 2].map((n) => ({
        lessonVersionId: "v" + n,
        standardId: mockStandardId,
        isPrimary: true,
      })),
    });
    expect(result?.competencies[0]).toMatchObject({
      unitNumber: null,
      lessonTitle: "Multiple lessons",
    });
  });
  it("rejects missing, assisted, incomplete, contradictory and mismatched grades", async () => {
    for (const submission of [
      { ...row, gradedAt: undefined },
      { ...row, score: 7 },
      { ...row, maxScore: 0 },
      { ...row, attemptOrdinal: 2 },
      ...[
        { activityId: "other" },
        { status: "submitted" },
        { mode: "guided_practice" },
        { parts: parts.map((p) => ({ ...p, hintsUsed: 1 })) },
        { parts: parts.map((p) => ({ ...p, revealStepsSeen: 1 })) },
        { parts: [parts[2], ...parts.slice(1)] },
        { parts: parts.slice(1) },
      ].map((diff) => ({ ...row, submissionData: { ...data, ...diff } })),
    ])
      expect((await detail({ activity_submissions: [submission] }))?.history).toEqual([]);
    const invalidTables: Record<string, Record<string, unknown>[]>[] = [
      { activities: [{ ...activity, srsEligible: true }] },
      { activities: [activity, { ...activity, _id: "duplicate" }] },
      { practice_items: [item, { ...item, activityId: "duplicate" }] },
      { practice_items: [] },
      { practice_variants: [] },
      { practice_variants: [{ ...variant, objectiveIds: ["other"] }] },
      {
        activities: [
          { ...activity, stableActivityId: "math.im3.lesson.1.6.example-1.independent" },
        ],
      },
      { activities: [{ ...activity, componentKey: "other" }] },
    ];
    for (const tables of invalidTables) expect((await detail(tables))?.history).toEqual([]);
  });
  it.each([
    [4, "half"],
    [5, "move"],
    [7, "divide"],
    [10, "constant"],
  ] as const)(
    "keeps the first operation for Lesson 1.5 Example %i when parts arrive in reverse",
    async (example, review) => {
      const stable = "math.im3.lesson.1.5.example-" + example + ".independent";
      const practice = AUTHORED_LESSON_EXAMPLES["1.5"].find(
        (e) => e.number === example,
      )!.independent;
      const answers = Object.fromEntries(practice.fields.map((f) => [f.id, "999"]));
      const parts = gradeLesson11Practice(practice, answers, true).reverse();
      const id = credit.assigned[`1.5-${example}` as const];
      const result = await detail({
        activities: [
          { ...activity, stableActivityId: stable, props: publicLesson11Practice(practice) },
        ],
        practice_items: [{ ...item, practiceItemId: stable, variantKey: stable }],
        practice_variants: [{ ...variant, variantKey: stable, objectiveIds: [id] }],
        activity_submissions: [
          { ...row, submissionData: { ...data, answers, parts }, score: 0, maxScore: parts.length },
        ],
      });
      expect(result?.history).toMatchObject([{ lesson: "1.5", example, review, score: 0 }]);
      expect(result?.competencies).toEqual([]);
    },
  );

  it("shows only the first wrong formula step for the associated target", async () => {
    const stable = "math.im3.lesson.1.6.example-3.independent";
    const practice = AUTHORED_LESSON_EXAMPLES["1.6"].find((e) => e.number === 3)!.independent;
    const answers = {
      discriminant: -60,
      "negated-b": 12,
      "radical-factor": 2,
      radicand: 15,
      denominator: 3,
      "real-part": 4,
      "positive-imaginary-root": "2/3",
      "negative-imaginary-root": "-2/3",
    };
    const parts = gradeLesson11Practice(practice, answers, true).reverse();
    const result = await detail({
      activities: [
        { ...activity, stableActivityId: stable, props: publicLesson11Practice(practice) },
      ],
      practice_items: [{ ...item, practiceItemId: stable, variantKey: stable }],
      practice_variants: [
        { ...variant, variantKey: stable, objectiveIds: [credit.assigned["1.6-3"]] },
      ],
      activity_submissions: [
        { ...row, submissionData: { ...data, answers, parts }, score: 4, maxScore: 8 },
      ],
    });
    expect(result?.history).toMatchObject([
      { lesson: "1.6", example: 3, review: "denominator", score: 4 },
    ]);
  });
  it("can read complete rubric results for each assigned Independent activity", async () => {
    const withReview: string[] = [];
    const questions = new Set<string>();
    const problems = new Set<string>();
    const current: Record<string, string | null> = { ...credit.assigned, ...exerciseSkills };
    for (const [key, skillId] of Object.entries(credit.assigned)) {
      const skill = getSkill(current[key] ?? "");
      const [lesson, example] = key.split("-");
      const stable = "math.im3.lesson." + lesson + ".example-" + example + ".independent";
      const practice = authoredPractice(lesson, Number(example), "independent")!;
      const fields = gradeLesson11Practice(practice, {}, true);
      const answers = Object.fromEntries(
        fields.map(({ partId }) => [
          partId,
          partId === "plot"
            ? (practice.graph?.expectedPoints ?? Array.from({ length: 5 }, (_, x) => ({ x, y: 1 })))
            : partId === "offsets"
              ? ["1", "2"]
              : partId === "inputs" || partId === "table"
                ? ["1", "2", "3", "4", "5"]
                : "response",
        ]),
      );
      const parts = gradeLesson11Practice(practice, answers, true).reverse();
      const score = parts.filter((p) => p.isCorrect).length;
      const report = await detail({
        activities: [
          { ...activity, stableActivityId: stable, props: publicLesson11Practice(practice) },
        ],
        practice_items: [{ ...item, practiceItemId: stable, variantKey: stable }],
        practice_variants: [{ ...variant, variantKey: stable, objectiveIds: [skillId] }],
        activity_submissions: [
          { ...row, submissionData: { ...data, answers, parts }, score, maxScore: parts.length },
        ],
      });
      expect(report?.history, key).toMatchObject([
        {
          lesson,
          example: Number(example),
          score,
          maxScore: parts.length,
          skill: skill?.title ?? "Independent practice",
          standards: skill
            ? credit.standards[
                (currentSkillId(skillId) === skill.id
                  ? skillId
                  : skill.id) as keyof typeof credit.standards
              ]
            : [],
        },
      ]);
      const entry = report!.history[0];
      if (key === "6.3-5" || key === "6.3-9") {
        expect(entry.skill).toMatch(/change of base/i);
        expect(entry.standards).toEqual([{ code: "F-BF.B.5", scope: "component", plus: true }]);
      }
      if (key === "6.3-6") {
        expect(entry.skill).toMatch(/graph intersection/i);
        expect(entry.standards).toContainEqual({ code: "A-REI.D.11", scope: "component" });
      }
      if (key === "6.1-3") {
        expect(entry).toHaveProperty("changedSkill", true);
        expect(entry.skill).toContain("Evaluate logarithmic expressions");
        expect(entry.standards).toEqual([{ code: "F-BF.B.5", scope: "component", plus: true }]);
      }
      if (key === "8.4-2") expect(entry.writtenReview?.teacherCheck?.code).toBe("8f");
      if (key === "4.1-4") expect(entry.writtenReview?.teacherCheck).toBeUndefined();
      if (entry.review) {
        withReview.push(key);
        expect(entry.writtenReview).toBeUndefined();
      } else {
        expect(entry.writtenReview, key).toBeDefined();
        expect(entry.writtenReview?.check?.prompt, key).toMatch(/\S/);
        // Several fields can share one student prompt. The teacher needs all their codes.
        const missed = new Set(parts.filter((part) => !part.isCorrect).map((part) => part.partId));
        expect(entry.missedParts, key).toEqual(
          fields.map((part) => part.partId).filter((id) => missed.has(id)),
        );
        if (key === "8.3-3") {
          expect(entry.missedParts).toContain("independent-8-class2-mean");
          const checks = entry.writtenReview!.otherChecks!;
          expect(
            checks.filter((c) => c.partId.endsWith("-mean") && c.partId.includes("-class")),
          ).toHaveLength(1);
        }
        const { step, question, explanation, problem, solution } = entry.writtenReview!;
        for (const text of [step, question, explanation, problem, solution])
          expect(text.trim().length, key).toBeGreaterThan(0);
        expect(step, key).not.toContain("teacher review");
        expect(question, key).not.toBe(problem);
        expect(problem, key).not.toBe(practice.prompt);
        questions.add(question);
        problems.add(problem);
      }
    }
    expect(questions.size).toBe(172);
    expect(problems.size).toBe(327);
    expect(withReview.sort()).toEqual(
      [
        "1.4-7",
        "1.4-8",
        "1.4-9",
        "1.5-12",
        "1.5-13",
        "1.5-14",
        "1.5-15",
        "1.5-16",
        "1.5-17",
        "1.5-18",
        "1.6-6",
        "1.6-7",
        "1.6-8",
        "1.6-9",
        "1.6-10",
        "1.6-11",
        "1.5-4",
        "1.5-5",
        "1.5-7",
        "1.5-8",
        "1.5-10",
        "1.6-2",
        "1.6-3",
        "1.6-4",
        "2.1-1",
        "2.1-7",
        "2.1-8",
        "2.2-10",
        "2.2-11",
        "2.3-10",
        "2.3-11",
        "2.2-5",
        "2.3-6",
        "3.2-4",
        "3.2-5",
        "3.2-8",
        "3.4-1",
        "3.4-2",
        "3.4-4",
        "4.2-13",
        "4.2-14",
        "4.2-15",
        "4.3-9",
        "4.2-4",
        "4.2-5",
        "4.2-6",
        "4.3-5",
        "4.3-6",
        "6.1-4",
        "6.1-9",
        "6.1-10",
        "7.1-1",
        "7.3-2",
        "7.3-3",
        "7.3-4",
        "7.4-2",
        "7.4-7",
        "7.4-8",
        "9.2-1",
        "9.2-2",
        "9.2-8",
      ].sort(),
    );
  });
  it("has a Common Core scope for every assigned skill and excludes withdrawals", () => {
    // Keep the original keys for saved editions and cover each reassigned skill.
    const ids = new Set(Object.values(credit.assigned));
    for (const [key, id] of Object.entries(exerciseSkills)) {
      if (id && Object.hasOwn(credit.assigned, key)) ids.add(id);
    }
    expect(Object.keys(credit.standards).sort()).toEqual([...ids].sort());
    for (const links of Object.values(credit.standards)) {
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) expect(["direct", "component"]).toContain(link.scope);
    }
    for (const id of Object.keys(credit.withdrawn))
      expect(Object.hasOwn(credit.assigned, id)).toBe(false);
  });
});

describe("teacher course boundaries", () => {
  const ctx = {
    db: createMockDb({
      profiles: [
        teacherProfile,
        studentProfile,
        otherStudentProfile,
        { ...teacherProfile, _id: "admin", role: "admin" },
      ],
      classes: [
        { _id: "legacy", teacherId: mockTeacherId, name: "Legacy" },
        { _id: "next", courseKey: "im2", teacherId: mockTeacherId, name: "Next" },
      ],
      class_enrollments: [
        { studentId: mockStudentId, status: "active", classId: "legacy", enrolledAt: 1 },
        { studentId: mockOtherStudentId, status: "active", classId: "next", enrolledAt: 1 },
      ],
      lessons: [
        { _id: "a", title: "First", slug: "same", unitNumber: 1, orderIndex: 1 },
        { _id: "b", title: "Second", courseKey: "im2", slug: "same", unitNumber: 1, orderIndex: 1 },
      ],
      lesson_versions: [
        { _id: "va", lessonId: "a", version: 1, status: "published" },
        { _id: "vb", lessonId: "b", version: 1, status: "published" },
      ],
      lesson_standards: [
        { lessonVersionId: "va", standardId: "common", isPrimary: true },
        { lessonVersionId: "va", standardId: "legacy", isPrimary: true },
        { lessonVersionId: "vb", standardId: "common", isPrimary: true },
        { lessonVersionId: "vb", standardId: "second", isPrimary: true },
      ],
      competency_standards: ["common", "legacy", "second"].map((code) => ({
        _id: code,
        code,
        isActive: true,
        description: code,
      })),
      student_competency: [
        { studentId: mockOtherStudentId, standardId: "common", masteryLevel: 85, lastUpdated: 10 },
        { studentId: mockOtherStudentId, standardId: "legacy", masteryLevel: 20, lastUpdated: 5 },
      ],
    }),
  } as unknown as QueryCtx;
  const args = { userId: mockTeacherId, courseKey: "im2" };
  it("keeps a shared competency but excludes the other roster, lessons and evidence", async () => {
    const heatmap = await getTeacherCompetencyHeatmapDataHandler(ctx, args);
    expect(heatmap?.classes).toEqual([{ id: "next", name: "Next" }]);
    expect(heatmap?.rows.map((row) => row.studentId)).toEqual([mockOtherStudentId]);
    expect(heatmap?.standards.map((row) => row.code)).toEqual(["common", "second"]);
    expect(heatmap?.rows[0].cells[0].masteryLevel).toBe(85);
    const detail = await getTeacherStudentCompetencyDetailHandler(ctx, {
      ...args,
      studentId: mockOtherStudentId,
    });
    expect(detail?.competencies).toMatchObject([
      { standardId: "common", lessonTitle: "Second", masteryLevel: 85 },
      { standardId: "second", lessonTitle: "Second" },
    ]);
    expect(detail?.history).toEqual([]);
    expect(
      await getTeacherStudentCompetencyDetailHandler(ctx, { ...args, studentId: mockStudentId }),
    ).toBeNull();
  });
  it("defaults to IM3 and refuses wrong-course classes and direct links", async () => {
    expect(
      (await getTeacherCompetencyHeatmapDataHandler(ctx, { userId: mockTeacherId }))?.rows.map(
        (row) => row.studentId,
      ),
    ).toEqual([mockStudentId]);
    expect(
      (await getTeacherCompetencyHeatmapDataHandler(ctx, { ...args, classId: "legacy" }))?.rows,
    ).toEqual([]);
    expect(
      (await getTeacherCompetencyHeatmapDataHandler(ctx, { ...args, courseKey: "unknown" }))?.rows,
    ).toEqual([]);
    const admin = { ...args, userId: "admin" as Id<"profiles"> };
    expect(
      (await getTeacherCompetencyHeatmapDataHandler(ctx, admin))?.rows.map((row) => row.studentId),
    ).toEqual([mockOtherStudentId]);
    expect(
      await getTeacherStudentCompetencyDetailHandler(ctx, { ...admin, studentId: mockStudentId }),
    ).toBeNull();
  });
  it("excludes a lesson from another course in lesson monitoring", async () => {
    const monitor = Reflect.get(getTeacherLessonMonitoringData, "_handler");
    expect(await monitor(ctx, { ...args, unitNumber: 1, lessonId: "a" })).toEqual({
      status: "not_found",
    });
    expect(await monitor(ctx, { ...args, unitNumber: 1, lessonId: "b" })).toMatchObject({
      status: "success",
      unitLessons: [{ id: "b" }],
    });
  });
  it("uses the selected course for the gradebook and course overview", async () => {
    const result = await getTeacherGradebookDataHandler(ctx, { ...args, unitNumber: 1 });
    expect(result?.lessons).toMatchObject([{ lessonTitle: "Second" }]);
    expect(
      (await getTeacherCourseOverviewDataHandler(ctx, args))?.rows.map((row) => row.studentId),
    ).toEqual([mockOtherStudentId]);
  });
});

describe("AP teacher ratings", () => {
  const args = {
    userId: mockTeacherId,
    studentId: mockStudentId,
    classId: "section",
    standardId: mockStandardId,
  };
  function setup(status = "active") {
    const db = createMockDb({
      profiles: [
        teacherProfile,
        studentProfile,
        { ...teacherProfile, _id: "second" },
        { ...otherStudentProfile, organizationId: "elsewhere" },
      ],
      courses: [{ courseKey: "precalc", isActive: true }],
      classes: [
        { _id: "section", teacherId: mockTeacherId, courseKey: "precalc" },
        { _id: "other", teacherId: "second", courseKey: "precalc" },
      ],
      class_enrollments: ["section", "other"].flatMap((classId) =>
        [mockStudentId, mockOtherStudentId].map((studentId) => ({
          studentId,
          classId,
          status,
          enrolledAt: 1,
        })),
      ),
      lessons: [
        { _id: "ap", title: "Functions", courseKey: "precalc", unitNumber: 1, orderIndex: 1 },
      ],
      lesson_versions: [{ _id: "v", lessonId: "ap", version: 1, status: "published" }],
      lesson_standards: [mockStandardId, "inactive", "scored"].map((standardId) => ({
        lessonVersionId: "v",
        standardId,
        isPrimary: true,
      })),
      competency_standards: [mockStandardId, "unlinked", "inactive", "scored"].map((code) => ({
        _id: code,
        code,
        description: code,
        isActive: code !== "inactive",
      })),
      student_competency: [
        { studentId: mockStudentId, standardId: "scored", masteryLevel: 73, lastUpdated: 1 },
      ],
    });
    const ctx = { db } as unknown as QueryCtx;
    const save = (rating: number, overrides: Record<string, unknown> = {}) =>
      Reflect.get(recordCompetency, "_handler")(ctx, { ...args, rating, ...overrides });
    const detail = (userId = mockTeacherId, classId = "section") =>
      getTeacherStudentCompetencyDetailHandler(ctx, {
        userId,
        classId,
        studentId: mockStudentId,
        courseKey: "precalc",
      });
    return { db, save, detail };
  }
  it("updates one private rating per teacher and standard without changing independent scores", async () => {
    const { db, save, detail } = setup();
    const original = (await detail())?.competencies;
    await save(0);
    expect((await detail())?.apRatings).toEqual([
      { standardId: mockStandardId, rating: 0, updatedAt: expect.any(Number) },
    ]);
    await save(4);
    await save(3, { standardId: "scored" });
    expect((await detail())?.competencies).toEqual(original);
    expect((await detail())?.apRatings).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ standardId: mockStandardId, rating: 4 }),
        expect.objectContaining({ standardId: "scored", rating: 3 }),
      ]),
    );
    const second = "second" as Id<"profiles">;
    expect((await detail(second, "other"))?.apRatings).toEqual([]);
    await save(1, { userId: second, classId: "other" });
    expect((await detail())?.apRatings).toHaveLength(2);
    expect(db.insert.mock.calls.map(([name]) => name)).toEqual(
      Array(3).fill("precalc_teacher_ratings"),
    );
    expect(db.patch).toHaveBeenCalledTimes(1);
  });
  it("checks the current enrollment, teacher, school, AP standard and integer scale on each write", async () => {
    const { save, db } = setup();
    for (const rating of [-1, 0.5, 5]) await expect(save(rating)).rejects.toThrow();
    for (const fields of [
      { classId: "other" },
      { userId: mockStudentId },
      { studentId: mockOtherStudentId },
      { standardId: "inactive" },
      { standardId: "unlinked" },
    ])
      await expect(save(2, fields)).rejects.toThrow();
    for (const status of ["withdrawn", "completed"])
      await expect(setup(status).save(2)).rejects.toThrow();
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.patch).not.toHaveBeenCalled();
  });
});
