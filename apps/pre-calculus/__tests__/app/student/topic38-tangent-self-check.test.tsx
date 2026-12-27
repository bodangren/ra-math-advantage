import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[topic]/page";
import TransferPage from "@/app/student/lessons/[topic]/checks/[row]/page";
import { circleTransfer } from "@/lib/practice/circle-transfer";
import { tangentTransfer } from "@/lib/practice/tangent-transfer";
import { answerTransfer } from "./answerTransfer";
import type { TransferResult } from "@/lib/practice/transfer-question";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  query: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("Lesson not found");
  }),
}));

vi.mock("next/navigation", () => ({ notFound: mocks.notFound }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { getLesson: "getLesson", getTransferPractice: "getTransferPractice" } },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/components/course/LessonResponse", () => ({
  LessonResponse: () => <p>Lesson response</p>,
}));
vi.mock("@/components/student/PrecalculusTopic11DailyCurriculumPilot", () => ({
  PrecalculusTopic11DailyCurriculumPilot: () => <p>Topic 1.1 pilot</p>,
}));
vi.mock("@/components/student/PrecalculusMasteryAdvantagePilot", () => ({
  PrecalculusMasteryAdvantagePilot: () => <p>Mastery Advantage pilot</p>,
}));

async function renderLesson(topic = "3.8") {
  return render(<main>{await LessonPage({ params: Promise.resolve({ topic }) })}</main>);
}

function answer(group: string, choice: string | RegExp) {
  fireEvent.click(
    within(screen.getByRole("group", { name: group })).getByRole("radio", {
      name: choice,
    }),
  );
}

function checkAnswers() {
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
}

function answerPrerequisites() {
  answer("Signed coordinates", "(-4, 3)");
  answer("Terminal slope", "-3/4");
  answer("Tangent ratio", "-5/12");
  answer("Horizontal ray", "0");
  answer("Vertical ray", "Undefined");
}

function expectLessonLink() {
  const target = screen.getByRole("link", { name: "Continue to the lesson" }).getAttribute("href");
  expect(target).toBe(`#${screen.getByRole("navigation", { name: "Lesson phases" }).id}`);
  expect(screen.getByRole("link", { name: "Explore" })).toBeInTheDocument();
  expect(screen.getByText("Lesson response")).toBeInTheDocument();
}

function openGraph() {
  fireEvent.click(screen.getByRole("button", { name: "Apply to the graph" }));
}

describe("Topic 3.8 tangent self-check", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(globalThis, "fetch");
    vi.spyOn(Storage.prototype, "setItem");
    mocks.auth.mockResolvedValue({ sub: "profiles:direct-entry", role: "student" });
    mocks.query.mockResolvedValue({
      title: "The Tangent Function",
      phases: [{ _id: "phase:explore", title: "Explore", sections: [], responses: [] }],
    });
  });

  afterEach(() => {
    try {
      expect(globalThis.fetch).not.toHaveBeenCalled();
      expect(Storage.prototype.setItem).not.toHaveBeenCalled();
      expect(mocks.query).toHaveBeenCalledTimes(1);
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("checks signed ratios and both axes, then applies them to the graph", async () => {
    await renderLesson();
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(mocks.auth).toHaveBeenCalledWith("/student/lessons/3.8");
    expect(mocks.query).toHaveBeenCalledExactlyOnceWith("getLesson", {
      learnerId: "profiles:direct-entry",
      unit: 3,
      topic: 8,
    });
    expect(screen.getByText(/this check is optional/i)).toBeInTheDocument();
    expectLessonLink();
    const ratio = screen.getByRole("group", { name: "Tangent ratio" });
    expect(ratio).toHaveAccessibleDescription(/\(-12, 5\).*tan θ/);
    for (const choice of ["-5/12", "-12/5", "5/12", "5/13", "-12/13"]) {
      expect(within(ratio).getByRole("radio", { name: choice })).toBeInTheDocument();
    }
    answerPrerequisites();
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Your answers are correct.");
    openGraph();
    expect(screen.getByRole("group", { name: "Tangent graph" })).toHaveFocus();
    answer("Tangent graph", "A zero at π and a vertical asymptote at π/2.");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Your graph answer is correct.");
    expectLessonLink();
  });

  it.each([
    ["Signed coordinates", "(4, 3)", /write the horizontal coordinate first/i, "(2, -5)"],
    ["Terminal slope", "-4/3", /divide the vertical change by the horizontal change/i, "-2/5"],
    ["Tangent ratio", "-12/5", /divide y by x/i, "-15/8"],
    ["Tangent ratio", "5/13", /radius/i, "-15/8"],
    ["Horizontal ray", "Undefined", /zero divided by a nonzero number is zero/i, "0"],
    ["Vertical ray", "0", /division by zero is undefined/i, "Undefined"],
  ])(
    "explains %s when the learner selects %s and retries only this step",
    async (group, wrong, feedback, fresh) => {
      await renderLesson();
      answerPrerequisites();
      answer(group, wrong);
      const initial = screen.getByRole("group", { name: group }).textContent;
      checkAnswers();
      expect(screen.getByRole("status")).toHaveTextContent(feedback);
      expect(screen.queryByRole("button", { name: "Apply to the graph" })).not.toBeInTheDocument();
      expectLessonLink();
      fireEvent.click(screen.getByRole("button", { name: "Try a new question" }));
      const tangent = within(screen.getByRole("region", { name: "Tangent self-check" }));
      expect(tangent.getAllByRole("group")).toHaveLength(1);
      expect(screen.getByRole("group", { name: group })).not.toHaveTextContent(initial ?? "");
      expect(screen.getByRole("group", { name: group })).toHaveFocus();
      answer(group, fresh);
      checkAnswers();
      expect(screen.getByRole("status")).toHaveTextContent("You corrected the step you practiced.");
      openGraph();
      expectLessonLink();
    },
  );

  it("uses a new pair of angles after a graph error and keeps the lesson available", async () => {
    await renderLesson();
    answerPrerequisites();
    answer("Horizontal ray", "Undefined");
    answer("Vertical ray", "0");
    checkAnswers();
    fireEvent.click(screen.getByRole("button", { name: "Try new questions" }));
    const tangent = within(screen.getByRole("region", { name: "Tangent self-check" }));
    expect(tangent.getAllByRole("group")).toHaveLength(2);
    answer("Vertical ray", "Undefined");
    answer("Horizontal ray", "0");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("You corrected the steps you practiced.");
    openGraph();
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Select an answer for each question.");
    answer("Tangent graph", "A vertical asymptote at π and a zero at π/2.");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent(
      /vertical ray gives a vertical asymptote/i,
    );
    expectLessonLink();
    fireEvent.click(screen.getByRole("button", { name: "Try a new question" }));
    expect(screen.getByRole("group", { name: "Tangent graph" })).toHaveFocus();
    answer("Tangent graph", "A vertical asymptote at 3π/2 and a zero at 2π.");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Your graph answer is correct.");
    expectLessonLink();
  });

  it("asks for missing answers without marking a skill incorrect", async () => {
    await renderLesson();
    answer("Signed coordinates", "(-4, 3)");
    checkAnswers();
    expect(screen.getByRole("status")).toHaveTextContent("Select an answer for each question.");
    expect(screen.queryByRole("button", { name: "Try a new question" })).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "(-4, 3)" })).toBeChecked();
    expect(screen.getByRole("link", { name: "Continue to the lesson" })).toBeInTheDocument();
  });

  it.each(["3.2", "3.9", "4.8"])("does not render on Topic %s", async (topic) => {
    await renderLesson(topic);
    expect(screen.queryByRole("heading", { name: "Tangent self-check" })).not.toBeInTheDocument();
    expect(screen.getByText("Lesson response")).toBeInTheDocument();
  });

  it("keeps the not-found response when Topic 3.8 has no published lesson", async () => {
    mocks.query.mockResolvedValue(null);
    await expect(renderLesson()).rejects.toThrow("Lesson not found");
    expect(mocks.notFound).toHaveBeenCalledOnce();
    expect(screen.queryByRole("heading", { name: "Tangent self-check" })).not.toBeInTheDocument();
  });
});

it("opens the scored check in Topic 3.8 only with a matching question", async () => {
  const { default: checkPage } = await import("@/app/student/lessons/[topic]/checks/[row]/page");
  const open = (topic: string) => checkPage({ params: Promise.resolve({ topic, row: "919" }) });
  mocks.auth.mockResolvedValue({ sub: "profiles:direct-entry" });
  mocks.query.mockResolvedValue({
    topic: "3.8",
    title: "Tangent branch",
    nodeId: "shared",
    attempt: 1,
    parts: [],
    prompt: "Draw the branch.",
    last: null,
  });
  render(<main>{await open("3.8")}</main>);
  expect(screen.getAllByRole("main")).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Return to Topic 3.8" })).toHaveAttribute(
    "href",
    "/student/lessons/3.8#independent-checks",
  );
  await expect(open("1.4")).rejects.toThrow("Lesson not found");
  mocks.query.mockResolvedValue(null);
  await expect(open("3.8")).rejects.toThrow("Lesson not found");
});

describe("optional tangent practice between Topics 3.8 and 3.2", () => {
  const earlier = "/student/lessons/3.2/checks/942?from=919";
  const target = "/student/lessons/3.8/checks/919#skill-check";
  const practice = { name: /Practice tangent in Topic 3.2/ };
  const back = { name: /Return to the tangent graph in Topic 3.8/ };
  const miss = (part: string): TransferResult => ({
    attempt: 1,
    score: 5,
    maxScore: 6,
    missed: [part],
    feedback: "Check this step.",
  });
  const task = (row: number, last: TransferResult | null = null) => ({
    row,
    topic: row === 919 ? "3.8" : "3.2",
    title: "Tangent",
    nodeId: "skill-" + row,
    attempt: (last?.attempt ?? 0) + 1,
    last,
    parts: [],
    prompt: "Use the terminal rays.",
  });
  async function open(row: number, from?: string | string[]) {
    return render(
      await TransferPage({
        params: Promise.resolve({ topic: row === 919 ? "3.8" : "3.2", row: String(row) }),
        searchParams: Promise.resolve({ from }),
      }),
    );
  }
  beforeEach(() => {
    mocks.auth.mockResolvedValue({ sub: "profiles:direct-entry" });
    mocks.query.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("clears the open answer if another student loads the same check", async () => {
    mocks.query.mockResolvedValue({ ...task(942), parts: [{ id: "rise", label: "Rise" }] });
    const page = () => TransferPage({ params: Promise.resolve({ topic: "3.2", row: "942" }) });
    const view = render(await page());
    fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "3" } });
    mocks.auth.mockResolvedValueOnce({ sub: "profiles:other" });
    view.rerender(await page());
    expect(screen.getByLabelText("Rise")).toHaveValue("");
  });

  it.each(["slope", "axes"])(
    "offers Topic 3.2 after a saved %s miss and on reload",
    async (part) => {
      const question = tangentTransfer(919, 0)!;
      mocks.query
        .mockResolvedValueOnce({ ...task(919), ...question })
        .mockResolvedValueOnce(task(942));
      const { unmount } = await open(919);
      expect(screen.queryByRole("link", practice)).toBeNull();
      const post = vi.fn().mockResolvedValue(Response.json(answerTransfer(question, part)));
      vi.stubGlobal("fetch", post);
      fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
      expect(await screen.findByRole("link", practice)).toHaveAttribute("href", earlier);
      expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
        "href",
        "/student/lessons/3.8/checks/919",
      );
      expect(post).toHaveBeenCalledTimes(1);
      expect(new Headers(post.mock.calls[0][1].headers).get("x-lesson-user")).toBe(
        "profiles:direct-entry",
      );
      unmount();
      mocks.query.mockResolvedValueOnce(task(919, miss(part))).mockResolvedValueOnce(task(942));
      await open(919);
      expect(screen.getByRole("link", practice)).toHaveAttribute("href", earlier);
      expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
    },
  );

  it("offers only an available earlier check for an unresolved tangent step", async () => {
    for (const correct of [2, 3]) {
      const last = {
        attempt: 2,
        score: 6,
        maxScore: 6,
        missed: [],
        feedback: "Correct.",
        stepProgress: [
          { title: "Slope", earlierLesson: "Topic 3.2", partId: "slope", missedAt: 1, correct },
        ],
      };
      mocks.query.mockResolvedValueOnce(task(919, last)).mockResolvedValueOnce(task(942));
      const { unmount } = await open(919);
      expect(screen.queryAllByRole("link", practice)).toHaveLength(correct === 2 ? 1 : 0);
      unmount();
    }
    mocks.query.mockResolvedValueOnce(task(919, miss("left"))).mockResolvedValueOnce(task(942));
    const { unmount } = await open(919);
    expect(screen.queryByRole("link", practice)).toBeNull();
    unmount();
    mocks.query
      .mockResolvedValueOnce(task(919, miss("slope")))
      .mockRejectedValueOnce(Error("offline"));
    await open(919);
    expect(screen.queryByRole("link", practice)).toBeNull();
    expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
  });

  it.each([1, 2])("keeps the return and distinguishes the ray on attempt %i", async (attempt) => {
    const question = circleTransfer(942, attempt - 1)!;
    mocks.query
      .mockResolvedValueOnce({ ...task(942), attempt, ...question })
      .mockResolvedValueOnce(task(919, miss("axes")));
    const { unmount } = await open(942, "919");
    expect(mocks.query).toHaveBeenLastCalledWith("getTransferPractice", {
      row: 919,
      learnerId: "profiles:direct-entry",
    });
    expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
    const saved = answerTransfer(question, undefined, attempt);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(saved)));
    fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
    const vertical = question.prompt.includes("B = (0,");
    const guidance = vertical ? /vertical ray.*horizontal ray/i : /horizontal ray.*vertical ray/i;
    expect(await screen.findByText(guidance)).toBeVisible();
    expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
    expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      earlier,
    );
    unmount();
    mocks.query
      .mockResolvedValueOnce(task(942, saved))
      .mockResolvedValueOnce(task(919, miss("axes")));
    await open(942, "919");
    expect(screen.getByText(guidance)).toBeVisible();
    expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
  });

  it("keeps direct entry and ignores unrelated, stale and invalid sources", async () => {
    for (const from of [undefined, "918", ["919", "919"], "https://example.org"]) {
      mocks.query.mockReset().mockResolvedValueOnce(task(942));
      const { unmount } = await open(942, from);
      expect(mocks.query).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("link", back)).toBeNull();
      expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
      unmount();
    }
    for (const source of [null, task(919), task(919, miss("limit")), task(942, miss("slope"))]) {
      mocks.query.mockReset().mockResolvedValueOnce(task(942)).mockResolvedValueOnce(source);
      const { unmount } = await open(942, "919");
      expect(screen.queryByRole("link", back)).toBeNull();
      unmount();
    }
  });
});

it("opens the two-digit shared graph skill and rejects noncanonical row numbers", async () => {
  const { default: checkPage } = await import("@/app/student/lessons/[topic]/checks/[row]/page");
  const open = (row: string, topic = "1.1") =>
    checkPage({ params: Promise.resolve({ row, topic }) });
  mocks.auth.mockResolvedValue({ sub: "profiles:entry" });
  mocks.query.mockReset().mockResolvedValue({
    row: 42,
    topic: "1.1",
    title: "Draw a graph",
    nodeId: "shared",
    attempt: 1,
    parts: [],
    prompt: "Sketch.",
    last: null,
  });
  for (const row of ["042", "42.0", "-42", "0", "4e2", "42 ", "9007199254740992"])
    await expect(open(row)).rejects.toThrow("Lesson not found");
  expect(mocks.query).not.toHaveBeenCalled();
  render(await open("42"));
  expect(screen.getByText("Draw a graph")).toBeVisible();
  expect(mocks.query.mock.calls[0][1]).toEqual({ row: 42, learnerId: "profiles:entry" });
  await expect(open("42", "1.5")).rejects.toThrow("Lesson not found");
});

it.each([true, false])(
  "renders polynomial graphs with the correct endpoints, tails %s",
  async (tails) => {
    const { default: checkPage } = await import("@/app/student/lessons/[topic]/checks/[row]/page");
    mocks.auth.mockResolvedValue({ sub: "profiles:entry" });
    const topic = tails ? "1.6" : "1.1";
    const curve = { coefficients: [-1, 0, 1], min: tails ? -2 : 0, max: 2, tails };
    mocks.query.mockResolvedValue({
      curve,
      topic,
      title: "Read the graph",
      nodeId: "shared",
      attempt: 1,
      parts: [],
      prompt: "Compare.",
      last: null,
    });
    render(await checkPage({ params: Promise.resolve({ topic, row: tails ? "873" : "854" }) }));
    const plot = screen.getByRole("img", { name: /polynomial/i });
    expect(plot).toHaveAccessibleName(/0, −1/);
    expect(plot.querySelectorAll("polygon")).toHaveLength(tails ? 2 : 0);
    expect(plot.querySelectorAll("circle")).toHaveLength(tails ? 1 : 3);
    expect(
      plot.querySelector("polyline")!.getAttribute("points")!.split(" ").length,
    ).toBeGreaterThan(64);
    expect(plot.outerHTML).not.toMatch(/undefined|NaN|Infinity/);
    expect(plot).toHaveTextContent("0");
    if (!tails) expect(plot).toHaveTextContent("1");
  },
);
