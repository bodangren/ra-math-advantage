import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Id } from "@/convex/_generated/dataModel";
import type { MutationCtx } from "@/convex/_generated/server";

const { createHandlerMock, processMock } = vi.hoisted(() => ({
  createHandlerMock: vi.fn(),
  processMock: vi.fn(),
}));

vi.mock("@/convex/learningEvidence", () => ({
  createIm3ConvexLearningEvidenceHandler: createHandlerMock,
}));

import { completePhase } from "@/convex/student";

const STUDENT_ID = "student-1" as Id<"profiles">;
const LESSON_ID = "lesson-1" as Id<"lessons">;
const LESSON_VERSION_ID = "lesson-version-1" as Id<"lesson_versions">;
const PHASE_ID = "phase-1" as Id<"phase_versions">;
const STANDARD_ID = "standard-1" as Id<"competency_standards">;
const TEACHER_SOURCE_ACTIVITY_ID = "activities:phase-four-teacher-source";
const TEACHER_SOURCE_STABLE_ACTIVITY_ID =
  "math.im3.skill.1.1.graph-quadratic-functions.worked_example";

type CompletePhaseArgs = {
  userId: Id<"profiles">;
  lessonId: string;
  phaseNumber: number;
  timeSpent: number;
  idempotencyKey: string;
};

type CompletePhaseHandler = (ctx: MutationCtx, args: CompletePhaseArgs) => Promise<unknown>;

type QueryCall = { table: string; index: string };

type ContextHarness = {
  ctx: MutationCtx;
  queryCalls: QueryCall[];
  inserts: Array<{ table: string; document: Record<string, unknown> }>;
  patches: Array<{ id: string; document: Record<string, unknown> }>;
};

const completePhaseHandler = (completePhase as unknown as { _handler: CompletePhaseHandler })
  ._handler;

function createContextHarness({
  lessonSlug,
  phaseNumber,
  phaseType = "worked_example",
  phaseMetadata,
  practiceSubmissionData,
  phaseSections = [
    {
      _id: "phase-sections:phase-four-teacher-source",
      phaseVersionId: PHASE_ID,
      sequenceOrder: 3,
      sectionType: "activity",
      content: {
        componentKey: "graphing-explorer",
        activityId: TEACHER_SOURCE_ACTIVITY_ID,
      },
    },
  ],
  sourceActivity = {
    _id: TEACHER_SOURCE_ACTIVITY_ID,
    stableActivityId: TEACHER_SOURCE_STABLE_ACTIVITY_ID,
    masteryNodeId: "math.im3.skill.1.1.graph-quadratic-functions",
    componentKey: "graphing-explorer",
    learningEvidenceMode: "worked_example",
    srsEligible: false,
  },
}: {
  lessonSlug: string;
  phaseNumber: number;
  phaseType?: string;
  phaseMetadata?: Record<string, number>;
  practiceSubmissionData?: { status: string; mode: string };
  phaseSections?: Array<Record<string, unknown>>;
  sourceActivity?: Record<string, unknown>;
}): ContextHarness {
  const queryCalls: QueryCall[] = [];
  const inserts: ContextHarness["inserts"] = [];
  const patches: ContextHarness["patches"] = [];
  const lesson = {
    _id: LESSON_ID,
    courseKey: "im3",
    slug: lessonSlug,
    title: "Lesson",
    unitNumber: Number(lessonSlug.split("-")[1]),
    orderIndex: Number(lessonSlug.split("-")[3]),
  };
  const lessonVersion = {
    _id: LESSON_VERSION_ID,
    lessonId: LESSON_ID,
    version: 1,
    status: "published",
    createdAt: 1,
  };
  const phase = {
    _id: PHASE_ID,
    lessonVersionId: LESSON_VERSION_ID,
    phaseNumber,
    phaseType,
    metadata: phaseMetadata,
    createdAt: 1,
  };
  const standard = {
    _id: STANDARD_ID,
    code: "CCSS.MATH.HSF.IF.C.7",
    description: "Standard",
    isActive: true,
    createdAt: 1,
  };

  const query = vi.fn((table: string) => ({
    withIndex: vi.fn((index: string, _configure: (query: unknown) => unknown) => {
      queryCalls.push({ table, index });
      if (table === "lessons") {
        expect(index).toBe("by_course_and_slug");
        const fields = new Map<string, unknown>();
        const filter = {
          eq(key: string, value: unknown) {
            fields.set(key, value);
            return filter;
          },
        };
        _configure(filter);
        return {
          unique: async () =>
            fields.get("courseKey") === lesson.courseKey && fields.get("slug") === lesson.slug
              ? lesson
              : null,
        };
      }

      const result = {
        async *[Symbol.asyncIterator]() {
          yield phase;
        },
        unique: vi.fn(async () => {
          if (table === "phase_versions" && index === "by_lesson_version_and_phase") {
            return phase;
          }
          if (table === "competency_standards" && index === "by_code") return standard;
          if (table === "phase_sections" && index === "by_phase_version_and_sequence") {
            return phaseSections[0] ?? null;
          }
          return null;
        }),
        collect: vi.fn(async () => {
          if (table === "lesson_versions") return [lessonVersion];
          if (table === "phase_sections") return phaseSections;
          return [];
        }),
        first: vi.fn(async () => {
          if (table === "phase_sections") return phaseSections[0] ?? null;
          if (table === "activity_submissions" && practiceSubmissionData) {
            return { submissionData: practiceSubmissionData };
          }
          return null;
        }),
        order: vi.fn(() => result),
      };
      return result;
    }),
  }));

  const db = {
    normalizeId: vi.fn((_table: string, id: string) => id),
    get: vi.fn(async (id: string) => {
      if (id === TEACHER_SOURCE_ACTIVITY_ID) return sourceActivity;
      return null;
    }),
    query,
    insert: vi.fn(async (table: string, document: Record<string, unknown>) => {
      inserts.push({ table, document });
      return `${table}-new`;
    }),
    patch: vi.fn(async (id: string, document: Record<string, unknown>) => {
      patches.push({ id, document });
    }),
  };

  return {
    ctx: { db } as unknown as MutationCtx,
    queryCalls,
    inserts,
    patches,
  };
}

async function runCompletion(harness: ContextHarness, lessonSlug: string, phaseNumber: number) {
  return completePhaseHandler(harness.ctx, {
    userId: STUDENT_ID,
    lessonId: lessonSlug,
    phaseNumber,
    timeSpent: 60,
    idempotencyKey: `completion-${lessonSlug}-${phaseNumber}`,
  });
}

describe("student phase completion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    processMock.mockResolvedValue({
      persisted: true,
      masteryApplied: false,
      decision: { idempotency: "new", reason: "teacher_led" },
    });
    createHandlerMock.mockReturnValue({ process: processMock });
  });

  it.each(
    [4, 5, 6].flatMap((lessonNumber) =>
      ["guided_practice", "independent_practice"].map((phaseType) => ({ lessonNumber, phaseType })),
    ),
  )(
    "requires a graded Lesson 1-$lessonNumber submission for the same $phaseType phase",
    async ({ lessonNumber, phaseType }) => {
      const lessonSlug = `module-1-lesson-${lessonNumber}`;
      const phaseNumber = 5;
      const options = {
        lessonSlug,
        phaseNumber,
        phaseType,
        phaseMetadata: { [`lesson1${lessonNumber}Example`]: 1 },
        phaseSections: [
          {
            sectionType: "activity",
            content: {
              componentKey: "lesson-1-1-practice",
              activityId: TEACHER_SOURCE_ACTIVITY_ID,
            },
          },
        ],
      };
      for (const practiceSubmissionData of [
        undefined,
        { status: "pending", mode: phaseType },
        { status: "graded", mode: "worked_example" },
      ]) {
        const harness = createContextHarness({ ...options, practiceSubmissionData });
        await expect(runCompletion(harness, lessonSlug, phaseNumber)).rejects.toThrow(
          "Submit your practice responses before continuing.",
        );
        expect(harness.inserts).toHaveLength(0);
      }

      const harness = createContextHarness({
        ...options,
        practiceSubmissionData: { status: "graded", mode: phaseType },
      });
      await expect(runCompletion(harness, lessonSlug, phaseNumber)).resolves.toEqual({
        success: true,
        nextPhaseUnlocked: true,
      });
      expect(harness.inserts.some(({ table }) => table === "student_progress")).toBe(true);
    },
  );

  it("rejects phase 4 when the selected Worked activity is not available", async () => {
    const harness = createContextHarness({
      lessonSlug: "module-1-lesson-1",
      phaseNumber: 4,
    });

    await expect(runCompletion(harness, "module-1-lesson-1", 4)).rejects.toThrow(
      "Selected Worked activity is not available",
    );

    expect(harness.queryCalls).toContainEqual({
      table: "phase_versions",
      index: "by_lesson_version_and_phase",
    });
    expect(harness.inserts).toHaveLength(0);
    expect(harness.patches).toHaveLength(0);
    expect(createHandlerMock).not.toHaveBeenCalled();
    expect(processMock).not.toHaveBeenCalled();
  });

  it.each([
    ["module-1-lesson-1", 3],
    ["module-5-lesson-3", 4],
  ] as const)(
    "writes only progress for %s phase %i even with a client-selected standard",
    async (lessonSlug, phaseNumber) => {
      const harness = createContextHarness({ lessonSlug, phaseNumber });
      const request = {
        userId: STUDENT_ID,
        lessonId: lessonSlug,
        phaseNumber,
        timeSpent: 60,
        idempotencyKey: "complete",
        linkedStandardId: "CCSS.MATH.HSF.IF.C.7",
      };
      await expect(completePhaseHandler(harness.ctx, request)).resolves.toEqual({
        success: true,
        nextPhaseUnlocked: true,
      });
      expect(harness.queryCalls).not.toContainEqual({
        table: "competency_standards",
        index: "by_code",
      });
      expect(harness.inserts.map(({ table }) => table)).toEqual(["student_progress"]);
      expect(harness.patches).toHaveLength(0);
      expect(createHandlerMock).not.toHaveBeenCalled();
    },
  );
});
