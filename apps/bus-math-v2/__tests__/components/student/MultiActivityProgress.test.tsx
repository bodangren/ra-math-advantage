import { StrictMode } from "react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LessonRenderer } from "@/components/student/LessonRenderer";
import { completePhaseRequest } from "@/lib/phase-completion/client";
import { buildPracticeSubmissionEnvelope } from "@/lib/practice/contract";

const progress = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/usePhaseProgress", () => ({ usePhaseProgress: progress }));
vi.mock("@/lib/phase-completion/client", async (original) => ({
  ...(await original<typeof import("@/lib/phase-completion/client")>()),
  completePhaseRequest: vi.fn(),
}));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({ user: { id: "student" }, profile: { role: "student" }, loading: false }),
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/lib/activities/registry", () => ({ getActivityComponent: () => Exercise }));
function Exercise({
  activity,
  onSubmit,
  onComplete,
}: {
  activity: { id: string };
  onSubmit?: (payload: unknown) => void;
  onComplete: () => void;
}) {
  return (
    <button
      onClick={() =>
        onSubmit
          ? onSubmit(
              buildPracticeSubmissionEnvelope({
                activityId: activity.id,
                mode: "independent_practice",
                status: "submitted",
                answers: { a: 1 },
              }),
            )
          : onComplete()
      }
    >
      {activity.id}
    </button>
  );
}
const fetchMock = vi.fn();
function page(ids: string[]) {
  const lesson = {
    id: "lesson",
    slug: "lesson",
    unitNumber: 1,
    orderIndex: 8,
    title: "Peer feedback",
    metadata: null,
    description: null,
    learningObjectives: [],
  };
  const phases = [
    {
      id: "work",
      phaseNumber: 1,
      title: "Practice",
      estimatedMinutes: 10,
      contentBlocks: ids.map((id) => ({
        id,
        type: "activity" as const,
        activityId: id,
        required: true,
      })),
    },
    { id: "next", phaseNumber: 2, title: "Read", estimatedMinutes: 1 },
  ];
  return (
    <StrictMode>
      <LessonRenderer lesson={lesson} phases={phases} lessonSlug="lesson" currentPhaseNumber={1} />
    </StrictMode>
  );
}
function load(saved: string[] = []) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === "/api/progress/assessment")
      return Response.json({ score: 0, maxScore: 0, percentage: 0 });
    const id = url.split("/").at(-1)!;
    const done = saved.includes(id);
    return Response.json({
      id,
      displayName: id + " task",
      componentKey:
        id === "workbook"
          ? "spreadsheet-evaluator"
          : id === "peer"
            ? "peer-critique-form"
            : id === "journal"
              ? "reflection-journal"
              : "comprehension-quiz",
      props: { teacherReview: id === "workbook" },
      peerReview: id === "peer" && done ? {} : undefined,
      journalReview: id === "journal" ? { answers: { a: "ok" }, submitted: done } : undefined,
      quizReview: id.startsWith("quiz") ? { passed: done, attempts: 1 } : undefined,
    });
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  vi.stubGlobal("fetch", fetchMock);
  load();
  let status = "available";
  progress.mockImplementation(() => ({
    data: { phases: [{ phaseId: "work", status }] },
    isLoading: false,
    refetch: () => {
      status = "completed";
    },
  }));
  vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
});
afterEach(() => vi.unstubAllGlobals());

describe("Phases with more than one required activity", () => {
  it.each([
    ["peer", "workbook"],
    ["workbook", "journal"],
  ])("waits for %s and %s before updating progress", async (first, last) => {
    vi.mocked(completePhaseRequest).mockRejectedValueOnce(new Error("Internal server error"));
    render(page([first, last]));
    fireEvent.click(await screen.findByText(first));
    expect(await screen.findByText("1 of 2 required activities complete.")).toBeVisible();
    expect(completePhaseRequest).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByText(last));
    expect(
      await screen.findByText("Your work is saved. We could not update your progress."),
    ).toBeVisible();
    expect(completePhaseRequest).toHaveBeenCalledTimes(1);
    const reads = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: "Update progress" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Next Phase" })).toBeEnabled());
    expect(completePhaseRequest).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenCalledTimes(reads);
    expect(screen.queryByText("Internal server error")).toBeNull();
  });
  it.each([["peer"], ["journal"], ["quiz1", "quiz2", "quiz3"]])(
    "counts restored work only once with %s",
    async (...ids) => {
      load(ids);
      render(page([...ids, "workbook"]));
      expect(
        await screen.findByText(
          ids.length + " of " + (ids.length + 1) + " required activities complete.",
        ),
      ).toBeVisible();
      expect(screen.queryByText("Update progress")).toBeNull();
      fireEvent.click(await screen.findByText("workbook"));
      await waitFor(() => expect(completePhaseRequest).toHaveBeenCalledTimes(1));
    },
  );
  it("restores a journal draft without using it as a submission", async () => {
    render(page(["journal", "workbook"]));
    fireEvent.click(await screen.findByText("workbook"));
    expect(await screen.findByText("1 of 2 required activities complete.")).toBeVisible();
    expect(completePhaseRequest).not.toHaveBeenCalled();
  });
  it("does not count a failed quiz or a repeated workbook notification", async () => {
    load(["quiz1", "quiz2"]);
    render(page(["quiz1", "quiz2", "quiz3", "workbook"]));
    const workbook = await screen.findByText("workbook");
    fireEvent.click(workbook);
    fireEvent.click(workbook);
    expect(await screen.findByText("3 of 4 required activities complete.")).toBeVisible();
    expect(completePhaseRequest).not.toHaveBeenCalled();
  });
});
