import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Lesson from "@/app/student/[course]/lesson/[lessonSlug]/page";
import Prerequisites from "@/app/student/[course]/prerequisites/page";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { angleExtensions } from "@/curriculum/im3/independent-extensions-angles";
import { lesson92Examples } from "@/curriculum/im3/lesson-9-2-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const { access, read } = vi.hoisted(() => ({
  access: vi.fn(async () => ({ courseKey: "im3", claims: { sub: "student" } })),
  read: vi.fn(),
}));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("Unavailable example");
  },
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: read,
  internal: {
    student: { getLessonProgress: "lesson", getNextLesson: "next" },
    study: { getPrerequisiteAnswers: "practice" },
  },
}));
vi.mock("@/components/lesson/LessonRenderer", () => ({ LessonRenderer: () => null }));
vi.mock("@math-platform/activity-components/graphing", () => ({ GraphingCanvas: () => null }));
afterEach(() => vi.unstubAllGlobals());

const lessonSlug = "module-9-lesson-2";
const params = Promise.resolve({ course: "im3", lessonSlug });
const pair = "1005-840";
const destination = "/student/im3/prerequisites?pair=" + pair;
const task = (n: number) =>
  n === 6 ? lesson92Examples[5].independent : angleExtensions["9.2-" + n].practice;
async function lesson(review?: string) {
  const sections = [6, 10, 11].map((n, i) => ({
    sectionType: "activity",
    sequenceOrder: i + 1,
    content: {
      componentKey: "lesson-1-1-practice",
      activityId: "a" + n,
      stableActivityId: "math.im3.lesson.9.2.example-" + n + ".independent",
      activityProps: publicLesson11Practice(task(n)),
    },
  }));
  read
    .mockResolvedValueOnce({
      lessonTitle: "Angles",
      unitNumber: 9,
      lessonNumber: 2,
      phases: [
        {
          phaseId: "phase6",
          phaseNumber: 18,
          phaseType: "independent_practice",
          exampleNumber: 6,
          status: "completed",
          sections,
        },
      ],
    })
    .mockResolvedValue(null);
  return (await Lesson({ params, searchParams: Promise.resolve({ review }) })).props;
}

it.each([
  [6, "5π/4", "III", "π/3", "√2/2", true],
  [10, "2π/3", "II", "π/4", "-1/2", true],
  [11, "11π/6", "IV", "π/3", "√3/2", true],
  [6, "5π/4", "III", "π/4", "√2/2", false],
  [10, "2π/3", "II", "π/3", "-1", false],
  [11, "11π/6", "III", "π/6", "√3/2", false],
] as const)(
  "targets only a missed reference angle on Example %i (%s, %s, %s, %s)",
  async (n, coterminal, quadrant, reference, value, targeted) => {
    const answers = {
      "coterminal-angle": coterminal,
      quadrant,
      "reference-angle": reference,
      "trig-value": value,
    };
    const parts = gradeLesson11Practice(task(n), answers, true);
    const receipt = {
      answers,
      parts,
      maxScore: parts.length,
      score: parts.filter((p) => p.isCorrect).length,
    };
    expect(parts.find((p) => p.partId === "reference-angle")?.isCorrect).toBe(!targeted);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ receipt })),
    );
    const page = await lesson();
    const i = [6, 10, 11].indexOf(n);
    const props = page.phases[0].sections[i].content.activityProps;
    render(
      <Lesson11PracticeActivity
        {...props}
        activityId={"a" + n}
        mode="practice"
        onSubmissionRestored={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    const correct = await screen.findByRole("button", { name: "Correct my answers" });
    const suggestion = screen.queryByRole("link", { name: /reference angle/i });
    if (!targeted) {
      expect(suggestion).toBeNull();
      return;
    }
    expect(suggestion).toHaveAttribute("href", destination + "&review=" + n);
    fireEvent.click(correct);
    expect(screen.queryByRole("link", { name: /reference angle/i })).toBeNull();
  },
);

it.each(["6", "10", "11", undefined])(
  "returns to the originating example or the lesson for direct entry (%s)",
  async (review) => {
    read.mockResolvedValueOnce({ canSubmit: true, results: [] });
    render(await Prerequisites({ params, searchParams: Promise.resolve({ pair, review }) }));
    // The root layout already supplies the main landmark.
    expect(screen.queryByRole("main")).toBeNull();
    expect(access).toHaveBeenLastCalledWith(
      "student",
      params,
      destination + (review ? "&review=" + review : ""),
    );
    const back = screen.getByRole("link", {
      name: review ? "Return to Example " + review : "Return to Lesson 9.2",
    });
    expect(back).toHaveAttribute(
      "href",
      "/student/im3/lesson/" + lessonSlug + (review ? "?review=" + review : ""),
    );
    if (review) {
      const page = await lesson(review);
      expect(page.reviewPhaseId).toBe("phase6");
      const [, ten, eleven] = page.phases[0].sections;
      expect(ten.openExample).toBe(review === "10");
      expect(eleven.openExample).toBe(review === "11");
    }
  },
);

it.each([
  { pair, review: "5" },
  { pair, review: ["6", "10"] },
  { pair: "681-786", review: "6" },
])("rejects an unrelated or ambiguous return before reading student answers", async (search) => {
  read.mockClear();
  await expect(Prerequisites({ params, searchParams: Promise.resolve(search) })).rejects.toThrow(
    "Unavailable example",
  );
  expect(read).not.toHaveBeenCalled();
});
