import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { lessonChecks } from "@/lib/lesson-checks";
import LessonPage from "@/app/student/lessons/[topic]/page";

const query = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/components/student/TopicPractice", () => ({
  loadTopicPractice: async () => ({ practice: null }),
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    activities: {
      getApprovedTopic11WorkedSource: "source",
      getTopic11LearnerDeliveryState: "state",
      getApprovedPrecalculusPilot: "pilot",
      getSavedTopic11Practice: "results",
    },
    course: { getLesson: "getLesson" },
  },
}));

vi.mock("@/components/course/LessonResponse", () => ({ LessonResponse: () => null }));
vi.mock("@/components/student/PrecalculusTopic11DailyCurriculumPilot", () => ({}));
vi.mock("@/components/student/PrecalculusMasteryAdvantagePilot", () => ({}));
it.each([
  ["1.1", 2],
  ["1.2", 6],
  ["2.1", 1],
  ["2.6", 2],
  ["1.3", 2],
  ["1.4", 5],
  ["2.13", 1],
  ["4.14", 1],
  ["1.5", 3],
  ["1.05", 3],
  ["1.10", 1],
  ["2.10", 1],
  ["3.3", 1],
  ["3.13", 2],
  ["3.15", 1],
  ["4.3", 2],
  ["4.13", 1],
  ["1.9", 0],
] as const)("uses the published topic number for %s", async (topic, count) => {
  query.mockResolvedValueOnce({
    title: "Lesson",
    phases: [{ _id: "ex", title: "Explore", sections: [], responses: [] }],
  });
  if (topic === "1.1")
    query
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(null);
  render(await LessonPage({ params: Promise.resolve({ topic }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    expect(document.getElementById("optional-practice")).toBeNull();
    return;
  }
  expect(document.getElementById("optional-practice")).toBe(region);
  expect(region).toHaveAttribute("tabindex", "-1");
  for (let i = 1; i <= count; i++)
    expect(region!.querySelector("summary#optional-practice-" + i)).not.toBeNull();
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

it.each([
  ["1.2", 6],
  ["2.1", 1],
  ["2.6", 2],
  ["1.4", 5],
  ["1.5", 1],
] as const)(
  "opens the linked step for %s and keeps its answer on rerender",
  async (topic, number) => {
    window.history.replaceState(null, "", "#optional-practice-" + number);
    try {
      const lesson = async () => {
        query.mockResolvedValueOnce({
          title: "Lesson",
          phases: [{ _id: "ex", title: "Explore", sections: [], responses: [] }],
        });
        return LessonPage({ params: Promise.resolve({ topic }) });
      };
      const view = render(await lesson());
      const check = lessonChecks[topic][number - 1];
      const panel = screen.getByText(check.title).closest("details")!;
      expect(panel.open).toBe(true);
      expect(document.querySelectorAll("#optional-practice details[open]")).toHaveLength(1);
      expect(document.activeElement?.textContent).toBe(check.step.prompt);
      expect(panel).not.toHaveTextContent("Teacher recommendation");
      expect(panel).not.toHaveTextContent(check.entry.explanation);
      expect(panel).toHaveTextContent(check.earlierLesson);
      const card = within(panel);
      fireEvent.click(card.getByRole("radio", { name: check.step.answer }));
      view.rerender(await lesson());
      expect(card.getByRole("radio", { name: check.step.answer })).toBeChecked();
      fireEvent.click(card.getByRole("button", { name: "Check answer" }));
      fireEvent.click(card.getByRole("button", { name: "Try a new problem" }));
      expect(document.activeElement?.textContent).toBe(check.returnTask.prompt);
      expect(card.getByRole("link")).toHaveAttribute(
        "href",
        "#" + screen.getByRole("navigation", { name: "Lesson phases" }).id,
      );
    } finally {
      window.history.replaceState(null, "", "/");
    }
  },
);

it("opens shared coordinates at their published topic and keeps the polar work separate", async () => {
  query.mockResolvedValueOnce({
    title: "Polar",
    phases: [],
    transferChecks: [{ row: 912, title: "Convert coordinates", sourceTopic: "3.3" }],
  });
  render(await LessonPage({ params: Promise.resolve({ topic: "3.13" }) }));
  const nav = screen.getByRole("navigation", { name: "Independent skill checks" });
  expect(within(nav).getByRole("link", { name: /Topic 3.3.*Convert coordinates/ })).toHaveAttribute(
    "href",
    "/student/lessons/3.3/checks/912",
  );
  expect(nav).toHaveTextContent(/negative radii and complex numbers separately/);
  expect(
    within(screen.getByRole("region", { name: "Optional practice" })).getAllByText(
      "Try the problem",
    ),
  ).toHaveLength(2);
});
