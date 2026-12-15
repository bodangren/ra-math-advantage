import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[topic]/page";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  query: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("Lesson not found");
  }),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { getLesson: "getLesson" } },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/components/course/LessonResponse", () => ({
  LessonResponse: () => <p>Lesson response</p>,
}));
vi.mock("@/components/student/PrecalculusTopic11DailyCurriculumPilot", () => ({
  PrecalculusTopic11DailyCurriculumPilot: () => <p>Topic 1.1 pilot</p>,
}));
vi.mock("@/components/student/PrecalculusMasteryAdvantagePilot", () => ({
  PrecalculusMasteryAdvantagePilot: () => <p>Mastery Advantage pilot</p>,
}));

async function renderLesson(topic = "3.8") {
  return render(await LessonPage({ params: Promise.resolve({ topic }) }));
}

function answer(group: string, choice: string | RegExp) {
  fireEvent.click(
    within(screen.getByRole("group", { name: group })).getByRole("radio", {
      name: choice,
    }),
  );
}

function checkAnswers() {
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
}

describe("Topic 3.8 tangent self-check", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ sub: "profiles:direct-entry", role: "student" });
    mocks.query.mockResolvedValue({
      title: "The Tangent Function",
      phases: [{ _id: "phase:explore", title: "Explore", sections: [], responses: [] }],
    });
  });

  it("checks the three skills without a prior course or a recorded submission", async () => {
    const request = vi.spyOn(globalThis, "fetch");
    try {
      await renderLesson();
      expect(mocks.auth).toHaveBeenCalledWith("/student/lessons/3.8");
      expect(mocks.query).toHaveBeenCalledExactlyOnceWith("getLesson", {
        learnerId: "profiles:direct-entry",
        unit: 3,
        topic: 8,
      });
      answer("Signed coordinates", "(-4, 3)");
      answer("Terminal slope", "-3/4");
      answer("Undefined tangent", /undefined because the horizontal change is zero/i);
      checkAnswers();
      expect(screen.getByRole("status")).toHaveTextContent("All three answers are correct.");
      expect(request).not.toHaveBeenCalled();
      expect(mocks.query).toHaveBeenCalledTimes(1);
      const target = screen
        .getByRole("link", { name: "Continue to the lesson" })
        .getAttribute("href");
      expect(target).toBe(`#${screen.getByRole("navigation", { name: "Lesson phases" }).id}`);
      expect(screen.getByRole("link", { name: "Explore" })).toBeInTheDocument();
    } finally {
      request.mockRestore();
    }
  });

  it.each([
    ["Signed coordinates", "(4, 3)", /write the horizontal coordinate first/i, "(2, -5)"],
    ["Terminal slope", "-4/3", /divide the vertical change by the horizontal change/i, "-2/5"],
    [
      "Undefined tangent",
      /zero because/i,
      /division by zero is undefined/i,
      /undefined because the horizontal change is zero/i,
    ],
  ])(
    "explains an error in %s and gives a fresh check for that step",
    async (group, wrong, feedback, fresh) => {
      await renderLesson();
      answer("Signed coordinates", "(-4, 3)");
      answer("Terminal slope", "-3/4");
      answer("Undefined tangent", /undefined because the horizontal change is zero/i);
      answer(group, wrong);
      const initial = screen.getByRole("group", { name: group }).textContent;
      checkAnswers();
      expect(screen.getByRole("status")).toHaveTextContent(feedback);
      fireEvent.click(screen.getByRole("button", { name: "Try a new question" }));
      expect(screen.getAllByRole("group")).toHaveLength(1);
      expect(screen.getByRole("group", { name: group })).not.toHaveTextContent(initial ?? "");
      expect(screen.getByRole("group", { name: group })).toHaveFocus();
      answer(group, fresh);
      checkAnswers();
      expect(screen.getByRole("status")).toHaveTextContent("All three answers are correct.");
      expect(screen.getByRole("link", { name: "Continue to the lesson" })).toBeInTheDocument();
    },
  );

  it("asks for missing answers without marking a skill incorrect", async () => {
    await renderLesson();
    answer("Signed coordinates", "(-4, 3)");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Select an answer for each question.");
    expect(screen.queryByRole("button", { name: "Try a new question" })).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "(-4, 3)" })).toBeChecked();
    expect(screen.getByRole("link", { name: "Continue to the lesson" })).toBeInTheDocument();
  });

  it.each(["3.2", "3.9", "4.8"])("does not render on Topic %s", async (topic) => {
    await renderLesson(topic);
    expect(screen.queryByRole("heading", { name: "Tangent self-check" })).not.toBeInTheDocument();
    expect(screen.getByText("Lesson response")).toBeInTheDocument();
  });

  it("keeps the not-found response when Topic 3.8 has no published lesson", async () => {
    mocks.query.mockResolvedValue(null);
    await expect(renderLesson()).rejects.toThrow("Lesson not found");
    expect(mocks.notFound).toHaveBeenCalledOnce();
    expect(screen.queryByRole("heading", { name: "Tangent self-check" })).not.toBeInTheDocument();
  });
});
