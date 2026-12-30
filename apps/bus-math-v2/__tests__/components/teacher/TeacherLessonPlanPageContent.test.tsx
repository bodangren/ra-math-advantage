import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TeacherLessonPlanPageContent } from "@/components/teacher/TeacherLessonPlanPageContent";

// Mock Next.js modules
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("TeacherLessonPlanPageContent", () => {
  const mockViewModel = {
    lesson: {
      id: "lesson1",
      title: "Test Lesson",
      unitNumber: 1,
      lessonNumber: 1,
      slug: "test-lesson",
      description: null,
      learningObjectives: null,
      orderIndex: 1,
      metadata: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    phases: [],
    lessonNumber: 1,
    availableLessons: [],
    lessonHrefByNumber: {},
    previousLessonHref: null,
    nextLessonHref: null,
    empty: true,
    backHref: "",
  };

  it("renders full breadcrumb chain for lesson report", () => {
    render(<TeacherLessonPlanPageContent {...mockViewModel} unitNumber={1} />);

    expect(screen.queryByRole("main")).toBeNull();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("navigation").closest("header")).toHaveClass("print:hidden");
    expect(screen.getByRole("heading", { level: 1 }).closest(".teacher-lesson-plan")).toBeTruthy();
    expect(screen.getByText("Teacher dashboard")).toBeInTheDocument();
    expect(screen.getByText("Course Gradebook")).toBeInTheDocument();
    expect(screen.getByText("Unit 1 Gradebook")).toBeInTheDocument();
    expect(screen.getByText("Lesson 1")).toBeInTheDocument();
  });

  it("shows one descriptive heading, an empty message and no dead navigation", () => {
    render(<TeacherLessonPlanPageContent {...mockViewModel} unitNumber={1} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Unit 1, Lesson 1: Test Lesson",
    );
    expect(screen.getByText("This lesson has no content to show.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Previous lesson" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next lesson" })).toBeDisabled();
    expect(screen.queryByText(/Use this to direct|curriculum publishing/)).toBeNull();
  });
});
