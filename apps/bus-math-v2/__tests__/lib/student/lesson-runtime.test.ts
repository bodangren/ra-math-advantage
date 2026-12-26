import { describe, expect, it } from "vitest";

import {
  buildLessonLinks,
  buildLessonContinueState,
  resolveLessonLandingPhase,
} from "@/lib/student/lesson-runtime";
import type { StudentDashboardUnit } from "@/lib/student/dashboard";

describe("resolveLessonLandingPhase", () => {
  it("returns first incomplete phase for partially completed lessons", () => {
    expect(
      resolveLessonLandingPhase({
        totalPhases: 4,
        completedPhaseNumbers: new Set([1, 2]),
      }),
    ).toBe(3);
  });

  it("opens a completed lesson at the start for review", () => {
    expect(
      resolveLessonLandingPhase({
        totalPhases: 4,
        completedPhaseNumbers: new Set([1, 2, 3, 4]),
      }),
    ).toBe(1);
  });
});

describe("buildLessonContinueState", () => {
  const units: StudentDashboardUnit[] = [
    {
      unitNumber: 1,
      unitTitle: "Unit 1",
      lessons: [
        {
          id: "lesson-1",
          unitNumber: 1,
          title: "Lesson 1",
          slug: "lesson-1",
          description: "Completed current lesson",
          completedPhases: 4,
          totalPhases: 4,
          progressPercentage: 100,
        },
        {
          id: "lesson-2",
          unitNumber: 1,
          title: "Lesson 2",
          slug: "lesson-2",
          description: "Recommended next lesson",
          completedPhases: 0,
          totalPhases: 4,
          progressPercentage: 0,
        },
      ],
    },
  ];

  it("reuses dashboard next lesson recommendation when current lesson is complete", () => {
    expect(buildLessonContinueState(units, "lesson-1")).toEqual({
      recommendedLesson: {
        unitNumber: 1,
        title: "Lesson 2",
        slug: "lesson-2",
        description: "Recommended next lesson",
        actionLabel: "Start Lesson",
      },
    });
  });

  it("suppresses recommendation when current lesson is still dashboard next lesson", () => {
    expect(buildLessonContinueState(units, "lesson-2")).toEqual({
      recommendedLesson: null,
    });
  });

  it("returns in-progress lesson when viewing a completed lesson", () => {
    const mixedUnits: StudentDashboardUnit[] = [
      {
        unitNumber: 1,
        unitTitle: "Unit 1",
        lessons: [
          {
            id: "lesson-1",
            unitNumber: 1,
            title: "Lesson 1",
            slug: "lesson-1",
            description: "Completed lesson 1",
            completedPhases: 4,
            totalPhases: 4,
            progressPercentage: 100,
          },
          {
            id: "lesson-2",
            unitNumber: 1,
            title: "Lesson 2",
            slug: "lesson-2",
            description: "In-progress lesson 2",
            completedPhases: 2,
            totalPhases: 4,
            progressPercentage: 50,
          },
          {
            id: "lesson-3",
            unitNumber: 1,
            title: "Lesson 3",
            slug: "lesson-3",
            description: "Not started lesson 3",
            completedPhases: 0,
            totalPhases: 4,
            progressPercentage: 0,
          },
        ],
      },
    ];

    expect(buildLessonContinueState(mixedUnits, "lesson-1")).toEqual({
      recommendedLesson: {
        unitNumber: 1,
        title: "Lesson 2",
        slug: "lesson-2",
        description: "In-progress lesson 2",
        actionLabel: "Resume Lesson",
      },
    });
  });
});

it("gets only adjacent published links across unit and capstone boundaries", () => {
  const units = [
    {
      lessons: [
        { slug: "first", title: "First", extra: true },
        { slug: "final", title: "Final" },
      ],
    },
    { lessons: [{ slug: "capstone", title: "Pitch" }] },
  ];
  expect(buildLessonLinks(units, "final")).toEqual({
    position: 2,
    total: 2,
    previous: { slug: "first", title: "First" },
    next: { slug: "capstone", title: "Pitch" },
  });
  expect(buildLessonLinks(units, "first")?.previous).toBeNull();
  expect(buildLessonLinks(units, "capstone")?.next).toBeNull();
  expect(buildLessonLinks(units, "draft")).toBeNull();
});
it("selects the next published lesson for the pending final save without changing progress", () => {
  const lessons = ["gap", "current", "later"].map((slug, i) => ({
    slug,
    title: slug,
    unitNumber: 2,
    id: slug,
    totalPhases: 3,
    completedPhases: i === 1 ? 2 : 0,
    progressPercentage: i === 1 ? 67 : 0,
  }));
  const units = [{ unitTitle: "Sales", unitNumber: 2, lessons }];
  expect(buildLessonContinueState(units, "current").recommendedLesson?.slug).toBe("later");
  expect(lessons[1].completedPhases).toBe(2);
  lessons[0].completedPhases = 1;
  expect(buildLessonContinueState(units, "current").recommendedLesson?.slug).toBe("gap");
});
