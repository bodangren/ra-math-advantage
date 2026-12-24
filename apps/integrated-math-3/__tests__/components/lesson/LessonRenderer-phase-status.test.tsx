import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LessonRenderer,
  type LessonPhase,
  type LessonRendererProps,
} from "@/components/lesson/LessonRenderer";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { completePhaseRequest, skipPhaseRequest } from "@/lib/phase-completion/client";

// The real LessonPageLayout, LessonStepper and PhaseCompleteButton stay in the test.
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/components/lesson/PhaseRenderer", () => ({
  PhaseRenderer: ({
    phaseNumber,
    phaseType,
    sections,
  }: {
    phaseNumber: number;
    phaseType: string;
    sections: unknown[];
  }) => (
    <div
      data-testid="phase-renderer"
      data-phase-number={phaseNumber}
      data-phase-type={phaseType}
      data-section-count={sections.length}
    />
  ),
  getQuadraticFormulaSectionMode: () => null,
}));
vi.mock("@/lib/phase-completion/client", () => ({
  completePhaseRequest: vi.fn(),
  skipPhaseRequest: vi.fn(),
}));

type NextLesson = { unitNumber: number; lessonNumber: number; title: string; slug: string };
type PhaseStatusProps = LessonRendererProps & { nextLesson?: NextLesson | null };

const textSection: PhaseSection = {
  id: "s1",
  sequenceOrder: 1,
  sectionType: "text",
  content: { markdown: "Content" },
};

function threePhaseLesson(): LessonPhase[] {
  return [
    {
      phaseId: "p1",
      phaseNumber: 1,
      phaseType: "explore",
      title: "Explore",
      sections: [textSection],
      status: "current",
      completed: false,
    },
    {
      phaseId: "p2",
      phaseNumber: 2,
      phaseType: "learn",
      title: "Learn",
      sections: [textSection],
      status: "locked",
      completed: false,
    },
    {
      phaseId: "p3",
      phaseNumber: 3,
      phaseType: "worked_example",
      title: "Example",
      sections: [textSection],
      status: "locked",
      completed: false,
    },
  ];
}

const baseProps: LessonRendererProps = {
  lessonId: "module-1-lesson-1",
  lessonTitle: "Linear Functions",
  moduleLabel: "Unit 1",
  lessonNumber: 1,
  phases: threePhaseLesson(),
  mode: "practice",
};

function renderLesson(extra: Partial<PhaseStatusProps> = {}) {
  const props: PhaseStatusProps = { ...baseProps, phases: threePhaseLesson(), ...extra };
  return render(<LessonRenderer {...props} />);
}

function outline() {
  return within(screen.getByRole("navigation", { name: "Lesson outline" }));
}

function stepper() {
  return within(screen.getByRole("navigation", { name: "Lesson phases" }));
}

function progress() {
  return screen.getByRole("progressbar", { name: "Lesson progress" });
}

async function waitForPhase(phaseNumber: number) {
  await waitFor(
    () =>
      expect(screen.getByTestId("phase-renderer")).toHaveAttribute(
        "data-phase-number",
        String(phaseNumber),
      ),
    { timeout: 3000 },
  );
}

function completeCurrentPhase() {
  fireEvent.click(screen.getByRole("button", { name: "Mark Complete" }));
}

async function completeAllPhases() {
  completeCurrentPhase();
  await waitForPhase(2);
  completeCurrentPhase();
  await waitForPhase(3);
  completeCurrentPhase();
  expect(await screen.findByTestId("lesson-complete-screen")).toBeInTheDocument();
}

function desktopStepperPhase(phaseName: string) {
  const nav = screen.getByRole("navigation", { name: "Lesson phases" });
  const desktopList = nav.querySelector("ol");
  expect(desktopList).not.toBeNull();
  return within(desktopList as HTMLElement).getByRole("button", { name: phaseName });
}

describe("LessonRenderer phase status", () => {
  beforeEach(() => {
    vi.mocked(completePhaseRequest).mockReset();
    vi.mocked(skipPhaseRequest).mockReset();
  });

  it("opens phase 2 after Mark Complete and keeps every view on one status", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson();

    completeCurrentPhase();
    expect(completePhaseRequest).toHaveBeenCalledOnce();
    await waitForPhase(2);

    fireEvent.click(stepper().getAllByRole("button", { name: "Phase 1: Explore" })[0]);
    fireEvent.click(outline().getByRole("button", { name: "Phase 2: Learn" }));

    expect(outline().getByRole("button", { name: "Phase 2: Learn (current)" })).toBeInTheDocument();
    expect(
      outline().getByRole("button", { name: "Phase 1: Explore (completed)" }),
    ).toBeInTheDocument();
    expect(progress()).toHaveAttribute("aria-valuenow", "33");

    // Positive control: phase 2 is open before phase 3 is checked.
    expect(outline().getByRole("button", { name: "Phase 2: Learn (current)" })).toBeEnabled();
    for (const button of stepper().getAllByRole("button", { name: "Phase 2: Learn" })) {
      expect(button).toBeEnabled();
    }

    expect(outline().getByRole("button", { name: "Phase 3: Example" })).toBeDisabled();
    for (const button of stepper().getAllByRole("button", { name: "Phase 3: Example" })) {
      expect(button).toBeDisabled();
    }

    const desktopPhase1 = desktopStepperPhase("Phase 1: Explore");
    expect(desktopPhase1.querySelector(".lucide-check")).not.toBeNull();
  });

  it("moves between the open phases with the arrow keys", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson();

    completeCurrentPhase();
    expect(completePhaseRequest).toHaveBeenCalledOnce();
    await waitForPhase(2);

    fireEvent.keyDown(document.body, { key: "ArrowLeft" });
    await waitForPhase(1);
    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    await waitForPhase(2);

    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-number", "2");
  });

  it("keeps phase 2 locked when the save fails", async () => {
    vi.mocked(completePhaseRequest).mockRejectedValue(new Error("The save failed."));
    renderLesson();

    completeCurrentPhase();
    expect(await screen.findByRole("alert")).toHaveTextContent("The save failed.");
    expect(completePhaseRequest).toHaveBeenCalledOnce();

    expect(outline().getByRole("button", { name: "Phase 2: Learn" })).toBeDisabled();
    for (const button of stepper().getAllByRole("button", { name: "Phase 2: Learn" })) {
      expect(button).toBeDisabled();
    }

    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-number", "1");
    expect(progress()).toHaveAttribute("aria-valuenow", "0");
  });

  it("keeps a skipped phase open and shows its own status", async () => {
    vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson();

    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(skipPhaseRequest).toHaveBeenCalledOnce();
    expect(completePhaseRequest).not.toHaveBeenCalled();
    await waitForPhase(2);

    fireEvent.click(stepper().getAllByRole("button", { name: "Phase 1: Explore" })[0]);
    expect(
      outline().queryByRole("button", { name: "Phase 1: Explore (completed)" }),
    ).not.toBeInTheDocument();
    expect(progress()).toHaveAttribute("aria-valuenow", "0");

    // The skipped phase keeps phase 2 open and shows "Skipped", not "Completed".
    expect(outline().getByRole("button", { name: "Phase 2: Learn" })).toBeEnabled();
    expect(screen.getByText("Skipped")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Completed" })).not.toBeInTheDocument();
  });

  it("counts only completed phases on the completion screen", async () => {
    vi.mocked(skipPhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson();

    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    expect(skipPhaseRequest).toHaveBeenCalledOnce();
    await waitForPhase(2);

    completeCurrentPhase();
    expect(completePhaseRequest).toHaveBeenCalledOnce();
    await waitForPhase(3);
    completeCurrentPhase();
    expect(completePhaseRequest).toHaveBeenCalledTimes(2);

    expect(await screen.findByTestId("lesson-complete-screen")).toBeInTheDocument();
    expect(screen.getByText("2 / 3 phases completed")).toBeInTheDocument();
    expect(screen.queryByText("All phases complete!")).not.toBeInTheDocument();
  });

  it("offers the next lesson and the dashboard after the last phase", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson({
      nextLesson: {
        unitNumber: 1,
        lessonNumber: 2,
        title: "Quadratic Functions",
        slug: "module-1-lesson-2",
      },
    });

    await completeAllPhases();

    const next = screen.getByRole("link", { name: "Next lesson: 1.2 Quadratic Functions" });
    expect(next).toHaveAttribute("href", "/student/lesson/module-1-lesson-2");
    expect(next).toHaveAttribute("data-testid", "lesson-complete-continue-btn");
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
  });

  it("closes the completion screen when a sidebar phase is chosen", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson({ nextLesson: null });

    await completeAllPhases();

    fireEvent.click(
      outline().getByRole("button", {
        name: /^Phase 1: Explore( \(current\))?( \(completed\))?$/,
      }),
    );
    expect(screen.queryByTestId("lesson-complete-screen")).not.toBeInTheDocument();
    expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-number", "1");
  });

  it("closes the completion screen when the active phase is chosen again", async () => {
    vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
    renderLesson({ nextLesson: null });

    await completeAllPhases();

    fireEvent.click(
      outline().getByRole("button", {
        name: /^Phase 3: Example( \(current\))?( \(completed\))?$/,
      }),
    );
    expect(screen.queryByTestId("lesson-complete-screen")).not.toBeInTheDocument();
    expect(screen.getByTestId("phase-renderer")).toHaveAttribute("data-phase-number", "3");
  });
});
