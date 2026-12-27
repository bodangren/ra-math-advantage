import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { IntegratedLesson } from "@/components/courses/IntegratedLesson";
import {
  checkpoint,
  gradeCheckpoint,
  reviewFor,
  type IntegratedKey,
} from "@/lib/courses/checkpoints";
import { links } from "@/curriculum/prerequisite-practice.json";

const read = vi.hoisted(() => vi.fn());
vi.mock("@/lib/convex/server", () => ({
  internal: { integrated: { getLesson: "lesson" } },
  fetchInternalQuery: read,
}));
afterEach(() => vi.unstubAllGlobals());

function lesson(courseKey: IntegratedKey, number: string, saved?: string) {
  const [unit, index] = number.split(".").map(Number);
  const lessonSlug = `module-${unit}-lesson-${index}`;
  const scope = { courseKey, lessonSlug, profileId: "student", teacher: false };
  const step = (answer: string) => {
    expect(gradeCheckpoint(courseKey, lessonSlug, "checkpoint", answer).correct).toBe(false);
    const guide = reviewFor(courseKey, lessonSlug, answer);
    return {
      stage: "step",
      ordinal: 1,
      prompt: guide.step.prompt,
      source: guide.source,
      feedback: guide.title,
      lastAnswer: answer,
    };
  };
  const state = saved
    ? step(saved)
    : { stage: "checkpoint", ordinal: 0, prompt: checkpoint(courseKey, lessonSlug).prompt };
  read.mockResolvedValueOnce({
    unit,
    number: index,
    title: "Lesson",
    phases: [],
    standards: [],
    canSave: true,
    state,
  });
  return { page: () => IntegratedLesson(scope), step, lessonSlug };
}

it.each([
  ["im1", "1.5", "3", 4, 10],
  ["im1", "2.3", "10", 15, 17],
  ["im1", "3.2", "4", 4, 32],
  ["im2", "4.6", "20", 578, 579],
  ["im2", "7.6", "0.7", 1012, 630],
  ["im2", "9.4", "3", 230, 655],
] as const)(
  "offers the matching earlier check after a specific %s %s miss",
  async (course, number, answer, from, to) => {
    const { page, step } = lesson(course, number);
    const result = step(answer);
    const pair = links.find((p) => p.from === from && p.to === to)!;
    expect(pair.target).toBe(course.toUpperCase() + "." + number);
    expect(pair.source).toBe(result.source.replace(/Integrated Math (\d), Lesson /, "IM$1."));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ state: result })));
    render(await page());
    const panel = within(screen.getByRole("region", { name: "Checkpoint" }));
    expect(panel.queryByRole("link")).toBeNull();
    fireEvent.change(panel.getByLabelText("Your answer"), { target: { value: answer } });
    fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
    expect(await panel.findByText(result.prompt)).toBeVisible();
    const link = panel.getByRole("link");
    expect(link).toHaveAttribute("href", `/student/${course}/prerequisites?pair=${from}-${to}`);
    expect(link).toHaveTextContent(pair.title);
    expect(panel.getByLabelText("Your answer")).toHaveValue("");
  },
);

it.each([
  ["im1", "1.5", "999"],
  ["im2", "9.4", "999"],
  ["im1", "1.2", "-40"],
] as const)(
  "offers only optional lesson practice for an unmatched %s %s miss",
  async (course, number, answer) => {
    const { page, lessonSlug } = lesson(course, number, answer);
    render(await page());
    const panel = within(screen.getByRole("region", { name: "Review one step" }));
    const link = panel.getByRole("link");
    expect(link).toHaveTextContent(/optional/i);
    expect(link).toHaveAttribute(
      "href",
      `/student/${course}/prerequisites?lesson=${lessonSlug}&checkpoint=1`,
    );
  },
);

it("keeps the saved check after a hint and hides it during the follow-up question", async () => {
  const { page, step, lessonSlug } = lesson("im2", "9.4", "3");
  const restored = step("3");
  const hint = { ...restored, ordinal: 2, feedback: "Read the horizontal axis.", lastAnswer: "7" };
  const retry = reviewFor("im2", lessonSlug, "3").retry;
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ state: hint }))
      .mockResolvedValueOnce(
        Response.json({ state: { stage: "retry", ordinal: 3, prompt: retry.prompt } }),
      ),
  );
  render(await page());
  const panel = within(screen.getByRole("region", { name: "Review one step" }));
  const answer = (value: string) => {
    fireEvent.change(panel.getByLabelText("Your answer"), { target: { value } });
    fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
  };
  expect(panel.getByRole("link")).toHaveAttribute(
    "href",
    "/student/im2/prerequisites?pair=230-655",
  );
  answer("7");
  await panel.findByText(hint.feedback);
  expect(panel.getByRole("link")).toHaveAttribute(
    "href",
    "/student/im2/prerequisites?pair=230-655",
  );
  answer("-6");
  await panel.findByText(retry.prompt);
  expect(panel.queryByRole("link")).toBeNull();
});

it("keeps the guided step without a link if the lesson has no prerequisite pair", async () => {
  const { page } = lesson("im1", "1.1", "999");
  render(await page());
  const panel = within(screen.getByRole("region", { name: "Review one step" }));
  expect(panel.getByLabelText("Your answer")).toBeEnabled();
  expect(panel.queryByRole("link")).toBeNull();
});

it("waits for a saved checkpoint miss before offering an earlier check", async () => {
  const { page, step } = lesson("im2", "7.6");
  const send = vi
    .fn()
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce(Response.json({ error: "Try again." }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ state: step("0.7") }));
  vi.stubGlobal("fetch", send);
  render(await page());
  const panel = within(screen.getByRole("region", { name: "Checkpoint" }));
  const input = panel.getByLabelText("Your answer");
  const check = panel.getByRole("button", { name: "Check answer" });
  fireEvent.change(input, { target: { value: "0.7" } });
  for (const error of [/Could not confirm the save/, /Try again\./]) {
    fireEvent.click(check);
    expect(await panel.findByText(error)).toBeVisible();
    expect(panel.queryByRole("link")).toBeNull();
    expect(input).toHaveValue("0.7");
  }
  fireEvent.click(check);
  expect(await panel.findByRole("link")).toHaveAttribute(
    "href",
    "/student/im2/prerequisites?pair=1012-630",
  );
  expect(panel.queryByRole("alert")).toBeNull();
});
