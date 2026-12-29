import { fireEvent, render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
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

function lesson(
  courseKey: IntegratedKey,
  number: string,
  saved?: string,
  teacher = false,
  canSave = true,
) {
  const [unit, index] = number.split(".").map(Number);
  const lessonSlug = `module-${unit}-lesson-${index}`;
  const scope = { courseKey, lessonSlug, profileId: "student", teacher };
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
    canSave,
    state,
  });
  return { page: () => IntegratedLesson(scope), step, lessonSlug };
}

it.each([
  ["im1", "1.1"],
  ["im2", "1.3"],
  ["im2", "7.2"],
] as const)("describes the prompt and answer format in %s %s", async (course, number) => {
  const { page, lessonSlug } = lesson(course, number);
  render(await page());
  const { prompt } = checkpoint(course, lessonSlug);
  const format = "Enter the value without units. Use / for fractions.";
  expect(screen.getByText(format)).toBeVisible();
  expect(screen.getByRole("textbox", { name: "Your answer" })).toHaveAccessibleDescription(
    `${prompt} ${format}`,
  );
});

it.each([
  ["im1", "1.5", "3", 4, 10],
  ["im1", "2.3", "10", 15, 17],
  ["im1", "3.2", "4", 4, 32],
  ["im1", "8.4", "10", 286, 293],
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
  ["im1", "5.6", "35", 158, 164, "Integrated Math 1, Lesson 2.3"],
  ["im1", "6.1", "6", 173, 172, "This lesson"],
  ["im1", "7.1", "5", 230, 237, "This lesson"],
  ["im1", "7.4", "2", 255, 256, "This lesson"],
  ["im1", "9.7", "22.5", 399, 405, "Integrated Math 1, Lesson 1.6"],
  ["im1", "10.4", "14", 436, 437, "This lesson"],
  ["im1", "11.7", "0.1", 464, 463, "This lesson"],
  ["im1", "13.2", "7", 493, 492, "Integrated Math 1, Lesson 11.4"],
  ["im2", "7.7", "0.3", 634, 631, "This lesson"],
  ["im2", "10.6", "6", 678, 681, "Integrated Math 1, Lesson 1.4"],
  ["im2", "11.2", "6", 954, 960, "This lesson"],
] as const)(
  "restores the matched practice in %s %s without replacing the saved source",
  async (course, number, answer, from, to, source) => {
    const { page, step } = lesson(course, number, answer);
    const result = step(answer);
    const pair = links.find((row) => row.from === from && row.to === to)!;
    expect(pair.target).toBe(course.toUpperCase() + "." + number);
    expect(pair.source).toBe(pair.target);
    expect(result.source).toBe(source);
    render(await page());
    const panel = within(screen.getByRole("region", { name: "Review one step" }));
    expect(panel.getByText(source)).toBeVisible();
    expect(panel.getByText(result.prompt)).toBeVisible();
    const link = panel.getByRole("link");
    expect(link).toHaveAttribute("href", `/student/${course}/prerequisites?pair=${from}-${to}`);
    expect(link).toHaveTextContent(pair.title);
  },
);

it.each([
  ["-7", "specific", "2.2"],
  ["12", "general", "1.2"],
] as const)(
  "keeps the IM1 5.1 %s review and checks the intercept instead of the slope",
  async (answer, branch, earlier) => {
    const { page, lessonSlug } = lesson("im1", "5.1", answer);
    expect(reviewFor("im1", lessonSlug, answer).kind).toBe(branch);
    render(await page());
    const panel = within(screen.getByRole("region", { name: "Review one step" }));
    expect(panel.getByText("Integrated Math 1, Lesson " + earlier)).toBeVisible();
    expect(panel.getByRole("link", { name: /find the missing intercept/ })).toHaveAttribute(
      "href",
      "/student/im1/prerequisites?pair=59-106",
    );
  },
);

it.each([
  ["im1", "1.5", "-13", "4-10", "Integrated Math 1, Lesson 1.2"],
  ["im1", "2.3", "5.8", "15-17", "This lesson"],
  ["im1", "3.2", "-4", "4-32", "Integrated Math 1, Lesson 1.2"],
  ["im1", "5.3", "12", "107-132", "Integrated Math 1, Lesson 4.2"],
  ["im1", "9.7", "18", "399-405", "Integrated Math 1, Lesson 1.6"],
  ["im1", "10.4", "8", "436-437", "Integrated Math 1, Lesson 10.3"],
  ["im1", "11.7", "0.005", "464-463", "Integrated Math 1, Lesson 10.3"],
  ["im1", "13.2", "-2", "493-492", "Integrated Math 1, Lesson 11.4"],
  ["im1", "14.3", "8", "512-511", "Integrated Math 1, Lesson 14.1"],
  ["im2", "7.6", "0.5", "1012-630", "Integrated Math 2, Lesson 7.2"],
  ["im2", "7.7", "0.4", "634-631", "Integrated Math 1, Lesson 9.7"],
  ["im2", "11.2", "3", "954-960", "Entry skill"],
] as const)(
  "links the general review prompt in %s %s after a miss and on reload",
  async (course, number, answer, pair, source) => {
    const { page, step, lessonSlug } = lesson(course, number);
    expect(reviewFor(course, lessonSlug, answer).kind).toBe("general");
    const result = step(answer);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ state: result })));
    const view = render(await page());
    const checkpointPanel = within(screen.getByRole("region", { name: "Checkpoint" }));
    fireEvent.change(checkpointPanel.getByLabelText("Your answer"), { target: { value: answer } });
    fireEvent.click(checkpointPanel.getByRole("button", { name: "Check answer" }));
    const checkLink = async () => {
      const panel = within(await screen.findByRole("region", { name: "Review one step" }));
      expect(panel.getByText(result.prompt)).toBeVisible();
      expect(panel.getByText(source)).toBeVisible();
      expect(panel.getByRole("link", { name: /Optional check/ })).toHaveAttribute(
        "href",
        `/student/${course}/prerequisites?pair=${pair}`,
      );
    };
    await checkLink();
    view.unmount();
    render(await lesson(course, number, answer).page());
    await checkLink();
  },
);

it.each([
  ["im1", "2.4", "999"],
  ["im1", "5.3", "15"],
  ["im1", "9.4", "9"],
  ["im1", "14.3", "12"],
  ["im2", "7.6", "0.12"],
  ["im2", "8.3", "2"],
  ["im2", "10.6", "999"],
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

it.each(["im1", "im2"] as const)("waits until %s can capture the first answer", async (course) => {
  const { page } = lesson(course, "1.5");
  const element = await page();
  const preview = document.createElement("div");
  preview.innerHTML = renderToStaticMarkup(element);
  const form = within(preview.querySelector<HTMLElement>("#checkpoint")!);
  expect(form.getByLabelText("Your answer")).toBeDisabled();
  expect(form.getByRole("button", { name: "Check answer" })).toBeDisabled();
  render(element);
  const panel = within(screen.getByRole("region", { name: "Checkpoint" }));
  const input = panel.getByLabelText("Your answer");
  expect(input).toBeEnabled();
  fireEvent.change(input, { target: { value: "3" } });
  expect(panel.getByRole("button", { name: "Check answer" })).toBeEnabled();
});

it.each([
  ["im1", "6.1", "Graph the solution on a number line", "173-172"],
  ["im2", "7.7", "Find the group that sets the denominator", "634-631"],
] as const)(
  "offers a saved %s check after a missed optional retry only for active students",
  async (course, number, title, pair) => {
    for (const [teacher, canSave] of [
      [true, false],
      [false, false],
      [false, true],
    ]) {
      const { page } = lesson(course, number, undefined, teacher, canSave);
      const view = render(await page());
      const summary = screen.getByText(title);
      fireEvent.click(summary);
      const practice = within(summary.closest("details")!);
      fireEvent.click(practice.getByRole("button", { name: "Practice an earlier step first" }));
      for (const stage of ["step", "retry"]) {
        const wrong = course === "im1" ? ["Open at −3, right", "Open at 2, left"] : ["1/5", "5/8"];
        fireEvent.click(practice.getByRole("radio", { name: wrong[stage === "step" ? 0 : 1] }));
        fireEvent.click(practice.getByRole("button", { name: "Check answer" }));
        if (stage === "step")
          fireEvent.click(practice.getByRole("button", { name: "Try the step again" }));
      }
      const link = practice.queryByRole("link", { name: /Try a saved check/ });
      if (!teacher && canSave)
        expect(link).toHaveAttribute("href", `/student/${course}/prerequisites?pair=${pair}`);
      else expect(link).toBeNull();
      view.unmount();
    }
  },
);
