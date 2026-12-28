import { vi } from "vitest";
import { COURSES } from "@/lib/courses/registry";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

describe("PrefacePage", () => {
  it("renders the course guide heading", async () => {
    const { default: PrefacePage } = await import("@/app/curriculum/[course]/preface/page");
    render(await PrefacePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Course guide");
  });

  it("renders course description content", async () => {
    const { default: PrefacePage } = await import("@/app/curriculum/[course]/preface/page");
    render(await PrefacePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText(/integrated math 3/i)).toBeInTheDocument();
  });
});

vi.mock("@/lib/courses/catalog", async () => {
  const { COURSES } = await import("@/lib/courses/registry");
  return { availableCourses: COURSES, publishedCourses: async () => COURSES };
});
vi.mock("@/lib/convex/server", () => ({
  api: { public: { getCurriculum: "curriculum" } },
  fetchQuery: vi.fn(async (_ref: string, { courseKey }: { courseKey: string }) => [
    { unitNumber: 0, title: "Assignments", lessons: [{ title: "Private item" }] },
    {
      unitNumber: 1,
      title: "Unit 1",
      lessons: [{ title: courseKey + " opening lesson" }, { title: "Next lesson" }],
    },
  ]),
}));
it.each(COURSES)(
  "keeps the guide and published work in $courseKey",
  async ({ courseKey, title, unitLabel }) => {
    const { default: Preface } = await import("@/app/curriculum/[course]/preface/page");
    const { container } = render(await Preface({ params: Promise.resolve({ course: courseKey }) }));
    expect(container).toHaveTextContent(title);
    expect(container).toHaveTextContent(unitLabel + " 1");
    expect(container).toHaveTextContent(courseKey + " opening lesson");
    expect(container).not.toHaveTextContent(/Private item|52 lessons|85%/);
    expect(screen.getByRole("link", { name: /view curriculum/i })).toHaveAttribute(
      "href",
      "/curriculum/" + courseKey,
    );
  },
);
