import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const claims = vi.hoisted(() => vi.fn().mockResolvedValue(null));
vi.mock("@/lib/auth/server", () => ({ getServerSessionClaims: claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchQuery: vi.fn().mockResolvedValue([
    {
      unitNumber: 0,
      title: "Unit 0",
      description: "",
      objectives: [],
      lessons: [
        { id: "custom", title: "Class activity", slug: "custom", description: null, orderIndex: 0 },
      ],
    },
    {
      unitNumber: 1,
      title: "Unit 1",
      description: "Explore quadratic functions and complex numbers.",
      objectives: ["Solve quadratics", "Work with complex numbers"],
      lessons: [
        {
          id: "l1",
          title: "Intro to Quadratics",
          slug: "intro-quadratics",
          description: null,
          orderIndex: 1,
        },
      ],
    },
    {
      unitNumber: 2,
      title: "Polynomials",
      description: "Polynomial functions and operations.",
      objectives: [],
      lessons: [
        {
          id: "l2",
          title: "Polynomial Basics",
          slug: "polynomial-basics",
          description: null,
          orderIndex: 1,
        },
      ],
    },
  ]),
  api: { public: { getCurriculum: "mock" } },
}));

describe("CurriculumPage", () => {
  it("links every published lesson, including the last lesson in a long module", async () => {
    const { fetchQuery } = await import("@/lib/convex/server");
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    const lessons = Array.from({ length: 7 }, (_, i) => ({
      id: "lesson" + i,
      slug: "module-9-lesson-" + (i + 1),
      title: "Angles " + (i + 1),
      orderIndex: i + 1,
    }));
    vi.mocked(fetchQuery).mockResolvedValueOnce([{ unitNumber: 9, lessons }]);
    render(await CurriculumPage({ params: Promise.resolve({ course: "im3" }) }));
    const links = screen.getByRole("article").querySelectorAll("a");
    expect(links).toHaveLength(lessons.length);
    for (const [i, lesson] of lessons.entries()) {
      expect(links[i]).toHaveAccessibleName("Lesson 9." + (i + 1) + " " + lesson.title);
      expect(links[i]).toHaveAttribute("href", "/student/im3/lesson/" + lesson.slug);
      expect(links[i]).toHaveClass("underline");
    }
    expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/auth/login");
    expect(screen.queryByText(/more lessons/)).toBeNull();
  });

  it("omits the sign-in block for a signed-in student", async () => {
    claims.mockResolvedValueOnce({ role: "student" });
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    render(await CurriculumPage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.queryByRole("link", { name: /sign in/i })).toBeNull();
    expect(screen.queryByText(/Ready to begin/)).toBeNull();
    expect(screen.getByRole("link", { name: /Intro to Quadratics/ })).toHaveAttribute(
      "href",
      "/student/im3/lesson/intro-quadratics",
    );
  });

  it("reports an empty catalog when there are no published course lessons", async () => {
    const { fetchQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchQuery).mockResolvedValueOnce([]);
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    render(await CurriculumPage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText("No published lessons are available.")).toBeVisible();
    expect(screen.queryByText(/0 modules across/)).toBeNull();
  });
  it("reads the published curriculum on each request", async () => {
    const page = await import("@/app/curriculum/[course]/page");
    expect(page).toHaveProperty("dynamic", "force-dynamic");
  });

  it("renders course title heading", async () => {
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    const jsx = await CurriculumPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/curriculum/i);
  });

  it("uses practice test names for numbered modules and labels the lessons", async () => {
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    const jsx = await CurriculumPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(
      screen.getByRole("heading", { name: "Quadratic Functions and Complex Numbers" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Polynomials and Polynomial Functions" }),
    ).toBeVisible();
    expect(screen.getByText("Module 1")).toBeVisible();
    expect(screen.getByText("Lesson 1.1")).toBeVisible();
    expect(screen.queryByText(/^Unit \d+$/)).toBeNull();
  });

  it("uses the active theme for each module and its lessons", async () => {
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    render(await CurriculumPage({ params: Promise.resolve({ course: "im3" }) }));
    const modules = screen.getAllByRole("article");
    expect(screen.queryByText("Class activity")).toBeNull();
    expect(screen.getByText(/2 modules in this course/)).toBeVisible();
    expect(modules).toHaveLength(2);
    for (const card of modules) {
      expect(card).toHaveClass("bg-card", "text-card-foreground");
      expect(card).not.toHaveClass("bg-white");
    }
    expect(
      screen.getByRole("article", { name: "Quadratic Functions and Complex Numbers" }),
    ).toHaveTextContent("Intro to Quadratics");
  });

  it("renders lesson titles", async () => {
    const { default: CurriculumPage } = await import("@/app/curriculum/[course]/page");
    const jsx = await CurriculumPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByText(/intro to quadratics/i)).toBeInTheDocument();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
