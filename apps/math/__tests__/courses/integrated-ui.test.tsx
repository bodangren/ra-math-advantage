import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { POST } from "@/app/api/course-checkpoint/route";
import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
const state = { ordinal: 0, prompt: "Find x.", stage: "checkpoint", feedback: "" };
const lessonSlug = "module-1-lesson-1";
const mocks = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn(), session: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { integrated: { getLesson: "lesson", submit: "save", completeReading: "reading" } },
  fetchInternalQuery: mocks.get,
  fetchInternalMutation: mocks.save,
}));
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ sub: "s", role: "student" });
  mocks.get.mockResolvedValue({
    title: "A lesson",
    unit: 1,
    number: 1,
    phases: [
      { title: "Read", sections: ["The two lengths are equal."], phaseNumber: 1, complete: false },
    ],
    canSave: true,
    state,
    standards: [],
  });
});
function request(body: Record<string, unknown>, user = "s") {
  return POST(
    new Request("http://localhost/api/course-checkpoint", {
      method: "POST",
      headers: { "x-lesson-user": user, "content-type": "application/json" },
      body: JSON.stringify({ lessonSlug, courseKey: "im2", ...body }),
    }),
  );
}
it("submits only authenticated student answers and rejects supplied grades", async () => {
  const input = { ordinal: 0, answer: "4" };
  expect((await request({ ...input, score: 1 })).status).toBe(400);
  expect((await request(input, "other")).status).toBe(401);
  expect(mocks.save).not.toHaveBeenCalled();
  mocks.save.mockResolvedValue(state);
  expect((await request(input)).status).toBe(200);
  expect(mocks.save).toHaveBeenCalledWith("save", {
    ...input,
    courseKey: "im2",
    lessonSlug,
    profileId: "s",
  });
  mocks.session.mockResolvedValue(new Response(null, { status: 403 }));
  expect((await request(input)).status).toBe(403);
  expect(mocks.save).toHaveBeenCalledTimes(1);
});
it("explains an unassigned IM2 lesson without showing its answers", async () => {
  mocks.get.mockResolvedValue({ unassigned: true });
  render(await IntegratedLesson({ lessonSlug, courseKey: "im2", profileId: "s", teacher: false }));
  expect(screen.getByText(/Ask your teacher to assign this lesson/)).toBeVisible();
  expect(screen.queryByRole("textbox")).toBeNull();
});
it("offers a guided step after an incorrect answer and keeps the response", async () => {
  const send = vi.fn().mockResolvedValue(
    Response.json({
      state: {
        ordinal: 1,
        stage: "step",
        feedback: "Compare distances.",
        lastAnswer: "14",
        prompt: "Find the other distance.",
      },
    }),
  );
  vi.stubGlobal("fetch", send);
  try {
    render(
      await IntegratedLesson({ lessonSlug, courseKey: "im2", profileId: "s", teacher: false }),
    );
    expect(screen.getByText("Find x.")).toBeVisible();
    fireEvent.change(screen.getByRole("textbox", { name: "Your answer" }), {
      target: { value: "14" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Find the other distance.")).toBeVisible();
    expect(screen.getByText(/Your answer: 14/)).toBeVisible();
    expect(screen.getByText(/Compare distances/)).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
  }
});
it.each(["im1", "im2"] as const)(
  "shows the Common Core notice with %s student standards only",
  async (courseKey) => {
    const content = {
      title: "A lesson",
      unit: 1,
      number: 1,
      phases: [],
      canSave: true,
      state,
      standards: [{ code: "A-CED.A.1", description: "Create an equation.", primary: true }],
    };
    mocks.get.mockResolvedValue(content);
    const lesson = { lessonSlug, courseKey, profileId: "s" };
    const view = render(await IntegratedLesson({ ...lesson, teacher: false }));
    const disclosure = screen.getByText("Lesson standards");
    fireEvent.click(disclosure);
    const details = disclosure.closest("details");
    expect(details).toHaveTextContent("HSA-CED.A.1");
    expect(details).toHaveTextContent("National Governors Association Center for Best Practices");
    expect(details).toHaveTextContent(
      "Council of Chief State School Officers. All rights reserved.",
    );
    view.rerender(await IntegratedLesson({ ...lesson, profileId: "t", teacher: true }));
    expect(screen.queryByText(/National Governors Association/)).toBeNull();
    mocks.get.mockResolvedValue({ ...content, standards: [] });
    view.rerender(await IntegratedLesson({ ...lesson, teacher: false }));
    expect(screen.queryByText(/National Governors Association/)).toBeNull();
  },
);
it("does not render a graded submit button in teacher preview", async () => {
  render(await IntegratedLesson({ lessonSlug, courseKey: "im1", profileId: "t", teacher: true }));
  expect(screen.queryByRole("button", { name: "Check answer" })).toBeNull();
  expect(screen.getByText("Teacher key")).toBeVisible();
});
