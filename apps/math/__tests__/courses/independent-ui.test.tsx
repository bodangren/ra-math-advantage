import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ConvexError } from "convex/values";
import { IndependentSection } from "@/components/courses/IndependentSection";
// Load the exercise now. The page loads it on demand, which is slow on a busy computer.
import "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { POST } from "@/app/api/activities/submit/route";
import { independentLesson, independentProps } from "@/lib/courses/independent";

const mocks = vi.hoisted(() => ({ refresh: vi.fn(), save: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "s", role: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: { activities: { submitActivity: "submit" } },
  fetchInternalMutation: mocks.save,
  fetchInternalQuery: vi.fn(),
}));
const lessonSlug = "module-1-lesson-4";
const lesson = { profileId: "s", courseKey: "im1" as const, lessonSlug };
const source = independentLesson("im1", lessonSlug)!;
const work = { activityId: "a", props: independentProps(source), feedback: [] };
const answers = { q1: "721", q2: "36", q3: "2x+15", q4: "3y-12" };
const receipt = {
  attemptNumber: 1,
  answers,
  parts: Object.keys(answers).map((partId) => ({ partId, isCorrect: partId !== "q4" })),
  score: 3,
  maxScore: 4,
};
const fetchMock = vi.fn();
beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal("fetch", fetchMock);
});
const json = (body: unknown, status = 200) => Response.json(body, { status });
async function fill() {
  const fields = await screen.findAllByRole("textbox");
  expect(fields).toHaveLength(4);
  await waitFor(() => expect(fields[0]).toBeEnabled());
  Object.values(answers).forEach((value, i) => fireEvent.change(fields[i], { target: { value } }));
}

it("submits the work, keeps one key for a retry and offers a correction", async () => {
  fetchMock
    .mockResolvedValueOnce(json({ receipt: null }))
    .mockResolvedValueOnce(json({ error: "Failed" }, 503))
    .mockResolvedValueOnce(
      json({ success: true, submissionId: "x", score: 3, maxScore: 4, receipt }),
    );
  const { container } = render(
    <IndependentSection work={work} lesson={lesson} teacher={false} canSave />,
  );
  expect(screen.getByText(/Do this work without help/)).toBeVisible();
  expect(container.textContent).not.toMatch(/grade|My skills|master/i);
  await fill();
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Retry submission" }));
  expect(await screen.findByText(/Partly correct/)).toBeVisible();
  const [first, second] = fetchMock.mock.calls.slice(1).map(([, init]) => init);
  expect(first.headers["Idempotency-Key"]).toBeTruthy();
  expect(second.headers["Idempotency-Key"]).toBe(first.headers["Idempotency-Key"]);
  expect(second.headers["x-lesson-user"]).toBe("s");
  expect(JSON.parse(second.body)).toMatchObject({ mode: "independent_practice", answers });
  expect(mocks.refresh).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Correct my answers" })).toBeEnabled();
});

it("restores a saved score and shows the hint for a missed question", async () => {
  fetchMock.mockResolvedValue(json({ receipt }));
  const feedback = source.questions.map(({ id, hint, explanation }) => ({
    id,
    hint,
    explanation,
    correct: id !== "q4",
  }));
  render(
    <IndependentSection
      work={{ ...work, feedback }}
      lesson={lesson}
      teacher={false}
      canSave={false}
    />,
  );
  expect(await screen.findByText(/Partly correct/)).toBeVisible();
  expect(screen.getByText("Hint: " + source.questions[3].hint)).toBeVisible();
  expect(screen.queryByText("Hint: " + source.questions[0].hint)).toBeNull();
  // A completed course is read-only.
  expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Correct my answers" })).toBeNull();
});

it("shows both endpoints in IM1 3.6 and submits the full selected description", async () => {
  const lessonSlug = "module-3-lesson-6";
  const set = independentLesson("im1", lessonSlug)!;
  const chosen = "A line segment that goes down from (0, 900) to (15, 0)";
  const response = { q1: chosen, q2: "6", q3: "16x-240", q4: "7" };
  fetchMock
    .mockResolvedValueOnce(json({ receipt: null }))
    .mockResolvedValueOnce(
      json({ success: true, submissionId: "x", receipt: { ...receipt, answers: response } }),
    );
  render(
    <IndependentSection
      work={{ ...work, props: independentProps(set) }}
      lesson={{ ...lesson, lessonSlug }}
      teacher={false}
      canSave
    />,
  );
  const end15 = await screen.findByRole("radio", { name: chosen });
  const end60 = screen.getByRole("radio", { name: /down from .* to \(60, 0\)/ });
  await waitFor(() => expect(end15).toBeEnabled());
  fireEvent.click(end60);
  fireEvent.click(end15);
  expect(end60).not.toBeChecked();
  expect(end15).toBeChecked();
  screen
    .getAllByRole("textbox")
    .forEach((field, i) =>
      fireEvent.change(field, { target: { value: Object.values(response)[i + 1] } }),
    );
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  await waitFor(() => expect(mocks.refresh).toHaveBeenCalledOnce());
  expect(JSON.parse(fetchMock.mock.calls[1][1].body).answers).toEqual(response);
});

it("shows the saved shading direction in a closed IM2 8.5 lesson", async () => {
  const lessonSlug = "module-8-lesson-5";
  const set = independentLesson("im2", lessonSlug)!;
  const q4 = "Solid line through (30, 0) and (0, 20), shaded above";
  fetchMock.mockResolvedValue(
    json({ receipt: { ...receipt, answers: { q1: "(10,0)", q2: "(4,2)", q3: "y>=3x-5", q4 } } }),
  );
  const feedback = set.questions.map(({ id, hint, explanation }) => ({
    id,
    hint,
    explanation,
    correct: id !== "q4",
  }));
  render(
    <IndependentSection
      work={{ ...work, props: independentProps(set), feedback }}
      lesson={{ ...lesson, courseKey: "im2", lessonSlug }}
      teacher={false}
      canSave={false}
    />,
  );
  await screen.findByText(/Partly correct/);
  const above = screen.getByRole("radio", { name: q4 });
  expect(above).toBeChecked();
  expect(above).toBeDisabled();
  expect(
    screen.getByRole("radio", { name: "Solid line through (30, 0) and (0, 20), shaded below" }),
  ).not.toBeChecked();
});

it("shows the key to a teacher and no form", () => {
  render(<IndependentSection work={work} lesson={lesson} teacher canSave={false} />);
  expect(screen.getByText("Independent work key")).toBeVisible();
  expect(screen.getByText(source.questions[0].explanation)).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("tells a student without access to ask the teacher", async () => {
  mocks.save.mockRejectedValue(new ConvexError("unavailable"));
  const response = await POST(
    new Request("http://localhost/api/activities/submit", {
      method: "POST",
      headers: { "Idempotency-Key": "k", "x-lesson-user": "s" },
      body: JSON.stringify({
        contractVersion: "practice.v1",
        activityId: "a",
        mode: "independent_practice",
        status: "submitted",
        attemptNumber: 1,
        submittedAt: new Date(0).toISOString(),
        answers,
        parts: [],
      }),
    }),
  );
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({
    error: "Ask your teacher to check your enrollment and lesson assignment.",
  });
});
