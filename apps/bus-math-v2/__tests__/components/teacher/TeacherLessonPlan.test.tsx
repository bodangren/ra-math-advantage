import { renderToString } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TeacherLessonPlan } from "../../../components/teacher/TeacherLessonPlan";
import { type Lesson } from "@/lib/schemas/validators";
import type { TeacherPublishedPhase } from "@/lib/teacher/lesson-monitoring";

describe("TeacherLessonPlan", () => {
  const mockLesson: Lesson = {
    id: "123e4567-e89b-12d3-a456-426614174000",
    unitNumber: 1,
    title: "Introduction to Accounting Equation",
    slug: "intro-to-accounting-equation",
    description:
      "Students will learn the fundamental accounting equation and how to apply it to real business scenarios.",
    learningObjectives: [
      "Identify the key components of the accounting equation",
      "Explain why accurate financial records are essential",
      "Apply the accounting equation to business transactions",
    ],
    orderIndex: 1,
    metadata: {
      duration: 45,
      difficulty: "beginner",
      tags: ["accounting-equation", "fundamentals", "business-transactions"],
    },
    createdAt: new Date("2025-01-01"),
    updatedAt: new Date("2025-01-01"),
  };

  const mockPhases: TeacherPublishedPhase[] = [
    {
      id: "phase-1",
      lessonId: mockLesson.id,
      phaseNumber: 1,
      title: "Hook",
      contentBlocks: [
        {
          id: "1",
          type: "markdown",
          content: "Students watch an introduction video about a startup business.",
        },
      ],
      estimatedMinutes: 8,
      metadata: {
        color: "red",
        icon: "play",
        phaseType: "intro",
      },
      createdAt: new Date("2025-01-01"),
      updatedAt: new Date("2025-01-01"),
    },
    {
      id: "phase-2",
      lessonId: mockLesson.id,
      phaseNumber: 2,
      title: "Introduction",
      contentBlocks: [
        {
          id: "2",
          type: "markdown",
          content: "Brief overview of the accounting equation.",
        },
        {
          id: "3",
          type: "callout",
          variant: "why-this-matters",
          content:
            "Understanding the **accounting equation** is foundational to all business operations.",
        },
      ],
      estimatedMinutes: 10,
      metadata: {
        color: "blue",
        icon: "book",
        phaseType: "intro",
      },
      createdAt: new Date("2025-01-01"),
      updatedAt: new Date("2025-01-01"),
    },
  ];

  it("uses one heading and the published phase estimates", () => {
    render(<TeacherLessonPlan lesson={mockLesson} phases={mockPhases} lessonNumber={1} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Unit 1, Lesson 1: Introduction to Accounting Equation",
    );
    expect(screen.getByText("18 minutes")).toBeVisible();
    expect(screen.getByText("8 min")).toBeVisible();
    expect(screen.getByText("10 min")).toBeVisible();
    expect(screen.getByText(/Identify the key components/)).toBeVisible();
    expect(screen.getByText(/Students will learn the fundamental/)).toBeVisible();
    expect(screen.getByText(/Students watch an introduction video/)).toBeVisible();
    expect(screen.getByText("Why This Matters")).toBeVisible();
    expect(screen.getByText("accounting equation").tagName).toBe("STRONG");
    expect(screen.getByText("Accounting equation")).toBeVisible();
    expect(
      screen.queryByText(
        /Teaching Strategies|Teaching Tips|Differentiation Strategies|Required Materials|Timing Guidance/,
      ),
    ).toBeNull();
  });

  it("reserves time for individual defenses and independent writing in Week 13", () => {
    const lesson = { ...mockLesson, unitNumber: 9 };
    const { rerender } = render(<TeacherLessonPlan lesson={lesson} lessonNumber={12} />);
    expect(screen.queryByText("Presentation schedule")).toBeNull();
    rerender(<TeacherLessonPlan lesson={lesson} lessonNumber={13} />);
    expect(screen.getByText("Presentation schedule")).toBeVisible();
    const schedule = screen.getByText("Presentation schedule").parentElement;
    expect(schedule).toHaveTextContent(/14 minutes/);
    expect(schedule).toHaveTextContent(/each student/);
    expect(schedule).toHaveTextContent(/40 minutes.*reflection/);
  });

  it("omits invented duration and default concepts and labels the capstone", () => {
    render(
      <TeacherLessonPlan
        lesson={{
          ...mockLesson,
          unitNumber: 9,
          metadata: { ...mockLesson.metadata!, tags: ["curriculum"] },
          learningObjectives: null,
        }}
        lessonNumber={1}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Capstone");
    expect(
      screen.queryByText(/Unit 9|minutes|Key concepts|Learning objectives|curriculum/i),
    ).toBeNull();
  });

  it("renders the published materials and opens a phase preview without embedding an editable activity", () => {
    const phase: TeacherPublishedPhase = {
      ...mockPhases[1],
      contentBlocks: [
        { id: "m", type: "markdown", content: "## Debit accounts\n\nCheck **cash**." },
        {
          id: "v",
          type: "video",
          props: { videoUrl: "https://example.com/lesson", duration: 100 },
        },
        {
          id: "i",
          type: "image",
          props: {
            imageUrl: "https://example.com/example.png",
            alt: "Balance sheet",
            caption: "Example ledger",
          },
        },
        {
          id: "a",
          type: "activity",
          activityId: "private-id",
          required: true,
          activityTitle: "Post cash entries",
        },
        { id: "b", type: "activity", activityId: "missing", required: false, activityTitle: null },
      ],
    };
    const { container } = render(
      <TeacherLessonPlan lesson={mockLesson} phases={[phase]} lessonNumber={1} />,
    );
    expect(screen.getByRole("heading", { name: "Debit accounts" })).toBeVisible();
    expect(screen.getByText("cash").tagName).toBe("STRONG");
    expect(screen.getByRole("button", { name: /Load Video/i })).toBeVisible();
    expect(screen.getByRole("img", { name: "Balance sheet" })).toBeVisible();
    expect(screen.getByText("Example ledger")).toBeVisible();
    expect(screen.getByText("Post cash entries")).toBeVisible();
    expect(screen.getByText("Post cash entries").closest(".print\\:hidden")).toBeNull();
    expect(screen.getByRole("link", { name: /Preview as student/ })).toHaveClass("print:hidden");
    expect(
      screen.getByRole("link", { name: /Preview as student.*Post cash entries/i }),
    ).toHaveAttribute("href", "/student/lesson/intro-to-accounting-equation?phase=2");
    expect(screen.getByText("This activity is unavailable.")).toBeVisible();
    expect(container.textContent).not.toMatch(/private-id|Content coming soon|##|\*\*/);
    expect(container.querySelector("input,a[download]")).toBeNull();
  });

  it("disables navigation until the browser can handle a lesson change", () => {
    const html = renderToString(
      <TeacherLessonPlan
        lesson={mockLesson}
        lessonNumber={2}
        onLessonChange={vi.fn()}
        onNavigate={vi.fn()}
        availableLessons={[
          { number: 1, title: "First" },
          { number: 2, title: "Current" },
          { number: 3, title: "Last" },
        ]}
      />,
    );
    const initial = new DOMParser().parseFromString(html, "text/html");
    expect(initial.querySelector("select")?.disabled).toBe(true);
    expect(initial.querySelectorAll("button[disabled]")).toHaveLength(2);
  });

  it("uses real lesson destinations for the controls", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onLessonChange = vi.fn();
    render(
      <TeacherLessonPlan
        lesson={mockLesson}
        lessonNumber={1}
        onNavigate={onNavigate}
        onLessonChange={onLessonChange}
        availableLessons={[
          { number: 1, title: "First" },
          { number: 3, title: "Next" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "Previous lesson" })).toBeDisabled();
    expect(screen.getByRole("combobox").closest("label")).toHaveClass("print:hidden");
    expect(screen.getByRole("button", { name: "Next lesson" }).parentElement).toHaveClass(
      "print:hidden",
    );
    await user.click(screen.getByRole("button", { name: "Next lesson" }));
    expect(onNavigate).toHaveBeenCalledWith("next");
    await user.selectOptions(screen.getByRole("combobox", { name: "Go to lesson" }), "3");
    expect(onLessonChange).toHaveBeenCalledWith(3);
  });
});
