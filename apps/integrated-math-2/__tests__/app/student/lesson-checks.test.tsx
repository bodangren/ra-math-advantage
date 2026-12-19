import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[slug]/page";

const query = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { learning: { getLesson: "getLesson" } },
}));

it.each([
  ["module-9-lesson-4", 2],
  ["module-9-lesson-5", 1],
  ["module-9-lesson-1", 1],
  ["module-9-lesson-3", 0],
] as const)("offers the matching checks for %s", async (slug, count) => {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    return;
  }
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  const link = region!.querySelector("a")!;
  expect(document.querySelector(link.hash)).toBeTruthy();
});
it("starts with an empty answer when another lesson also checks substitution", async () => {
  const lesson = async (slug: string) => {
    query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
    return LessonPage({ params: Promise.resolve({ slug }) });
  };
  const view = render(await lesson("module-9-lesson-4"));
  fireEvent.click(screen.getByText("Solve a system by substitution"));
  const radio = screen.getAllByRole("radio").at(-1)!;
  fireEvent.click(radio);
  expect(radio).toBeChecked();
  view.rerender(await lesson("module-9-lesson-5"));
  expect(view.container.querySelector("input:checked")).toBeNull();
});
it("keeps supplementary work behind lesson access", async () => {
  query.mockResolvedValueOnce(null);
  await expect(
    LessonPage({ params: Promise.resolve({ slug: "module-9-lesson-4" }) }),
  ).rejects.toThrow("No lesson");
});
