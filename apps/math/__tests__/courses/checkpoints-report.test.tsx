import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Checkpoints from "@/app/teacher/[course]/checkpoints/page";
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "owner" }),
}));
const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async () => ({ claims: { sub: "owner" }, courseKey: "im1" }),
}));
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
