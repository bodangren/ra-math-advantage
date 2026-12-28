import { expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import PracticePage from "@/app/student/[course]/practice/page";

const { read, write } = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "learner" }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    auth: { listCourseAccess: "access" },
    integrated: { studentCheckpoints: "practice" },
  },
  fetchInternalQuery: read,
  fetchInternalMutation: write,
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error("Redirect " + path);
  },
}));

function open(course: string, lessons: unknown[], canSave = true) {
  read
    .mockReset()
    .mockResolvedValueOnce([{ courseKey: course, status: canSave ? "active" : "completed" }])
    .mockResolvedValueOnce({ lessons, canSave });
  return PracticePage({ params: Promise.resolve({ course }) });
}

it.each(["im1", "im2"])(
  "resumes unfinished %s corrections before new and solved checkpoints",
  async (course) => {
    const lessons = ["first", "open", "none", "recovered"].map((status, index) => ({
      status,
      number: `1.${index + 1}`,
      slug: `module-1-lesson-${index + 1}`,
      title: `Topic ${index + 1}`,
    }));
    const { container } = render(await open(course, lessons));
    expect(read).toHaveBeenLastCalledWith("practice", { profileId: "learner", courseKey: course });
    expect(write).not.toHaveBeenCalled();
    const links = [...container.querySelectorAll('a[href$="#checkpoint"]')].map((link) =>
      link.getAttribute("href"),
    );
    expect(links).toEqual(
      [2, 3, 1, 4].map((n) => `/student/${course}/lesson/module-1-lesson-${n}#checkpoint`),
    );
    expect(screen.getByRole("link", { name: /earlier skills.*1\.2/i })).toHaveAttribute(
      "href",
      `/student/${course}/prerequisites?lesson=module-1-lesson-2`,
    );
    expect(container.querySelector('a[href*="prerequisites?lesson=module-1-lesson-1"]')).toBeNull();
    expect(screen.getByText(/0 of 1/)).toBeVisible();
    expect(screen.getByText(/1 of 1.*first try/)).toBeVisible();
    expect(screen.getByText(/1 of 1.*correction/)).toBeVisible();
    expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute(
      "href",
      `/student/dashboard?course=${course}`,
    );
  },
);
it("shows the IM2 assignment prompt without offering unavailable lessons", async () => {
  render(await open("im2", []));
  expect(screen.getByText(/ask your teacher to assign a lesson/i)).toBeVisible();
  expect(screen.getAllByRole("link")).toHaveLength(1);
});
it("keeps completed courses read-only", async () => {
  render(
    await open(
      "im1",
      [{ status: "open", number: "1.1", slug: "module-1-lesson-1", title: "Models" }],
      false,
    ),
  );
  expect(screen.getByText(/cannot save/i)).toBeVisible();
  expect(screen.queryByText(/try again/i)).toBeNull();
});
it("keeps the enrolled course if checkpoint results are unavailable", async () => {
  read
    .mockReset()
    .mockResolvedValueOnce([{ courseKey: "im2", status: "active" }])
    .mockResolvedValueOnce(null);
  await expect(PracticePage({ params: Promise.resolve({ course: "im2" }) })).rejects.toThrow(
    "Redirect /student/dashboard?course=im2",
  );
});
it("checks enrollment before reading checkpoint results", async () => {
  read.mockReset().mockResolvedValueOnce([{ courseKey: "im1", status: "active" }]);
  await expect(PracticePage({ params: Promise.resolve({ course: "im2" }) })).rejects.toThrow(
    "Redirect",
  );
  expect(read).toHaveBeenCalledTimes(1);
});
