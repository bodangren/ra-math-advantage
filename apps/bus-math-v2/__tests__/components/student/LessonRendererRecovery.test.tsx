import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LessonRenderer } from "@/components/student/LessonRenderer";
import { completePhaseRequest } from "@/lib/phase-completion/client";

const getProgress = vi.hoisted(() => vi.fn());

vi.mock("@/hooks/usePhaseProgress", () => ({ usePhaseProgress: getProgress }));
vi.mock("@/lib/phase-completion/client", async (original) => ({
  ...(await original<typeof import("@/lib/phase-completion/client")>()),
  completePhaseRequest: vi.fn(),
}));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({ user: { id: "student" }, profile: { role: "student" }, loading: false }),
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/components/lesson/ActivityRenderer", () => ({
  ActivityRenderer: ({ preview }: { preview?: boolean }) => (
    <p>{preview ? "Preview activity" : "Student activity"}</p>
  ),
}));

const props = {
  lesson: {
    id: "lesson",
    slug: "lesson",
    unitNumber: 1,
    title: "Lesson",
    orderIndex: 1,
    metadata: null,
    description: null,
    learningObjectives: [],
  },
  lessonSlug: "lesson",
  currentPhaseNumber: 1,
  phases: [
    { id: "reading", phaseNumber: 1, title: "Read", estimatedMinutes: 1 },
    {
      id: "work",
      phaseNumber: 2,
      title: "Practice",
      estimatedMinutes: 1,
      contentBlocks: [
        { id: "exercise", type: "activity" as const, activityId: "quiz", required: true },
      ],
    },
  ],
};

describe("Lesson progress recovery", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    let status = "available";
    getProgress.mockImplementation(() => ({
      isLoading: false,
      data: { phases: [{ phaseId: "reading", status }] },
      refetch: () => {
        status = "completed";
      },
    }));
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
  });

  it("tries to save a reading phase once and waits for a manual retry", async () => {
    vi.mocked(completePhaseRequest).mockRejectedValueOnce(new Error("Internal server error"));
    const page = (
      <StrictMode>
        <LessonRenderer {...props} />
      </StrictMode>
    );
    const view = render(page);
    expect(await screen.findByText("Progress was not saved.")).toBeVisible();
    view.rerender(
      <StrictMode>
        <LessonRenderer {...props} />
      </StrictMode>,
    );
    expect(completePhaseRequest).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Next Phase" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Phase complete")).toBeVisible();
    expect(completePhaseRequest).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Next Phase" })).toBeEnabled();
  });

  it("reuses a queued reading request once on reload", async () => {
    localStorage.setItem(
      "completion-queue",
      JSON.stringify([
        {
          userId: "student",
          lessonId: "lesson",
          phaseNumber: 1,
          idempotencyKey: "queued",
          retryCount: 0,
          timeSpent: 5,
        },
      ]),
    );
    render(<LessonRenderer {...props} />);
    await waitFor(() => expect(screen.getByText("Phase complete")).toBeVisible());
    expect(completePhaseRequest).toHaveBeenCalledTimes(1);
    expect(completePhaseRequest).toHaveBeenCalledWith(
      expect.objectContaining({ idempotencyKey: "queued", timeSpent: 5 }),
    );
    expect(JSON.parse(localStorage.getItem("completion-queue") ?? "[]")).toEqual([]);
  });

  it("refetches progress instead of saving when the initial read fails", () => {
    const refetch = vi.fn();
    getProgress.mockReturnValue({ data: null, isLoading: false, isError: true, refetch });
    render(<LessonRenderer {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(completePhaseRequest).not.toHaveBeenCalled();
  });

  it("replays one saved activity phase request and refreshes the lesson", async () => {
    const refetch = vi.fn();
    getProgress.mockReturnValue({
      data: { phases: [{ phaseId: "work", status: "available" }] },
      isLoading: false,
      refetch,
    });
    const saved = {
      userId: "student",
      lessonId: "lesson",
      phaseNumber: 2,
      idempotencyKey: "queued",
      retryCount: 0,
      timeSpent: 5,
    };
    localStorage.setItem("completion-queue", JSON.stringify([saved, saved]));
    render(<LessonRenderer {...props} currentPhaseNumber={2} />);
    await waitFor(() => expect(refetch).toHaveBeenCalledTimes(1));
    expect(completePhaseRequest).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem("completion-queue") ?? "[]")).toEqual([]);
  });

  it("opens all phases and previews the activity without student requests", () => {
    const view = render(<LessonRenderer {...props} preview />);
    expect(screen.getByText("Teacher preview")).toBeVisible();
    expect(screen.getByRole("button", { name: "Next Phase" })).toBeEnabled();
    for (const button of screen.getAllByRole("button", { name: /Phase 2/ }))
      expect(button).toBeEnabled();
    view.rerender(<LessonRenderer {...props} preview currentPhaseNumber={2} />);
    expect(screen.getByText("Preview activity")).toBeVisible();
    expect(getProgress.mock.calls.every(([slug]) => slug === undefined)).toBe(true);
    expect(completePhaseRequest).not.toHaveBeenCalled();
  });
});
