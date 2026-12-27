import { expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Assessments from "@/app/teacher/[course]/assessments/page";
import Checkpoints from "@/app/teacher/[course]/checkpoints/page";
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "owner" }),
}));
const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/catalog", async () => {
  const { COURSES } = await import("@/lib/courses/registry");
  return { availableCourses: COURSES, enrolledCourses: async () => COURSES };
});
vi.mock("@/lib/convex/server", () => ({
  internal: { integrated: { teacherCheckpoints: "report" } },
  fetchInternalQuery: query,
}));
it("shows lesson context separately from checkpoint scores and keeps the class selected", async () => {
  query.mockResolvedValue({
    classes: [{ id: "A", name: "Geometry" }],
    rows: [{ studentId: "s", displayName: "Pat", username: "p", results: ["recovered", "open"] }],
    lessons: [
      {
        id: "L",
        title: "Geometry",
        number: 1,
        standards: [],
        practice: "MP3. Explain a conclusion.",
      },
      { id: "M", title: "Equations", number: 2, standards: ["HSA-REI.B.3"] },
    ],
  });
  render(
    await Checkpoints({
      params: Promise.resolve({ course: "im1" }),
      searchParams: Promise.resolve({ unit: "10", classId: "A" }),
    }),
  );
  expect(query).toHaveBeenCalledWith(
    "report",
    expect.objectContaining({ courseKey: "im1", unitNumber: 10, userId: "owner", classId: "A" }),
  );
  expect(screen.getByText(/MP3. Explain/)).toBeVisible();
  expect(screen.getByText(/HSA-REI.B.3/)).toBeVisible();
  expect(screen.getByText("Correct after review")).toBeVisible();
  expect(screen.getByText("Needs review")).toBeVisible();
  expect(screen.getByRole("link", { name: "14" })).toHaveAttribute(
    "href",
    "/teacher/im1/checkpoints?unit=14&classId=A",
  );
});

it.each([
  ["im1", "HSA-APR.A.1", "2.3", "Independent work"],
  ["im2", "HSA-REI.B.3", "12.4", "Initial test"],
])(
  "opens the %s teacher review only for exact standards in that course",
  async (course, other, lesson, source) => {
    const standards = ["HSA-CED.A.1", "A-CED.A.2", other, "HSF-IF.C.7", "8.G.B.8", "constructor"];
    query.mockResolvedValue({
      classes: [],
      rows: [{ studentId: "s", displayName: "Pat", username: "p", results: ["first"] }],
      lessons: [{ id: "L", title: "Models", number: 1, standards }],
    });
    const params = Promise.resolve({ course });
    const report = render(await Checkpoints({ params, searchParams: Promise.resolve({}) }));
    const header = screen.getByRole("columnheader", { name: /Models/ });
    expect(header).toHaveTextContent(standards.join(", "));
    expect(within(header).getAllByRole("link")).toHaveLength(2);
    const route = "/teacher/" + course + "/assessments?standard=";
    const link = within(header).getByRole("link", { name: "HSA-CED.A.1" });
    expect(link).toHaveAttribute("href", route + "A-CED.A.1&form=review&view=key");
    expect(within(header).getByRole("link", { name: "A-CED.A.2" })).toHaveAttribute(
      "href",
      route + "A-CED.A.2&form=review&view=key",
    );
    expect(screen.getByText(/Standard mastery requires separate evidence/)).toBeVisible();
    expect(screen.queryByText("Solution and scoring")).toBeNull();
    const url = new URL(link.getAttribute("href")!, "https://example.org");
    report.unmount();
    render(
      await Assessments({
        params,
        searchParams: Promise.resolve(Object.fromEntries(url.searchParams)),
      }),
    );
    expect(screen.getByRole("heading", { name: "A-CED.A.1 · Lesson " + lesson })).toBeVisible();
    expect(screen.getByRole("heading", { name: source })).toBeVisible();
    expect(screen.getByText(/Teacher review · Keep private/)).toBeVisible();
  },
);
