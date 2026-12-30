import { beforeEach, describe, expect, it, vi } from "vitest";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";
import { capstoneSlug } from "@/lib/curriculum/capstone-calendar";
import { businessSkills } from "@/lib/learning-evidence/skill-progress";
import { notFound, redirect } from "next/navigation";
import { render, screen } from "@testing-library/react";

const {
  mockRequireTeacherSessionClaims,
  mockFetchInternalQuery,
  mockTeacherLessonPlanPageContent,
} = vi.hoisted(() => ({
  mockRequireTeacherSessionClaims: vi.fn(),
  mockFetchInternalQuery: vi.fn(),
  mockTeacherLessonPlanPageContent: vi.fn(
    (props: { capstoneReview?: React.ReactNode; empty: boolean; lesson: { title: string } }) => (
      <div data-testid="teacher-lesson-plan-shell">
        <span>{props.lesson.title}</span>
        {props.capstoneReview}
        <span>{props.empty ? "empty" : "ready"}</span>
      </div>
    ),
  ),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: mockRequireTeacherSessionClaims,
}));

vi.mock("@/lib/convex/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/convex/server")>("@/lib/convex/server");
  return {
    ...actual,
    fetchInternalQuery: mockFetchInternalQuery,
    internal: {
      teacher: {
        getTeacherLessonMonitoringData: "internal.teacher.getTeacherLessonMonitoringData",
      },
    },
  };
});

vi.mock("@/components/teacher/TeacherLessonPlanPageContent", () => ({
  TeacherLessonPlanPageContent: mockTeacherLessonPlanPageContent,
}));

const successResponse = {
  status: "success" as const,
  unitNumber: 2,
  lesson: {
    id: "lesson-2",
    unitNumber: 2,
    title: "Lesson 2",
    slug: "lesson-2",
    description: "Lesson description",
    learningObjectives: ["Explain the workflow"],
    orderIndex: 2,
    metadata: { duration: 45 },
  },
  phases: [],
  unitLessons: [
    { id: "lesson-1", title: "Lesson 1", orderIndex: 1 },
    { id: "lesson-2", title: "Lesson 2", orderIndex: 2 },
  ],
};

const { default: TeacherLessonPage, generateMetadata } =
  await import("../../../../../../../app/teacher/units/[unitNumber]/lessons/[lessonId]/page");

describe("TeacherLessonPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRequireTeacherSessionClaims.mockResolvedValue({
      sub: "teacher_profile_1",
      username: "teacher_one",
      role: "teacher",
      iat: 1,
      exp: 2,
    });
    mockFetchInternalQuery.mockResolvedValue(successResponse);
  });

  it("names the teacher lesson in the browser tab", async () => {
    const params = Promise.resolve({ unitNumber: "1", lessonId: "lesson-2" });
    expect(await generateMetadata({ params })).toEqual({ title: "Lesson plan | Lesson 2" });
  });
  it.each(capstoneWeeks.map(({ skills }, index) => ({ week: index + 1, skills })))(
    "links Week $week to its class skills without a student workbook link",
    async ({ week, skills }) => {
      const lesson = {
        ...successResponse.lesson,
        unitNumber: 9,
        slug: capstoneSlug(week),
        orderIndex: week,
      };
      mockFetchInternalQuery.mockResolvedValue({
        ...successResponse,
        unitNumber: 9,
        lesson,
        phases: [
          { id: "brief", phaseNumber: 1, sections: [], estimatedMinutes: 40, title: "Brief" },
        ],
      });
      render(
        await TeacherLessonPage({
          params: Promise.resolve({ unitNumber: "9", lessonId: lesson.id }),
        }),
      );
      expect(screen.getByText("Class skills for this week")).toBeVisible();
      expect(screen.getByText(/group work earns no mastery credit/i)).toBeInTheDocument();
      expect(new Set(skills).size).toBeGreaterThan(0);
      expect(screen.getAllByRole("link", { hidden: true })).toHaveLength(skills.length);
      for (const id of skills) {
        const skill = businessSkills.find((item) => item.id === id)!;
        expect(screen.getByText(skill.title).closest("a")).toHaveAttribute(
          "href",
          "/teacher/skills?unit=" + skill.metadata.module + "#" + id,
        );
      }
    },
  );

  it("returns notFound for an invalid unit number", async () => {
    await expect(
      TeacherLessonPage({
        params: Promise.resolve({ unitNumber: "abc", lessonId: "lesson-1" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFound).toHaveBeenCalled();
  });

  it("loads the lesson drill-down from an internal teacher query", async () => {
    const page = await TeacherLessonPage({
      params: Promise.resolve({ unitNumber: "2", lessonId: "lesson-2" }),
    });

    expect(page).toBeDefined();
    expect(mockFetchInternalQuery).toHaveBeenCalledWith(
      "internal.teacher.getTeacherLessonMonitoringData",
      {
        userId: "teacher_profile_1",
        unitNumber: 2,
        lessonId: "lesson-2",
      },
    );
  });

  it("redirects unauthenticated users to login", async () => {
    mockRequireTeacherSessionClaims.mockRejectedValue(
      new Error("NEXT_REDIRECT:/auth/login?redirect=/teacher/units/2/lessons/lesson-2"),
    );

    await expect(
      TeacherLessonPage({
        params: Promise.resolve({ unitNumber: "2", lessonId: "lesson-2" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/auth/login?redirect=/teacher/units/2/lessons/lesson-2");

    expect(mockRequireTeacherSessionClaims).toHaveBeenCalledWith(
      "/teacher/units/2/lessons/lesson-2",
    );
  });

  it("redirects teachers back to the dashboard when the query reports unauthorized", async () => {
    mockFetchInternalQuery.mockResolvedValue({ status: "unauthorized" });

    await expect(
      TeacherLessonPage({
        params: Promise.resolve({ unitNumber: "2", lessonId: "lesson-2" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT:/teacher");

    expect(redirect).toHaveBeenCalledWith("/teacher");
  });

  it("returns notFound when the lesson is missing from the requested unit", async () => {
    mockFetchInternalQuery.mockResolvedValue({ status: "not_found" });

    await expect(
      TeacherLessonPage({
        params: Promise.resolve({ unitNumber: "2", lessonId: "lesson-missing" }),
      }),
    ).rejects.toThrow("NEXT_NOT_FOUND");

    expect(notFound).toHaveBeenCalled();
  });

  it("renders a stable empty-state shell when the lesson has no published phases", async () => {
    const page = await TeacherLessonPage({
      params: Promise.resolve({ unitNumber: "2", lessonId: "lesson-2" }),
    });

    render(page);

    expect(screen.getByTestId("teacher-lesson-plan-shell")).toBeInTheDocument();
    expect(screen.getByText("Lesson 2")).toBeInTheDocument();
    expect(screen.getByText("empty")).toBeInTheDocument();
  });
});
