import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Dashboard from "@/app/teacher/dashboard/page";
import Gradebook from "@/app/teacher/gradebook/page";

const { query, role } = vi.hoisted(() => ({ query: vi.fn(), role: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher", role: role() ?? "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    teacher: {
      getTeacherDashboardData: "classes",
      getClassPriorities: "priorities",
      getGradebook: "book",
    },
  },
}));
vi.mock("@/app/teacher/actions", () => ({ createClass: vi.fn() }));

beforeEach(() => {
  query.mockReset().mockResolvedValueOnce({ classes: [{ id: "room", name: "Geometry" }] });
});

it("links both teacher lists to the matching class and student, including later pages", async () => {
  query
    .mockResolvedValueOnce({
      students: [
        { id: "first", name: "Lee (@a)", unfinished: 0, review: "ungraded" },
        { id: "started", name: "Started", unfinished: 1 },
      ],
      nextCursor: "next",
    })
    .mockResolvedValueOnce({
      students: [
        {
          id: "last",
          name: "Lee (@b)",
          unfinished: 1,
          inactiveSince: Date.parse("2026-12-01"),
          noWork: true,
        },
        {
          id: "third",
          name: "Tim",
          unfinished: 2,
          review: "missed",
          inactiveSince: Date.parse("2026-12-02"),
        },
      ],
      nextCursor: null,
    });
  render(await Dashboard());
  const review = within(screen.getByRole("region", { name: "To review" }));
  const checkIn = within(screen.getByRole("region", { name: "Check in" }));
  expect(review.getByRole("link", { name: "Lee (@a)" })).toHaveAttribute(
    "href",
    "/teacher/students/first?classId=room",
  );
  expect(review.getByText(/Ungraded answer/)).toBeVisible();
  expect(review.getByText(/missed checkpoint/i)).toBeVisible();
  expect(checkIn.getByRole("link", { name: "Lee (@b)" })).toHaveAttribute(
    "href",
    "/teacher/students/last?classId=room",
  );
  expect(checkIn.getAllByRole("link")[0]).toHaveTextContent("Lee (@b)");
  expect(checkIn.getByText(/no saved class work.*enrolled.*1 Dec 2026/i)).toBeVisible();
  expect(checkIn.getByText(/class activity.*2 Dec 2026/i)).toBeVisible();
  expect(checkIn.getByText(/2 unfinished assigned lessons/)).toBeVisible();
  expect(checkIn.queryByText(/behind|overdue|late/i)).toBeNull();
  expect(query).toHaveBeenLastCalledWith("priorities", {
    teacherId: "teacher",
    classId: "room",
    cursor: "next",
    now: expect.any(Number),
  });
  expect(screen.getByRole("link", { name: "Gradebook" })).toHaveAttribute(
    "href",
    "/teacher/gradebook",
  );
});
it("names the missed lesson and attempt while another answer still needs grading", async () => {
  query.mockResolvedValueOnce({
    students: [
      {
        id: "both",
        name: "Lee",
        unfinished: 1,
        review: "ungraded",
        missedCheckpoint: { lessonSlug: "module-1-lesson-1", attemptNumber: 2 },
      },
    ],
    nextCursor: null,
  });
  render(await Dashboard());
  const review = within(screen.getByRole("region", { name: "To review" }));
  expect(review.getByRole("link", { name: "Lee" })).toHaveAttribute(
    "href",
    "/teacher/students/both?classId=room",
  );
  expect(
    review.getByText(/Ungraded answer.*Lesson 1\.1 · Attempt 2.*missed checkpoint/i),
  ).toBeVisible();
});

it("keeps paper follow-up visible with a missed checkpoint and after lesson completion", async () => {
  query.mockResolvedValueOnce({
    students: [
      {
        id: "paper",
        name: "Completed",
        unfinished: 0,
        paperFollowUp: { lessonSlug: "module-13-lesson-1", attemptNumber: 1 },
      },
      {
        id: "both",
        name: "Both",
        unfinished: 1,
        review: "missed",
        paperFollowUp: { lessonSlug: "module-2-lesson-10", attemptNumber: 3 },
      },
    ],
    nextCursor: null,
  });
  render(await Dashboard());
  const review = within(screen.getByRole("region", { name: "To review" }));
  expect(review.getByRole("link", { name: "Completed" })).toHaveAttribute(
    "href",
    "/teacher/students/paper?classId=room",
  );
  expect(review.getByRole("link", { name: "Completed" }).closest("p")).toHaveTextContent(
    /Lesson 13\.1 · Attempt 1/,
  );
  expect(review.getAllByText(/show the method on paper without help/i)).toHaveLength(2);
  expect(review.getByRole("link", { name: "Both" }).closest("p")).toHaveTextContent(
    /missed checkpoint.*Lesson 2\.10 · Attempt 3.*show the method on paper/i,
  );
});

it("keeps a worked step in To review after the student completes the lesson", async () => {
  query.mockResolvedValueOnce({
    students: [
      {
        id: "completed",
        name: "Completed",
        unfinished: 0,
        practiceFollowUp: { lessonSlug: "module-1-lesson-1", attemptNumber: 1 },
      },
    ],
    nextCursor: null,
  });
  render(await Dashboard());
  const review = within(screen.getByRole("region", { name: "To review" }));
  const student = review.getByRole("link", { name: "Completed" });
  expect(student).toHaveAttribute("href", "/teacher/students/completed?classId=room");
  expect(student.closest("p")).toHaveTextContent(
    /Lesson 1\.1 · Attempt 1.*worked step.*without help/i,
  );
  expect(student.closest("p")).toHaveTextContent("Independent paper result");
  expect(review.queryByText(/missed checkpoint|ungraded/i)).toBeNull();
});

it("does not infer inactivity or an empty queue from incomplete history", async () => {
  query.mockResolvedValueOnce({
    students: [{ id: "long", name: "Lee", unfinished: 0, limited: true }],
    nextCursor: null,
  });
  render(await Dashboard());
  expect(screen.getAllByText(/History is incomplete/)).toHaveLength(2);
  expect(screen.queryByText(/No check-ins|No assigned answers|No activity/)).toBeNull();
});
it("keeps class setup and assessment links visible with no activity", async () => {
  query.mockResolvedValueOnce({ students: [], nextCursor: null });
  render(await Dashboard());
  expect(screen.getByText(/No assigned answers to review/)).toBeVisible();
  expect(screen.getByText(/No check-ins for assigned lessons/)).toBeVisible();
  expect(screen.getByRole("heading", { level: 1, name: "My classes" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Tests and retakes" })).toHaveAttribute(
    "href",
    "/teacher/assessments",
  );
  expect(screen.getByRole("link", { name: "Common Core checks" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Create class" })).toBeVisible();
});
it("shows text and color for each state, sticky student links and previous class pages", async () => {
  query.mockResolvedValueOnce({
    className: "Geometry",
    lessons: [1, 2, 3].map((id) => ({ id, title: "Lesson " + id, total: 6 })),
    students: [{ id: "learner", name: "Lee", completed: [0, 3, 6], signInUnavailable: true }],
    nextCursor: "next+/",
  });
  render(
    await Gradebook({
      searchParams: Promise.resolve({ classId: "room", unit: "2", cursor: ["older/", "current+"] }),
    }),
  );
  expect(query).toHaveBeenLastCalledWith("book", {
    teacherId: "teacher",
    classId: "room",
    unitNumber: 2,
    cursor: "current+",
  });
  expect(screen.getByText("Completed")).toHaveClass("bg-green-100");
  expect(screen.getByText("In Progress")).toHaveClass("bg-yellow-100");
  expect(screen.getByText("Not Started")).toHaveClass("bg-muted/30");
  expect(screen.getByText("3 / 6")).toBeVisible();
  const link = screen.getByRole("link", { name: "Lee" });
  expect(link).toHaveClass("underline");
  expect(link.closest("th")).toHaveClass("sticky", "left-0");
  expect(screen.getByText("Sign-in unavailable").closest("th")).toBe(link.closest("th"));
  expect(link).toHaveAttribute("href", "/teacher/students/learner?classId=room");
  for (const [label, cursors] of [
    ["Previous students", ["older/"]],
    ["Next students", ["older/", "current+", "next+/"]],
  ] as const) {
    expect(screen.getByRole("link", { name: label })).toHaveClass("underline");
    const href = screen.getByRole("link", { name: label }).getAttribute("href")!;
    const params = new URL(href, "https://example.org").searchParams;
    expect(params.getAll("cursor")).toEqual(cursors);
    expect(params.get("classId")).toBe("room");
    expect(params.get("unit")).toBe("2");
  }
});

it("gives the entire class card a visible link and underlines admin navigation", async () => {
  role.mockReturnValueOnce("admin");
  query.mockResolvedValueOnce({ students: [], nextCursor: null });
  render(await Dashboard());
  const link = screen.getByRole("link", { name: /Geometry/ });
  expect(link).toHaveAttribute("href", "/teacher/classes/room");
  expect(link).toHaveClass("card-surface", "underline");
  expect(link).toHaveTextContent("Open");
  expect(screen.getByRole("link", { name: "Review curriculum drafts" })).toHaveClass("underline");
});
