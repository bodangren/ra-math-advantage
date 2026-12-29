import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { POST } from "@/app/api/course-checkpoint/route";
import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
const state = { ordinal: 0, prompt: "Find x.", stage: "checkpoint", feedback: "" };
const lessonSlug = "module-1-lesson-1";
const mocks = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn(), session: vi.fn() }));
// The graded exercise has its own tests.
vi.mock("@/components/courses/IndependentSection", () => ({ IndependentSection: () => null }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    integrated: { getLesson: "lesson", submit: "save", completeReading: "reading" },
    student: { getNextLesson: "next" },
  },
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
it("asks an earlier IM2 13.3 page to reload before checking a different question", async () => {
  expect(
    (await request({ lessonSlug: "module-13-lesson-3", ordinal: 0, answer: "3/4" })).status,
  ).toBe(409);
  expect(mocks.save).not.toHaveBeenCalled();
});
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
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({ prompt: "Find x." });
    expect(screen.getByText(/Your answer: 14/)).toBeVisible();
    expect(screen.getByText("Not correct.")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Review one step" })).toHaveFocus();
    expect(screen.getByText(/Compare distances/)).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
  }
});
it("reviews the numerator in IM2 7.7 when the student counts swimmers who do not run (8/20)", async () => {
  mocks.get.mockResolvedValue({
    title: "Conditional probability",
    unit: 7,
    number: 7,
    phases: [],
    canSave: true,
    state,
    standards: [],
  });
  render(
    await IntegratedLesson({
      lessonSlug: "module-7-lesson-7",
      courseKey: "im2",
      profileId: "s",
      teacher: false,
    }),
  );
  const panel = within(screen.getByRole("region", { name: "Optional practice" }));
  fireEvent.click(panel.getByText("Find the group that sets the denominator"));
  const check = (name: string) => {
    fireEvent.click(panel.getByRole("radio", { name }));
    fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
  };
  expect(panel.queryByRole("radio", { name: "1/5" })).toBeNull();
  check("2/5");
  expect(panel.getByText(/Should the numerator count the overlap/)).toBeVisible();
  fireEvent.click(panel.getByRole("button", { name: "Check an earlier step" }));
  expect(panel.getByText(/what count goes over 15/)).toBeVisible();
  check("8");
  fireEvent.click(panel.getByRole("button", { name: "Try the step again" }));
  check("9");
  expect(panel.getByText(/9 such beads among the 20 red beads/)).toBeVisible();
  fireEvent.click(panel.getByRole("button", { name: "Try a new problem" }));
  check("4/7");
  expect(panel.getByText(/8\/14 = 4\/7/)).toBeVisible();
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

it("marks a phase complete in the phase list and keeps the keyboard position", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ complete: true })));
  try {
    render(
      await IntegratedLesson({ lessonSlug, courseKey: "im1", profileId: "s", teacher: false }),
    );
    const list = within(screen.getByRole("navigation", { name: "Lesson phases" }));
    expect(list.getByText("0 of 2 phases complete")).toBeVisible();
    expect(list.getByRole("link", { name: "Read" })).toHaveAttribute("href", "#section-1");
    const button = screen.getByRole("button", { name: "Mark phase complete" });
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(await screen.findByText("Phase complete")).toHaveFocus();
    expect(list.getByText("1 of 2 phases complete")).toBeVisible();
    expect(list.getByRole("link", { name: "Read · Done" })).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
  }
});
it("counts the Independent work and the checkpoint like the dashboard", async () => {
  const lesson = await mocks.get();
  const feedback = [{ id: "q1", correct: true, hint: "", explanation: "" }];
  const independent = { activityId: "a", props: { questions: [] }, feedback };
  mocks.get.mockImplementation(async (ref: string) =>
    ref === "next" ? null : { ...lesson, independent },
  );
  const solved = { ...state, stage: "solved", lastAnswer: "4", feedback: "Correct. " };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ state: solved })));
  try {
    render(
      await IntegratedLesson({ lessonSlug, courseKey: "im1", profileId: "s", teacher: false }),
    );
    const list = within(screen.getByRole("navigation", { name: "Lesson phases" }));
    expect(list.getByText("1 of 3 phases complete")).toBeVisible();
    expect(list.getByRole("link", { name: "Independent work · Done" })).toHaveAttribute(
      "href",
      "#independent",
    );
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await list.findByText("2 of 3 phases complete")).toBeVisible();
    expect(list.getByRole("link", { name: "Checkpoint · Done" })).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
  }
});
it.each([
  [{ slug: "module-1-lesson-3", title: "Medians", number: "1.3" }, "module-1-lesson-3"],
  [null, undefined],
])("offers the next lesson %j and the dashboard after a solved checkpoint", async (next, slug) => {
  const lesson = await mocks.get();
  mocks.get.mockImplementation(async (ref: string) =>
    ref === "next"
      ? next
      : { ...lesson, state: { ...state, stage: "solved", lastAnswer: "4", feedback: "Correct. " } },
  );
  render(await IntegratedLesson({ lessonSlug, courseKey: "im2", profileId: "s", teacher: false }));
  expect(mocks.get).toHaveBeenCalledWith("next", {
    userId: "s",
    courseKey: "im2",
    unitNumber: 1,
    lessonNumber: 1,
  });
  expect(screen.queryByText("Not correct.")).toBeNull();
  const link = screen.queryByRole("link", { name: /Next lesson/ });
  if (slug) expect(link).toHaveAttribute("href", "/student/im2/lesson/" + slug);
  else expect(link).toBeNull();
  expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard?course=im2",
  );
});
