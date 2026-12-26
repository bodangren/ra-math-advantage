import { describe, expect, it } from "vitest";

import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { buildLessonContinueState } from "@/lib/student/lesson-runtime";

function unit(
  unitNumber: number,
  phases: [completed: number, updatedAt?: number][],
): StudentDashboardUnit {
  return {
    unitNumber,
    unitTitle: "Unit " + unitNumber,
    lessons: phases.map(([completedPhases, lastProgressAt], index) => {
      const slug = "unit-" + unitNumber + "-lesson-" + (index + 1);
      return {
        id: slug,
        unitNumber,
        title: slug,
        slug,
        completedPhases,
        totalPhases: 4,
        progressPercentage: completedPhases * 25,
        lastProgressAt,
      };
    }),
  };
}

describe("buildStudentDashboardViewModel", () => {
  it("resumes the most recent unfinished lesson on the dashboard and after completion", () => {
    const units = [
      unit(1, [[3, 100]]),
      unit(3, [
        [2, 200],
        [1, 300],
        [4, 400],
      ]),
    ];
    const dashboard = buildStudentDashboardViewModel(units);
    expect(dashboard.nextLesson?.slug).toBe("unit-3-lesson-2");
    expect(dashboard.units[1].nextLesson?.slug).toBe("unit-3-lesson-2");
    expect(buildLessonContinueState(units, "unit-3-lesson-3").recommendedLesson?.slug).toBe(
      "unit-3-lesson-2",
    );
  });

  it("resumes a started first phase without counting it as completed", () => {
    const dashboard = buildStudentDashboardViewModel([unit(1, [[0], [0, 200]])]);
    expect(dashboard.nextLesson).toMatchObject({
      slug: "unit-1-lesson-2",
      actionLabel: "Resume Lesson",
    });
    expect(dashboard.summary).toMatchObject({
      inProgressLessons: 1,
      completedLessons: 0,
      progressPercentage: 0,
    });
  });

  it("starts the next available lesson after the most recent completion, even across units", () => {
    const units = [unit(1, [[0], [4, 300]]), unit(3, [[4, 200], [0], [4, 100]])];
    const dashboard = buildStudentDashboardViewModel(units);
    expect(dashboard.nextLesson?.slug).toBe("unit-3-lesson-2");
    expect(dashboard.units[0].nextLesson?.slug).toBe("unit-1-lesson-1");
  });

  it("returns to an earlier gap after the capstone and skips lessons without published phases", () => {
    const first = unit(1, [[0], [0]]);
    first.lessons[0].totalPhases = 0;
    const dashboard = buildStudentDashboardViewModel([first, unit(9, [[4, 100]])]);
    expect(dashboard.nextLesson?.slug).toBe("unit-1-lesson-2");
  });

  it("uses course order for older records and tied saves", () => {
    expect(buildStudentDashboardViewModel([unit(1, [[1], [2]])]).nextLesson?.slug).toBe(
      "unit-1-lesson-1",
    );
    expect(buildStudentDashboardViewModel([unit(1, [[1], [2, 5], [2, 5]])]).nextLesson?.slug).toBe(
      "unit-1-lesson-2",
    );
    expect(
      buildStudentDashboardViewModel([unit(1, [[0], [4], [0], [4], [0]])]).nextLesson?.slug,
    ).toBe("unit-1-lesson-5");
  });

  it("derives course metrics, unit progress, and next in-progress lesson", () => {
    const units: StudentDashboardUnit[] = [
      {
        unitNumber: 1,
        unitTitle: "Unit 1: Balance by Design",
        lessons: [
          {
            id: "lesson-1",
            unitNumber: 1,
            title: "Lesson 1",
            slug: "unit-1-lesson-1",
            description: "Intro lesson",
            completedPhases: 6,
            totalPhases: 6,
            progressPercentage: 100,
          },
          {
            id: "lesson-2",
            unitNumber: 1,
            title: "Lesson 2",
            slug: "unit-1-lesson-2",
            description: "Resume this lesson",
            completedPhases: 2,
            totalPhases: 6,
            progressPercentage: 33,
          },
        ],
      },
      {
        unitNumber: 2,
        unitTitle: "Unit 2: Flow of Transactions",
        lessons: [
          {
            id: "lesson-3",
            unitNumber: 2,
            title: "Lesson 3",
            slug: "unit-2-lesson-1",
            description: "Not started",
            completedPhases: 0,
            totalPhases: 6,
            progressPercentage: 0,
          },
        ],
      },
    ];

    const viewModel = buildStudentDashboardViewModel(units);

    expect(viewModel.summary.progressPercentage).toBe(44);
    expect(viewModel.summary.completedLessons).toBe(1);
    expect(viewModel.summary.inProgressLessons).toBe(1);
    expect(viewModel.summary.completedUnits).toBe(0);
    expect(viewModel.nextLesson?.title).toBe("Lesson 2");
    expect(viewModel.nextLesson?.actionLabel).toBe("Resume Lesson");
    expect(viewModel.units[0].status).toBe("in_progress");
    expect(viewModel.units[0].completedLessons).toBe(1);
    expect(viewModel.units[0].progressPercentage).toBe(67);
    expect(viewModel.units[0].nextLesson?.slug).toBe("unit-1-lesson-2");
    expect(viewModel.units[1].status).toBe("not_started");
    expect(viewModel.units[1].nextLesson?.actionLabel).toBe("Start Lesson");
  });

  it("weights unit progress by phases instead of averaging lesson percentages", () => {
    const units: StudentDashboardUnit[] = [
      {
        unitNumber: 3,
        unitTitle: "Unit 3",
        lessons: [
          {
            id: "lesson-short",
            unitNumber: 3,
            title: "Short lesson",
            slug: "short-lesson",
            description: null,
            completedPhases: 2,
            totalPhases: 2,
            progressPercentage: 100,
          },
          {
            id: "lesson-long",
            unitNumber: 3,
            title: "Long lesson",
            slug: "long-lesson",
            description: null,
            completedPhases: 0,
            totalPhases: 8,
            progressPercentage: 0,
          },
        ],
      },
    ];

    const viewModel = buildStudentDashboardViewModel(units);

    expect(viewModel.units[0].progressPercentage).toBe(20);
    expect(viewModel.summary.progressPercentage).toBe(20);
  });

  it("returns no next lesson when course is fully complete", () => {
    const units: StudentDashboardUnit[] = [
      {
        unitNumber: 1,
        unitTitle: "Unit 1",
        lessons: [
          {
            id: "lesson-1",
            unitNumber: 1,
            title: "Lesson 1",
            slug: "unit-1-lesson-1",
            description: null,
            completedPhases: 4,
            totalPhases: 4,
            progressPercentage: 100,
          },
        ],
      },
    ];

    const viewModel = buildStudentDashboardViewModel(units);

    expect(viewModel.summary.progressPercentage).toBe(100);
    expect(viewModel.summary.completedUnits).toBe(1);
    expect(viewModel.summary.completedLessons).toBe(1);
    expect(viewModel.nextLesson).toBeNull();
    expect(viewModel.units[0].status).toBe("completed");
  });

  it("handles an empty dashboard without crashing", () => {
    const viewModel = buildStudentDashboardViewModel([]);

    expect(viewModel.summary.totalLessons).toBe(0);
    expect(viewModel.summary.progressPercentage).toBe(0);
    expect(viewModel.nextLesson).toBeNull();
    expect(viewModel.units).toEqual([]);
  });
});
