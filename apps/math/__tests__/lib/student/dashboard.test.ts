import { describe, it, expect } from "vitest";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { buildPublishedUnitProgressRows } from "@/lib/progress/published-curriculum";

describe("direct lesson entry", () => {
  it("does not show a start link for an unpublished lesson with no phases", () => {
    const lesson = {
      id: "empty",
      unitNumber: 1,
      title: "Unpublished",
      slug: "empty",
      completedPhases: 0,
      totalPhases: 0,
      progressPercentage: 0,
      isLocked: false,
    };
    const vm = buildStudentDashboardViewModel([
      { unitNumber: 1, unitTitle: "Unit", lessons: [lesson] },
    ]);
    expect(vm.nextLesson).toBeNull();
    expect(vm.continueUrl).toBeNull();
    expect(vm.units).toEqual([]);
    expect(vm.summary.totalLessons).toBe(0);
  });
  function publishedUnits(
    progressRows: Parameters<typeof buildPublishedUnitProgressRows>[0]["progressRows"],
  ) {
    const lessons = ["first", "other", "selected", "later"].map((slug, index) => ({
      _id: slug,
      slug,
      title: slug,
      unitNumber: index < 2 ? 1 : 2,
      orderIndex: index,
    }));
    const units = buildPublishedUnitProgressRows({
      lessons,
      lessonVersions: [
        ...lessons.map(({ slug }) => ({
          _id: slug,
          lessonId: slug,
          version: 2,
          status: "published",
        })),
        { _id: "old", lessonId: "other", version: 1, status: "published" },
        { _id: "draft", lessonId: "later", version: 3, status: "draft" },
      ],
      phaseVersions: [...lessons.map(({ slug }) => slug), "old", "draft"].flatMap(
        (lessonVersionId) =>
          [3, 1, 2].map((phaseNumber) => ({
            _id: lessonVersionId + phaseNumber,
            lessonVersionId,
            phaseNumber,
            phaseType: phaseNumber === 1 ? "explore" : "assessment",
          })),
      ),
      progressRows,
    });
    return units.map((unit): StudentDashboardUnit => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => ({ ...lesson, isLocked: false })),
    }));
  }

  function dashboard(
    progressRows: Parameters<typeof buildPublishedUnitProgressRows>[0]["progressRows"],
  ) {
    return buildStudentDashboardViewModel(publishedUnits(progressRows));
  }

  it("opens published IM1 lessons across units without assigning or completing them", () => {
    const units = publishedUnits([]);
    const first = units[0].lessons[0];
    units.unshift({
      unitNumber: 0,
      unitTitle: "Class lessons",
      lessons: [{ ...first, id: "custom", unitNumber: 0, slug: "custom" }],
    });
    units[1].lessons.push({ ...first, id: "draft", totalPhases: 0 });
    const vm = buildStudentDashboardViewModel(units, "im1");
    const lessons = vm.units.flatMap((unit) => unit.lessons);
    expect(lessons.map((lesson) => lesson.slug)).toEqual(["first", "other", "selected", "later"]);
    for (const lesson of lessons) {
      expect(lesson.isLocked).toBe(false);
      expect(lesson.isAssigned).toBeFalsy();
    }
    expect(vm.continueUrl).toBe("/student/im1/lesson/first");
    expect(vm.summary).toMatchObject({ completedLessons: 0, inProgressLessons: 0 });
  });

  it("opens an assigned later lesson without passing earlier lessons or unlocking the next", () => {
    const units = publishedUnits([]);
    units[1].lessons[0].isAssigned = true;
    const vm = buildStudentDashboardViewModel(units);
    expect(vm.units[1].nextLesson).toMatchObject({
      slug: "selected",
      isAssigned: true,
      actionLabel: "Start Lesson",
    });
    expect(vm.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.isLocked))).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(vm.continueUrl).toBe("/student/im3/lesson/first?phase=1");
    expect(vm.summary).toMatchObject({
      completedLessons: 0,
      inProgressLessons: 0,
      progressPercentage: 0,
    });
    units[1].lessons[0].isAssigned = false;
    expect(buildStudentDashboardViewModel(units).units[1].lessons[0].isLocked).toBe(true);
  });

  it("keeps custom assignments separate from the first required lesson", () => {
    const units = publishedUnits([]);
    const custom = { ...units[0].lessons[0], unitNumber: 0, slug: "custom", id: "custom" };
    units.unshift({
      unitNumber: 0,
      unitTitle: "Class lessons",
      lessons: [
        { ...custom, id: "draft", totalPhases: 0, isAssigned: true },
        { ...custom, id: "unassigned", hasSavedWork: true },
        { ...custom, isAssigned: true },
      ],
    });
    const vm = buildStudentDashboardViewModel(units);
    expect(vm.units[0].lessons).toEqual([{ ...custom, isAssigned: true, isLocked: false }]);
    expect(vm.units[1].lessons.map((lesson) => lesson.isLocked)).toEqual([false, true]);
    expect(vm.continueUrl).toBe("/student/im3/lesson/first?phase=1");
    expect(vm.summary.progressPercentage).toBe(0);
  });

  it("skips zero-phase rows between published lessons without advancing past unfinished work", () => {
    const units = publishedUnits([]);
    const first = units[0].lessons[0];
    units[0].lessons.splice(1, 0, { ...first, id: "draft", totalPhases: 0, isAssigned: true });
    expect(buildStudentDashboardViewModel(units).units[0].lessons.map((l) => l.isLocked)).toEqual([
      false,
      true,
    ]);
    first.completedPhases = first.totalPhases;
    const vm = buildStudentDashboardViewModel(units);
    expect(vm.continueUrl).toBe("/student/im3/lesson/other?phase=1");
    expect(vm.summary).toMatchObject({ totalLessons: 4, completedLessons: 1 });
  });

  it("resumes the first gap in the selected lesson without credit for a required skip or earlier lessons", () => {
    const vm = dashboard([
      { phaseId: "selected1", status: "skipped" },
      { phaseId: "selected2", status: "skipped" },
      { phaseId: "selected3", status: "completed" },
      { phaseId: "old1", status: "completed" },
      { phaseId: "draft1", status: "completed" },
    ]);
    expect(vm.nextLesson).toMatchObject({
      slug: "selected",
      isLocked: false,
      actionLabel: "Resume Lesson",
    });
    expect(vm.continueUrl).toBe("/student/im3/lesson/selected?phase=2");
    expect(vm.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.isLocked))).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(vm.summary).toMatchObject({ completedLessons: 0, inProgressLessons: 1 });
  });

  it("resumes a started first phase at zero percent without passing it", () => {
    const vm = dashboard([{ phaseId: "selected1", status: "in_progress" }]);
    expect(vm.nextLesson).toMatchObject({
      slug: "selected",
      isLocked: false,
      actionLabel: "Resume Lesson",
      completedPhases: 0,
    });
    expect(vm.continueUrl).toBe("/student/im3/lesson/selected?phase=1");
    expect(vm.summary.progressPercentage).toBe(0);
  });

  it("does not offer locked lessons as unit actions after only a skip", () => {
    const vm = dashboard([{ phaseId: "selected1", status: "skipped" }]);
    expect(vm.units[1].lessons[0].isLocked).toBe(true);
    expect(vm.units[1].nextLesson).toBeNull();
    expect(vm.continueUrl).toBe("/student/im3/lesson/first?phase=1");
  });

  it("keeps a completed direct lesson available for review and applies the usual next lesson rule", () => {
    const vm = dashboard(
      [1, 2, 3].map((n) => ({ phaseId: "selected" + n, status: "completed" as const })),
    );
    expect(vm.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.isLocked))).toEqual([
      false,
      true,
      false,
      false,
    ]);
    expect(vm.summary.completedLessons).toBe(1);
  });
});

describe("buildStudentDashboardViewModel", () => {
  describe("estimatedMinutes", () => {
    it("includes estimatedMinutes sum from lessons", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Intro to Quadratics",
              slug: "intro",
              description: null,
              completedPhases: 0,
              totalPhases: 6,
              progressPercentage: 0,
              estimatedMinutes: 85,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].estimatedMinutes).toBe(85);
    });

    it("sums estimatedMinutes across all phases for a lesson", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 3,
              totalPhases: 6,
              progressPercentage: 50,
              estimatedMinutes: 120,
              isLocked: false,
            },
            {
              id: "l2",
              unitNumber: 1,
              title: "Lesson 2",
              slug: "lesson-2",
              description: null,
              completedPhases: 0,
              totalPhases: 4,
              progressPercentage: 0,
              estimatedMinutes: 60,
              isLocked: true,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].estimatedMinutes).toBe(120);
      expect(vm.units[0].lessons[1].estimatedMinutes).toBe(60);
    });

    it("handles missing estimatedMinutes as undefined", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 0,
              totalPhases: 6,
              progressPercentage: 0,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].estimatedMinutes).toBeUndefined();
    });
  });

  describe("lesson lock/unlock state", () => {
    it("marks first lesson as unlocked", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 0,
              totalPhases: 6,
              progressPercentage: 0,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].isLocked).toBe(false);
    });

    it("marks subsequent lessons as locked when prior lesson not complete", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 3,
              totalPhases: 6,
              progressPercentage: 50,
              isLocked: false,
            },
            {
              id: "l2",
              unitNumber: 1,
              title: "Lesson 2",
              slug: "lesson-2",
              description: null,
              completedPhases: 0,
              totalPhases: 4,
              progressPercentage: 0,
              isLocked: true,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].isLocked).toBe(false);
      expect(vm.units[0].lessons[1].isLocked).toBe(true);
    });

    it("unlocks lesson when prior lesson assessment phase is complete", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 6,
              totalPhases: 6,
              progressPercentage: 100,
              isLocked: false,
            },
            {
              id: "l2",
              unitNumber: 1,
              title: "Lesson 2",
              slug: "lesson-2",
              description: null,
              completedPhases: 0,
              totalPhases: 4,
              progressPercentage: 0,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.units[0].lessons[0].isLocked).toBe(false);
      expect(vm.units[0].lessons[1].isLocked).toBe(false);
    });
  });

  describe("continueUrl smart navigation", () => {
    it("provides continueUrl to first lesson phase 1 when no progress", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 0,
              totalPhases: 6,
              progressPercentage: 0,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.continueUrl).toBe("/student/im3/lesson/lesson-1?phase=1");
    });

    it("provides continueUrl to in-progress lesson at first incomplete phase", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 3,
              totalPhases: 6,
              progressPercentage: 50,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.continueUrl).toBe("/student/im3/lesson/lesson-1?phase=4");
    });

    it("does not send the student back to the dashboard after the final lesson", () => {
      const units: StudentDashboardUnit[] = [
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Lesson 1",
              slug: "lesson-1",
              description: null,
              completedPhases: 6,
              totalPhases: 6,
              progressPercentage: 100,
              isLocked: false,
            },
          ],
        },
      ];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.allLessonsComplete).toBe(true);
      expect(vm.nextLesson).toBeNull();
      expect(vm.continueUrl).toBeNull();
    });

    it("does not treat a finished custom assignment as a completed course", () => {
      const vm = buildStudentDashboardViewModel([
        {
          unitNumber: 0,
          unitTitle: "Class assignments",
          lessons: [
            {
              id: "custom",
              unitNumber: 0,
              title: "Extension",
              slug: "extension",
              isAssigned: true,
              completedPhases: 1,
              totalPhases: 1,
              progressPercentage: 100,
              isLocked: false,
            },
          ],
        },
      ]);
      expect(vm.allLessonsComplete).toBe(false);
      expect(vm.continueUrl).toBeNull();
    });

    it("returns null continueUrl when no lessons exist", () => {
      const units: StudentDashboardUnit[] = [];

      const vm = buildStudentDashboardViewModel(units);

      expect(vm.allLessonsComplete).toBe(false);
      expect(vm.continueUrl).toBeNull();
    });
  });
});
