import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LessonRenderer } from "@/components/student/LessonRenderer";
import { AccountingEquationEventActivity } from "@/components/activities/accounting/AccountingEquationEventActivity";
import { accountingEquationEventDrafts } from "@/lib/practice/drafts/accounting-equation-event";
import { PeerCritiqueForm } from "@/components/activities/quiz/PeerCritiqueForm";
import { ReflectionJournal } from "@/components/activities/quiz/ReflectionJournal";

let student = "student";
const push = vi.fn();
const confirmLeave = vi.fn();
const save = vi.fn();
const Amount = () => <input aria-label="Amount" />;

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({ profile: { role: "student", id: student }, loading: false }),
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/hooks/usePhaseProgress", () => ({
  usePhaseProgress: () => ({
    data: { phases: [1, 2, 3].map((number) => ({ phaseId: String(number), status: "available" })) },
    refetch: vi.fn(),
  }),
}));
vi.mock("@/hooks/usePhaseCompletion", () => ({
  usePhaseCompletion: () => ({ completePhase: vi.fn() }),
}));
vi.mock("@/lib/activities/registry", () => ({
  getActivityComponent: (key: string) => {
    if (key === "accounting-equation-event") return AccountingEquationEventActivity;
    if (key === "reflection-journal") return ReflectionJournal;
    if (key === "peer-critique-form") return PeerCritiqueForm;
    return Amount;
  },
}));

function lesson(activities: string[], preview = false) {
  return render(lessonView(activities, preview));
}
function lessonView(activities: string[], preview = false) {
  return (
    <LessonRenderer
      lesson={{
        id: "lesson",
        slug: "lesson",
        unitNumber: 1,
        title: "Lesson",
        description: null,
        learningObjectives: null,
        orderIndex: 1,
        metadata: null,
      }}
      phases={[1, 2, 3].map((number) => ({
        id: String(number),
        title: "Work",
        phaseNumber: number,
        estimatedMinutes: 5,
        contentBlocks: activities.map((id) => ({
          type: "activity" as const,
          id,
          activityId: id,
          required: true,
        })),
      }))}
      lessonSlug="lesson"
      currentPhaseNumber={2}
      preview={preview}
    />
  );
}

function warned() {
  return !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
}

describe("Unsaved lesson work", () => {
  beforeEach(() => {
    student = "student";
    push.mockReset();
    save.mockReset().mockImplementation(() => Response.json({}));
    confirmLeave.mockReset().mockReturnValue(false);
    vi.stubGlobal("confirm", confirmLeave);
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      if (url === "/api/progress/assessment") return save(init);

      const id = url.split("/").pop();
      return Response.json({
        id,
        componentKey: id,
        displayName: id,
        props:
          id === "accounting-equation-event"
            ? accountingEquationEventDrafts.guided
            : {
                prompts: [],
                categories: [{ id: "total", title: "Total", prompt: "Check the balance" }],
                teacherReview: true,
              },
      });
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("checks the dashboard, stepper, phase buttons and tab close after an amount changes", async () => {
    const view = lesson(["accounting-equation-event"]);
    const amount = await screen.findByLabelText("Cash change amount");
    expect(warned()).toBe(false);
    fireEvent.change(amount, { target: { value: "250" } });
    expect(warned()).toBe(true);
    expect(fireEvent.click(screen.getByRole("link", { name: "Dashboard" }))).toBe(false);
    fireEvent.click(screen.getAllByRole("button", { name: "Phase 1: Work" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "Previous Phase" }));
    fireEvent.click(screen.getByRole("button", { name: "Next Phase" }));
    expect(confirmLeave).toHaveBeenCalledTimes(4);
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Cash change amount")).toHaveValue("250");
    confirmLeave.mockReturnValue(true);
    fireEvent.click(screen.getByRole("button", { name: "Previous Phase" }));
    expect(push).toHaveBeenCalledWith("/student/lesson/lesson?phase=1");
    view.unmount();
    expect(warned()).toBe(false);
  });

  it("warns when a radio choice is the only change", async () => {
    lesson(["accounting-equation-event"]);
    const choices = await screen.findAllByRole("radio", { name: "Cash: Asset" });
    fireEvent.click(choices[0]);
    expect(warned()).toBe(true);
  });

  it("keeps unsaved journal text through a failed save and releases the warning after a draft save", async () => {
    lesson(["reflection-journal"]);
    save.mockResolvedValueOnce(Response.json({ error: "Save failed" }, { status: 500 }));
    const field = await screen.findByLabelText(/response to courage/i);
    fireEvent.change(field, { target: { value: "I compared the totals." } });
    fireEvent.click(screen.getByRole("button", { name: "Previous Phase" }));
    expect(confirmLeave).toHaveBeenCalledTimes(1);
    expect(field).toHaveValue("I compared the totals.");
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
    await screen.findByText("Save failed");
    expect(warned()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
    await screen.findByRole("button", { name: "Draft saved" });
    expect(save.mock.calls[0][0].headers["X-Activity-Student"]).toBe("student");
    expect(save.mock.calls[1]).toEqual(save.mock.calls[0]);
    expect(warned()).toBe(false);
    fireEvent.change(field, { target: { value: "Another idea" } });
    expect(warned()).toBe(true);
  });

  it("clears unsaved answers and warnings when the signed-in account changes", async () => {
    const ids = ["reflection-journal"];
    const view = lesson(ids);
    const first = await screen.findByLabelText(/response to courage/i);
    fireEvent.change(first, { target: { value: "Private response" } });
    expect(warned()).toBe(true);
    student = "second";
    view.rerender(lessonView(ids));
    expect(await screen.findByLabelText(/response to courage/i)).toHaveValue("");
    expect(warned()).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });

  it("protects each activity separately, including ratings before a critique has text", async () => {
    lesson(["reflection-journal", "peer-critique-form"]);
    fireEvent.click(await screen.findByRole("button", { name: "Total rating 4" }));
    expect(warned()).toBe(true);
    fireEvent.change(await screen.findByLabelText(/response to courage/i), {
      target: { value: "My notes" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
    await screen.findByRole("button", { name: "Draft saved" });
    expect(warned()).toBe(true);
    fireEvent.change(screen.getByLabelText("Check the balance"), {
      target: { value: "The figures agree." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit feedback" }));
    await screen.findByRole("button", { name: "Feedback saved" });
    await waitFor(() => expect(warned()).toBe(false));
    expect(save).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["spreadsheet-evaluator", false],
    ["accounting-equation-event", true],
  ] as const)("leaves workbook and preview saves alone for %s", async (id, preview) => {
    lesson([id], preview);
    const label = preview ? "Cash change amount" : "Amount";
    fireEvent.change(await screen.findByLabelText(label), { target: { value: "10" } });
    expect(warned()).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Previous Phase" }));
    expect(confirmLeave).not.toHaveBeenCalled();
  });
});
