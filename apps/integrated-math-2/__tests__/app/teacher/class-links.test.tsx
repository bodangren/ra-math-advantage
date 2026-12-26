import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import ClassPage from "@/app/teacher/classes/[id]/page";
import CurriculumReview from "@/app/admin/curriculum/page";
import DraftPreview from "@/app/admin/curriculum/[id]/page";
const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
  requireAdminSessionClaims: async () => ({ sub: "admin" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  fetchQuery: async () => [],
  api: { public: { getCurriculum: "curriculum" } },
  internal: {
    classes: { getClass: "class" },
    publication: { listDrafts: "list", previewDraft: "preview" },
  },
}));
vi.mock("@/app/teacher/actions", () => ({ assignLesson: vi.fn() }));
vi.mock("@/app/admin/curriculum/actions", () => ({ publishDraft: vi.fn() }));

it("shows class code instructions, copy control and visible links for a roster and its next page", async () => {
  query.mockResolvedValueOnce({
    name: "Room",
    joinCode: "ABCDEFGH",
    students: [{ id: "learner", name: "Robin" }],
    nextCursor: "next/",
  });
  render(
    await ClassPage({ params: Promise.resolve({ id: "room" }), searchParams: Promise.resolve({}) }),
  );
  expect(screen.getByText("ABCDEFGH")).toBeVisible();
  expect(screen.getByText(/register.*dashboard/i)).toBeVisible();
  expect(screen.getByRole("button", { name: "Copy" })).toBeVisible();
  const links = screen.getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/teacher/dashboard",
    "/teacher/gradebook?classId=room",
    "/teacher/students/learner?classId=room",
    "/teacher/classes/room?cursor=next%2F",
  ]);
  for (const link of links) expect(link).toHaveClass("underline");
});
it("marks unavailable sign-in without hiding the student's saved answers link", async () => {
  query.mockResolvedValueOnce({
    name: "Room",
    joinCode: "",
    students: [
      { id: "learner", name: "Lee (@learner)", signInUnavailable: true },
      { id: "other", name: "Lee (@other)" },
    ],
  });
  render(
    await ClassPage({ params: Promise.resolve({ id: "room" }), searchParams: Promise.resolve({}) }),
  );
  const link = screen.getByRole("link", { name: "Lee (@learner)" });
  expect(link).toHaveAttribute("href", "/teacher/students/learner?classId=room");
  expect(screen.getByText("Sign-in unavailable").closest("li")).toBe(link.closest("li"));
});
it("omits code actions on legacy classes without a join code", async () => {
  query.mockResolvedValueOnce({ name: "Room", joinCode: "", students: [] });
  render(
    await ClassPage({ params: Promise.resolve({ id: "room" }), searchParams: Promise.resolve({}) }),
  );
  expect(screen.getByText("This class has no registration code.")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
  expect(screen.queryByText(/register.*dashboard/i)).toBeNull();
});
it("underlines draft titles, navigation and source worksheets", async () => {
  const draft = {
    id: "revision",
    title: "Triangles",
    unitNumber: 1,
    slug: "module-1-lesson-1",
    version: 2,
    status: "draft",
    phases: [],
  };
  query
    .mockResolvedValueOnce({ drafts: [draft], nextCursor: "next/" })
    .mockResolvedValueOnce(draft);
  const view = render(await CurriculumReview({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: /Triangles/ })).toHaveAttribute(
    "href",
    "/admin/curriculum/revision",
  );
  for (const link of screen.getAllByRole("link")) expect(link).toHaveClass("underline");
  view.rerender(
    await DraftPreview({
      params: Promise.resolve({ id: "revision" }),
      searchParams: Promise.resolve({}),
    }),
  );
  expect(screen.getByRole("link", { name: /Open the original worksheet/ })).toHaveAttribute(
    "href",
    "/curriculum/worksheets/Int2_0101_practice.pdf",
  );
  for (const link of screen.getAllByRole("link")) expect(link).toHaveClass("underline");
});
