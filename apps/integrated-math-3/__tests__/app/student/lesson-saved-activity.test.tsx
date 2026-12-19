import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StudentLessonPage from "@/app/student/lesson/[lessonSlug]/page";
import { submitActivity } from "@/lib/activities/submission";
import { completePhaseRequest } from "@/lib/phase-completion/client";

vi.mock("@/components/textbook/LessonPageLayout", () => ({
  LessonPageLayout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue({ sub: "profiles:learner" }),
}));
vi.mock("@/lib/phase-completion/client", () => ({
  completePhaseRequest: vi.fn(),
  skipPhaseRequest: vi.fn(),
}));
vi.mock("@/lib/activities/submission", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/activities/submission")>()),
  submitActivity: vi.fn(),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: { student: { getLessonProgress: "getLessonProgress" } },
}));

async function renderReload(componentKey: "step-by-step-solver" | "comprehension-quiz", score = 2) {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const lessonSlug =
    componentKey === "step-by-step-solver" ? "module-1-lesson-4" : "module-7-lesson-3";
  const phaseType = componentKey === "step-by-step-solver" ? "explore" : "discourse";
  const sections = [
    {
      id: "source",
      sequenceOrder: 1,
      sectionType: "callout",
      content: { variant: "tip", text: "Read the lesson example." },
    },
    {
      id: "activity",
      sequenceOrder: 2,
      sectionType: "activity",
      content: { activityId: "activities:saved", componentKey },
    },
  ];
  vi.mocked(fetchInternalQuery).mockResolvedValue({
    lessonTitle: "Lesson",
    unitNumber: 1,
    lessonNumber: 4,
    phases: [
      {
        phaseId: "first",
        phaseNumber: 1,
        phaseType,
        status: "available",
        savedActivity: { activityId: "activities:saved", score, maxScore: 2 },
        sections,
      },
      { phaseId: "second", phaseNumber: 2, phaseType, status: "locked", sections },
    ],
  });
  render(await StudentLessonPage({ params: Promise.resolve({ lessonSlug }) }));
  return { lessonSlug, componentKey };
}

describe("reload with a saved activity", () => {
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "enables phase completion and prevents resubmitting the restored %s",
    async (componentKey) => {
      vi.mocked(completePhaseRequest).mockReset();
      vi.mocked(completePhaseRequest).mockResolvedValue({ success: true, nextPhaseUnlocked: true });
      const { lessonSlug } = await renderReload(componentKey);
      expect(screen.getByText("Read the lesson example.")).toBeInTheDocument();
      expect(screen.getByText("Saved score 2 of 2.")).toBeInTheDocument();
      expect(screen.queryByTestId(componentKey)).not.toBeInTheDocument();
      const complete = screen.getByRole("button", { name: "Mark Complete" });
      expect(complete).toBeEnabled();
      fireEvent.click(complete);
      expect(completePhaseRequest).toHaveBeenCalledWith(
        expect.objectContaining({ lessonId: lessonSlug, phaseNumber: 1 }),
      );
      expect(
        await screen.findByTestId(componentKey, undefined, { timeout: 5_000 }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
      expect(screen.queryByText("Saved score 2 of 2.")).not.toBeInTheDocument();
    },
  );
  it.each(["step-by-step-solver", "comprehension-quiz"] as const)(
    "shows a saved imperfect grade and offers a new attempt for %s without submitting",
    async (componentKey) => {
      vi.mocked(submitActivity).mockReset();
      const score = componentKey === "step-by-step-solver" ? 1 : 0;
      await renderReload(componentKey, score);
      expect(screen.getByText(new RegExp("Saved score " + score + " of 2"))).toBeInTheDocument();
      expect(
        await screen.findByTestId(componentKey, undefined, { timeout: 5_000 }),
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /submit/i })).toBeDisabled();
      expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
      expect(submitActivity).not.toHaveBeenCalled();
    },
  );
});
