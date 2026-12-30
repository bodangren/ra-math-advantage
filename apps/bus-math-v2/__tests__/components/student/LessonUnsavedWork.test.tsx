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
  useAuth: () => ({ profile: student ? { role: "student", id: student } : null, loading: false }),
}));
vi.mock("@/components/student/LessonChatbot", () => ({ LessonChatbot: () => null }));
vi.mock("@/hooks/usePhaseProgress", () => ({
  usePhaseProgress: () => ({
    data: { phases: [1, 2, 3].map((number) => ({ phaseId: String(number), status: "available" })) },
    refetch: vi.fn(),
  }),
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
function lessonView(activities: string[], preview = false, serverStudentId?: string) {
  return (
    <LessonRenderer
      serverStudentId={serverStudentId}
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
    localStorage.clear();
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
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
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

  it("keeps journal questions read-only in teacher preview", async () => {
    lesson(["reflection-journal"], true);
    expect(await screen.findByLabelText(/most challenging part/i)).toHaveAttribute("readonly");
    expect(screen.getByText(/cannot save a reflection in this preview/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Save Reflection" })).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });

  it("keeps unsaved journal text through a failed save and releases the warning after a draft save", async () => {
    lesson(["reflection-journal"]);
    save.mockResolvedValueOnce(Response.json({ error: "Save failed" }, { status: 500 }));
    const field = await screen.findByLabelText(/most challenging part/i);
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

  it.each([
    ["reflection-journal", /most challenging part/i],
    ["peer-critique-form", /check the balance/i],
  ] as const)(
    "keeps %s on a cancelled Back and lets a confirmed Back reach the router",
    async (id, label) => {
      const route = vi.fn();
      window.addEventListener("popstate", route);
      try {
        const phase = "/student/lesson/lesson?phase=2";
        window.history.replaceState({ phase: 2 }, "", phase);
        lesson([id]);
        const field = await screen.findByLabelText(label);
        fireEvent.change(field, { target: { value: "Private response" } });
        const back = () => {
          window.history.replaceState(null, "", "/student/lesson/lesson?phase=1");
          window.dispatchEvent(new PopStateEvent("popstate"));
        };
        back();
        expect(confirmLeave).toHaveBeenCalledOnce();
        expect(route).not.toHaveBeenCalled();
        expect(window.location.search).toBe("?phase=2");
        expect(window.history.state).toEqual({ phase: 2 });
        expect(field).toHaveValue("Private response");
        confirmLeave.mockReturnValue(true);
        back();
        expect(route).toHaveBeenCalledOnce();
        expect(window.location.search).toBe("?phase=1");
      } finally {
        window.removeEventListener("popstate", route);
      }
    },
  );

  it("cancels native Back before the router changes the phase and asks only once on leave", async () => {
    const navigation = Object.assign(new EventTarget(), { currentEntry: { index: 3 } });
    vi.stubGlobal("navigation", navigation);
    lesson(["reflection-journal"]);
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    const back = (sameDocument: boolean) =>
      navigation.dispatchEvent(
        Object.assign(new Event("navigate", { cancelable: true }), {
          navigationType: "traverse",
          destination: { sameDocument },
        }),
      );
    expect(back(false)).toBe(true);
    expect(confirmLeave).not.toHaveBeenCalled();
    expect(back(true)).toBe(false);
    expect(field).toHaveValue("Private response");
    confirmLeave.mockReturnValue(true);
    expect(back(true)).toBe(true);
    window.history.replaceState(null, "", "/student");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(confirmLeave).toHaveBeenCalledTimes(2);
  });

  it("restores the original history entry without sending the router either traversal", async () => {
    const navigation = Object.assign(new EventTarget(), { currentEntry: { index: 3 } });
    vi.stubGlobal("navigation", navigation);
    const go = vi.spyOn(window.history, "go").mockImplementation(() => {});
    lesson(["reflection-journal"]);
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    const route = vi.fn();
    window.addEventListener("popstate", route);
    try {
      const traverse = (index: number, cancelable: boolean) =>
        navigation.dispatchEvent(
          Object.assign(new Event("navigate", { cancelable }), {
            navigationType: "traverse",
            destination: { sameDocument: true, index },
          }),
        );
      expect(traverse(1, false)).toBe(true);
      expect(confirmLeave).toHaveBeenCalledOnce();
      navigation.currentEntry.index = 1;
      window.history.replaceState(null, "", "/student");
      window.dispatchEvent(new PopStateEvent("popstate"));
      expect(go).toHaveBeenCalledWith(2);
      expect(traverse(3, true)).toBe(true);
      navigation.currentEntry.index = 3;
      window.history.replaceState(null, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
      expect(route).not.toHaveBeenCalled();
      expect(confirmLeave).toHaveBeenCalledOnce();
      expect(field).toHaveValue("Private response");
    } finally {
      window.removeEventListener("popstate", route);
    }
  });

  it("completes a reading phase for the verified account if session lookup fails", async () => {
    student = "";
    const complete = vi.fn(async () => Response.json({ success: true, nextPhaseUnlocked: true }));
    vi.stubGlobal("fetch", complete);
    render(lessonView([], false, "first"));
    await waitFor(() => expect(complete).toHaveBeenCalledOnce());
    expect(complete).toHaveBeenCalledWith(
      "/api/phases/complete",
      expect.objectContaining({
        headers: expect.objectContaining({ "X-Activity-Student": "first" }),
      }),
    );
  });

  it("keeps the warning and account check if the client session request fails", async () => {
    student = "";
    const ids = ["reflection-journal"];
    const view = render(lessonView(ids, false, "first"));
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    expect(warned()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
    await screen.findByRole("button", { name: "Draft saved" });
    expect(save.mock.calls[0][0].headers["X-Activity-Student"]).toBe("first");
    fireEvent.change(field, { target: { value: "Unsaved response" } });
    student = "second";
    view.rerender(lessonView(ids, false, "first"));
    expect(await screen.findByLabelText(/most challenging part/i)).toHaveValue("");
    expect(warned()).toBe(false);
  });

  it("keeps the same workbook position and selection during a routine tab check", async () => {
    document.cookie = "bm-signin=first; path=/";
    try {
      lesson(["reflection-journal"]);
      const field = await screen.findByLabelText<HTMLTextAreaElement>(/most challenging part/i);
      fireEvent.change(field, { target: { value: "Private response" } });
      field.focus();
      field.setSelectionRange(3, 8);
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValueOnce(new Response(null, { status: 503 }))
          .mockResolvedValueOnce(Response.json({ authenticated: true, user: { id: "student" } })),
      );
      fireEvent(document, new Event("visibilitychange"));
      expect(field).toBeVisible();
      await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
      expect(field).toHaveFocus();
      expect(field.selectionStart).toBe(3);
      expect(field.selectionEnd).toBe(8);
      expect(field).toHaveValue("Private response");
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValueOnce(new Response(null, { status: 503 }))
          .mockResolvedValueOnce(new Response(null, { status: 503 }))
          .mockResolvedValueOnce(Response.json({ authenticated: true, user: { id: "student" } })),
      );
      fireEvent(document, new Event("visibilitychange"));
      const retry = await screen.findByRole("button", { name: "Check sign-in again" });
      retry.focus();
      fireEvent.click(retry);
      await waitFor(() => expect(field).toBeVisible());
      expect(field).toHaveFocus();
      expect(field.selectionStart).toBe(3);
      expect(field.selectionEnd).toBe(8);
      document.cookie = "bm-signin=second; path=/";
      fireEvent(document, new Event("visibilitychange"));
      expect(field).not.toBeVisible();
      expect(field.closest("[hidden]")).toBeNull();
      expect(field.closest("[inert]")).not.toBeNull();
    } finally {
      document.cookie = "bm-signin=; max-age=0; path=/";
    }
  });

  it("hides a returning tab until the same student is verified and clears work on a switch", async () => {
    lesson(["reflection-journal"]);
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    const session = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ authenticated: true, user: { id: "student" } }))
      .mockResolvedValueOnce(Response.json({ authenticated: true, user: { id: "other" } }));
    vi.stubGlobal("fetch", session);
    fireEvent(document, new Event("visibilitychange"));
    expect(field).not.toBeVisible();
    fireEvent.click(await screen.findByRole("button", { name: "Check sign-in again" }));
    await waitFor(() => expect(field).toBeVisible());
    expect(field).toHaveValue("Private response");
    fireEvent(document, new Event("visibilitychange"));
    await screen.findByText("Your account changed. Open the lesson again.");
    expect(field).not.toBeInTheDocument();
    expect(warned()).toBe(false);
  });

  it("does not keep a failed session request after a verified sign-in", async () => {
    const view = lesson(["reflection-journal"]);
    await screen.findByLabelText(/most challenging part/i);
    const original = globalThis.fetch;
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    fireEvent(document, new Event("visibilitychange"));
    await screen.findByRole("button", { name: "Check sign-in again" });
    vi.stubGlobal("fetch", original);
    student = "second";
    view.rerender(lessonView(["reflection-journal"]));
    expect(await screen.findByLabelText(/most challenging part/i)).toBeVisible();
  });

  it("clears unsaved answers and warnings when the signed-in account changes", async () => {
    const ids = ["reflection-journal"];
    const view = lesson(ids);
    const first = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(first, { target: { value: "Private response" } });
    expect(warned()).toBe(true);
    student = "second";
    view.rerender(lessonView(ids));
    expect(await screen.findByLabelText(/most challenging part/i)).toHaveValue("");
    expect(warned()).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });

  it("clears private text on sign-out even with a server-verified student", async () => {
    const ids = ["reflection-journal"];
    const view = render(lessonView(ids, false, student));
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    student = "";
    view.rerender(lessonView(ids, false, "student"));
    expect(await screen.findByLabelText(/most challenging part/i)).toHaveValue("");
    expect(warned()).toBe(false);
  });

  it("resets the form when the server account changes while session lookup is unavailable", async () => {
    student = "";
    const ids = ["reflection-journal"];
    const view = render(lessonView(ids, false, "first"));
    const field = await screen.findByLabelText(/most challenging part/i);
    fireEvent.change(field, { target: { value: "Private response" } });
    view.rerender(lessonView(ids, false, "second"));
    expect(await screen.findByLabelText(/most challenging part/i)).toHaveValue("");
    expect(warned()).toBe(false);
  });

  it("protects each activity separately, including ratings before a critique has text", async () => {
    lesson(["reflection-journal", "peer-critique-form"]);
    fireEvent.click(await screen.findByRole("button", { name: "Total rating 4" }));
    expect(warned()).toBe(true);
    fireEvent.change(await screen.findByLabelText(/most challenging part/i), {
      target: { value: "My notes" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Reflection" }));
    await screen.findByRole("button", { name: "Draft saved" });
    expect(warned()).toBe(true);
    fireEvent.change(screen.getByLabelText("Group you review"), { target: { value: "Team 2" } });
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
