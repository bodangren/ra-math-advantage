import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[topic]/page";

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
  internal: { course: { getLesson: "getLesson" } },
}));

vi.mock("@/components/course/LessonResponse", () => ({ LessonResponse: () => null }));
vi.mock("@/components/student/PrecalculusTopic11DailyCurriculumPilot", () => ({}));
vi.mock("@/components/student/PrecalculusMasteryAdvantagePilot", () => ({}));
it.each([
  ["1.5", 2],
  ["1.05", 2],
  ["1.10", 1],
  ["2.10", 1],
  ["4.3", 1],
  ["1.9", 0],
] as const)("uses the published topic number for %s", async (topic, count) => {
  query.mockResolvedValueOnce({
    title: "Lesson",
    phases: [{ _id: "ex", title: "Explore", sections: [], responses: [] }],
  });
  render(await LessonPage({ params: Promise.resolve({ topic }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    expect(document.getElementById("optional-practice")).toBeNull();
    return;
  }
  expect(document.getElementById("optional-practice")).toBe(region);
  expect(region).toHaveAttribute("tabindex", "-1");
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  expect(region!.querySelector("a")!.hash).toBe(
    "#" + screen.getByRole("navigation", { name: "Lesson phases" }).id,
  );
});
it("offers no check if the topic is unavailable", async () => {
  query.mockResolvedValueOnce(null);
  await expect(LessonPage({ params: Promise.resolve({ topic: "1.10" }) })).rejects.toThrow(
    "No lesson",
  );
});
