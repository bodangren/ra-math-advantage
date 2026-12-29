import { stepLeftText } from "@/lib/practice/outcome";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { firstStepAdvice, recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";
import { afterEach, expect, it, vi } from "vitest";
import { TransferPractice as StudentTransferPractice } from "@/components/precalc/student/TransferPractice";
import type { TransferTask } from "@/lib/precalc/practice/transfer-question";
import { polarTransfer } from "@/lib/precalc/practice/polar-transfer";

function TransferPractice({ task }: { task: TransferTask }) {
  return <StudentTransferPractice task={task} lessonUser="learner" />;
}

const task: TransferTask = {
  title: "Intervals",
  topic: "1.1",
  nodeId: "math.precalc.skill.1.1.test",
  row: 856,
  version: 7,
  attempt: 1,
  last: null,
  prompt: "Compare two rates.",
  points: [
    [-1, 2],
    [0, 0],
    [1, 3],
  ],
  parts: [
    { id: "rise", label: "Rise" },
    { id: "increasing", label: "Direction", choices: ["Down", "Up"] },
  ],
};

it.each([1, 6, 11, 12])(
  "plots the four student radii in angle order for polar attempt %i",
  (attempt) => {
    const { prompt, parts } = polarTransfer(925, attempt - 1)!;
    const current = {
      ...task,
      topic: "3.14",
      row: 925,
      attempt,
      prompt,
      points: undefined,
      parts: parts.map(({ id, label, choices }) => ({ id, label, choices })),
    };
    const { rerender } = render(<TransferPractice task={current} />);
    const chart = screen.getByRole("img");
    expect(chart.querySelector("polyline")).toBeNull();
    for (const p of parts.filter((p) => !p.choices && p.id !== "passes")) {
      fireEvent.change(screen.getByLabelText(p.label), { target: { value: String(p.answer) } });
    }
    expect(chart.querySelector("polyline")).not.toBeNull();
    const turns = [1, 1, 2, 3][(attempt - 1) % 4];
    const start = attempt <= 4 ? 0 : 2;
    expect(chart.getAttribute("aria-label")).toContain(
      `θ = ${start}π/${2 * turns}, r = ${String(parts[1].answer).replace("-", "−")}`,
    );
    fireEvent.change(screen.getByLabelText(parts[1].label), { target: { value: "" } });
    expect(chart.querySelector("polyline")).toBeNull();
    const review = {
      prompt,
      parts: parts.map(({ id, label, answer, feedback }) => ({
        id,
        label,
        rawAnswer: String(answer),
        isCorrect: true,
        explanation: feedback,
      })),
    };
    const last = { attempt, score: 9, maxScore: 9, missed: [], feedback: "", review };
    rerender(<TransferPractice task={{ ...current, attempt: attempt + 1, last }} />);
    expect(
      within(screen.getByLabelText(`Answers for attempt ${attempt}`))
        .getByRole("img")
        .querySelector("polyline"),
    ).not.toBeNull();
  },
);

function receipt(rise: string, direction: "Up" | "Down", attempt = 1) {
  const correct = direction === "Up";
  return {
    submissionId: "saved-" + attempt,
    attempt,
    score: correct ? 2 : 1,
    maxScore: 2,
    missed: correct ? [] : ["increasing"],
    feedback: correct ? "All parts are correct." : "Old combined feedback",
    review: {
      prompt: task.prompt,
      points: task.points,
      parts: [
        {
          id: "rise",
          label: "Rise",
          rawAnswer: rise,
          isCorrect: true,
          explanation: "Subtract the two heights.",
        },
        {
          id: "increasing",
          label: "Direction",
          rawAnswer: direction,
          isCorrect: correct,
          explanation: "Read from left to right.",
        },
      ],
    },
  };
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each([
  [
    859,
    "1.2",
    "compare-pointwise-rates-of-change-from-graphs",
    "identify-least-pointwise-rate-of-change-from-graphs",
    "Compare three signed rates",
  ],
  [
    868,
    "1.4",
    "identify-polynomial-degree-and-leading-coefficient",
    "determine-end-behavior-from-leading-term",
    "Find the degree and leading coefficient",
  ],
  [
    776,
    "1.5",
    "apply-complex-conjugate-zeros-theorem",
    "determine-least-polynomial-degree-from-zeros-and-conjugate-pairs",
    null,
  ],
] as const)(
  "links check %i to its independent exercises after saving and on reload",
  async (row, topic, earlier, target, title) => {
    const nodeId = "math.precalc.skill." + topic + "." + earlier;
    const current = { ...task, row, topic, nodeId };
    const saved = {
      attempt: 1,
      score: 2,
      maxScore: 2,
      feedback: "All parts are correct.",
      missed: [],
    };
    const name = "Independent practice links";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(receipt("2", "Up"))));
    const { unmount } = render(<TransferPractice task={current} />);
    expect(screen.queryByRole("navigation", { name })).toBeNull();
    const verify = () => {
      const nav = within(screen.getByRole("navigation", { name }));
      expect(nav.getByRole("link", { name: "Return to independent practice" })).toHaveAttribute(
        "href",
        `/student/precalc/lesson/${topic}#math.precalc.skill.${topic}.${target}-independent_practice`,
      );
      expect(nav.getAllByRole("link")).toHaveLength(title ? 2 : 1);
      if (title) {
        expect(nav.getByRole("link", { name: "Try another exercise · " + title })).toHaveAttribute(
          "href",
          `/student/precalc/lesson/${topic}#${nodeId}-independent_practice`,
        );
      } else {
        expect(
          screen.getByText(/Some questions give a list of zeros. Others give one zero./),
        ).toBeVisible();
      }
    };
    fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "2" } });
    fireEvent.click(screen.getByLabelText("Up"));
    fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
    await screen.findByText("Result · Correct");
    verify();
    expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      `/student/precalc/lesson/${topic}/checks/${row}`,
    );
    unmount();
    render(
      <TransferPractice
        task={{
          ...current,
          attempt: 2,
          last: {
            ...saved,
            score: 1,
            feedback: "Check your work.",
            missed: [row === 776 ? "imaginary" : row === 859 ? "order" : "degree"],
          },
        }}
      />,
    );
    verify();
    expect(screen.getByRole("region", { name: "Earlier steps to check" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
  },
);

it("does not assume a conjugate question repeats after twelve older attempts", () => {
  render(<TransferPractice task={{ ...task, row: 776, topic: "1.5", attempt: 13 }} />);
  expect(screen.getByText(/You may have seen this question before/)).toBeVisible();
  expect(screen.queryByText(/This question repeats/)).toBeNull();
});

it("keeps the work after an error, submits the exact answers, and offers help after a miss", async () => {
  const post = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(Response.json(receipt("-2", "Down")));
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={task} />);
  expect(screen.getByRole("img")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "-2" } });
  fireEvent.click(screen.getByLabelText("Down"));
  const submit = screen.getByRole("button", { name: "Check answers" });
  const help = "Select Check answers to save this skill check.";
  expect(screen.getByText(help)).toBeVisible();
  fireEvent.click(submit);
  expect(await screen.findByRole("alert")).toHaveTextContent("Select Check answers again.");
  expect(screen.getByDisplayValue("-2")).toBeTruthy();
  fireEvent.click(submit);
  expect(await screen.findByText("Read from left to right.")).toBeTruthy();
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("status")));
  expect(JSON.parse(post.mock.calls[1][1].body)).toEqual({
    row: 856,
    version: 7,
    attempt: 1,
    answers: { rise: "-2", increasing: "Down" },
  });
  expect(
    screen.getByRole("region", { name: "Earlier steps to check" }).querySelectorAll("details"),
  ).toHaveLength(1);
  expect(screen.queryByRole("button", { name: "Check answers" })).toBeNull();
  expect(screen.queryByText(help)).toBeNull();
  expect(screen.getByText(/Only you can see these step answers/)).toBeTruthy();
  expect(screen.queryByRole("navigation", { name: "Independent practice links" })).toBeNull();
  expect(post).toHaveBeenCalledTimes(2);
});
function expectExactRetry(post: ReturnType<typeof vi.fn>) {
  expect(post).toHaveBeenCalledTimes(2);
  const [[url, request], retry] = post.mock.calls;
  expect(retry).toEqual([url, { ...request, signal: expect.any(AbortSignal) }]);
  expect(retry[1].signal).not.toBe(request.signal);
  expect(retry[1].signal.aborted).toBe(false);
}

const savedReview = receipt("6/2", "Down");
it.each([
  ["empty", {}],
  ["null", null],
  ["no submission ID", { ...savedReview, submissionId: undefined }],
  ["wrong attempt", { ...savedReview, attempt: 2 }],
  ["wrong score", { ...savedReview, score: 2 }],
  ["wrong missed part", { ...savedReview, missed: ["rise"] }],
  ["no review", { ...savedReview, review: undefined }],
  ["wrong prompt", { ...savedReview, review: { ...savedReview.review, prompt: "Old question" } }],
  [
    "missing part",
    { ...savedReview, review: { ...savedReview.review, parts: savedReview.review.parts.slice(1) } },
  ],
  [
    "different answer",
    {
      ...savedReview,
      review: {
        ...savedReview.review,
        parts: [{ ...savedReview.review.parts[0], rawAnswer: "3" }, savedReview.review.parts[1]],
      },
    },
  ],
] as const)(
  "keeps the answers and allows an exact retry after a successful response with %s",
  async (_, invalid) => {
    const post = vi
      .fn()
      .mockResolvedValueOnce(Response.json(invalid))
      .mockResolvedValueOnce(Response.json(savedReview));
    vi.stubGlobal("fetch", post);
    render(<TransferPractice task={task} />);
    fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "6/2" } });
    fireEvent.click(screen.getByLabelText("Down"));
    const submit = screen.getByRole("button", { name: "Check answers" });
    await act(async () => {
      fireEvent.click(submit);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Keep the same answers. Select Check answers again.",
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByLabelText("Rise")).toHaveValue("6/2");
    expect(screen.getByLabelText("Down")).toBeChecked();
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    expect(await screen.findByText("Result · Partly correct")).toBeVisible();
    expectExactRetry(post);
  },
);

it("pairs the confirmed mark, answer and explanation with each part, including after reload", async () => {
  const saved = savedReview;
  const post = vi.fn().mockResolvedValue(Response.json(saved));
  vi.stubGlobal("fetch", post);
  const { unmount } = render(<TransferPractice task={task} />);
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "6/2" } });
  fireEvent.click(screen.getByLabelText("Down"));
  expect(screen.queryByText("Read from left to right.")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  await screen.findByText("Result · Partly correct");
  function checkParts() {
    const review = within(screen.getByRole("region", { name: "Answers for attempt 1" }));
    expect(review.getByText(task.prompt)).toBeVisible();
    expect(review.getByRole("img")).toBeVisible();
    for (const part of saved.review.parts) {
      const group = within(review.getByRole("group", { name: part.label }));
      expect(group.getByText(part.isCorrect ? "Correct" : "Not correct")).toBeVisible();
      expect(group.getByText("Your answer is " + part.rawAnswer)).toBeVisible();
      expect(group.getByText(part.explanation)).toBeVisible();
    }
    expect(screen.queryByText(saved.feedback)).toBeNull();
  }
  checkParts();
  const chosen = within(screen.getByRole("group", { name: "Direction" })).getByRole("radio", {
    name: "Down",
  });
  expect(chosen).toBeDisabled();
  expect(chosen).toBeChecked();
  expect(screen.getAllByText(task.prompt)).toHaveLength(1);
  expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
    "id",
    "skill-check",
  );
  unmount();
  render(
    <TransferPractice
      task={{ ...task, attempt: 2, prompt: "Compare different rates.", last: saved }}
    />,
  );
  checkParts();
  expect(screen.getByText("Previous result · Partly correct")).toBeVisible();
  expect(screen.getByText("Compare different rates.")).toBeVisible();
  expect(screen.getByLabelText("Rise")).toHaveValue("");
  expect(screen.getByRole("radio", { name: "Down" })).not.toBeChecked();
  expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
  expect(post).toHaveBeenCalledTimes(1);
});

it("shows the previous result and labels a repeated question", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        attempt: 13,
        last: {
          attempt: 12,
          score: 2,
          maxScore: 2,
          missed: [],
          feedback: "All parts are correct.",
        },
      }}
    />,
  );
  expect(screen.getByText(/Previous result · Correct/)).toBeTruthy();
  expect(screen.getByText(/repeat/i)).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Review the earlier step/ })).toBeNull();
});
it("keeps malformed numeric responses available for correction without submitting", async () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={task} />);
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "3/0" } });
  fireEvent.click(screen.getByLabelText("Down"));
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/Rise.*fraction/);
  expect(post).not.toHaveBeenCalled();
});
it("keeps the zero tick readable near a small negative endpoint", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        points: [
          [0, -1],
          [1, 27],
        ],
      }}
    />,
  );
  const ticks = screen.getByRole("img").querySelectorAll('text[text-anchor="end"]');
  expect(Array.from(ticks, (t) => t.textContent)).toEqual(["27", "0"]);
});

it("checks the missed inputs to the unit rate on 893 and keeps both checks available", () => {
  const review = (missed: string[]) => {
    const last = { attempt: 1, score: 5 - missed.length, maxScore: 5, feedback: "", missed };
    return <TransferPractice task={{ ...task, row: 893, topic: "2.2", attempt: 2, last }} />;
  };
  const { rerender } = render(review(["change", "unitRate"]));
  const panel = within(screen.getByRole("region", { name: "Earlier steps to check" }));
  const change =
    /Check the signed change per table step first.*incorrect change can explain the rate error/i;
  const linear = /Check which function is linear first/i;
  expect(panel.getByText(change)).toBeVisible();
  expect(panel.queryByText(linear)).toBeNull();
  const checks = recoveryChecks(893, ["change", "unitRate"]);
  expect(checks).toHaveLength(2);
  for (const check of checks) {
    fireEvent.click(panel.getByText(check.title));
    expect(panel.getByText(check.step.prompt)).toBeVisible();
  }
  rerender(review(["linear", "unitRate"]));
  expect(panel.getByText(linear)).toBeVisible();
  expect(panel.queryByText(change)).toBeNull();
  rerender(review(["linear", "change", "unitRate"]));
  expect(panel.getByText(linear)).toHaveTextContent(/Then check the signed change/);
  for (const missed of [["unitRate"], ["factor", "unitRate"], ["linear", "change"]]) {
    rerender(review(missed));
    expect(panel.queryByText(linear)).toBeNull();
    expect(panel.queryByText(change)).toBeNull();
  }
});

it.each([
  [801, "2.11", 6, ["direction", "near"], /direction first.*base.*multiplier.*limit/i],
  [801, "2.11", 6, ["direction", "far"], /direction first.*base.*multiplier.*limit/i],
  [879, "1.8", 3, ["zero", "lower"], /smaller excluded input first.*numerator/i],
  [890, "1.14", 5, ["slope", "prediction"], /fitted line first.*prediction week/i],
  [890, "1.14", 5, ["intercept", "residual"], /fitted line first.*observation week/i],
  [
    890,
    "1.14",
    5,
    ["prediction", "reliability"],
    /check the prediction.*students who cycle.*0%.*100%/i,
  ],
  [891, "2.1", 5, ["difference", "initialA"], /common difference.*arithmetic/i],
  [891, "2.1", 5, ["ratio", "initialG"], /common ratio.*geometric/i],
  [897, "2.5", 5, ["offset", "initial"], /offset c.*hour 1.*hourly factor b/i],
  [897, "2.5", 5, ["factor", "output"], /hourly factor b.*reading/i],
  [897, "2.5", 5, ["initial", "time"], /initial amount a.*time/i],
  [898, "2.6", 5, ["linear", "pattern"], /week 3.*linear.*signs/i],
  [898, "2.6", 5, ["exponential", "fit"], /week 3.*exponential.*largest absolute error/i],
  [963, "2.6", 5, ["square", "first"], /coefficient q.*Q\(1\).*r/],
  [963, "2.6", 5, ["base", "middle"], /weekly factor b.*E\(1\)/],
  [907, "2.14", 6, ["rate", "initial"], /coefficient b.*constant a/i],
  [907, "2.14", 6, ["rate", "output"], /coefficient b.*score/i],
  [907, "2.14", 6, ["initial", "input"], /constant a.*distance/i],
  [
    929,
    "4.3",
    6,
    ["horizontal", "slope"],
    /signed rates first.*vertical rate by the horizontal rate/i,
  ],
  [929, "4.3", 6, ["vertical", "slope"], /signed rates first.*secant slope/i],
  [967, "4.9", 7, ["horizontal", "speed"], /velocity components first.*sign alone/i],
  [967, "4.9", 7, ["vertical", "initial"], /velocity components first.*back 2 seconds/i],
  [967, "4.9", 7, ["speed", "travel"], /speed first.*7 seconds/i],
  [
    967,
    "4.9",
    7,
    ["initial", "vertical", "speed", "travel"],
    /components first.*back 2 seconds.*sign alone.*7 seconds/i,
  ],
  [
    913,
    "3.3",
    5,
    ["reference", "sine", "tangent"],
    /reference angle first.*sine.*cosine.*tangent/i,
  ],
  [913, "3.3", 5, ["cosine", "tangent"], /signed values.*sine.*cosine.*tangent/i],
  [911, "3.2", 6, ["radius", "sine"], /radius.*first.*sine/i],
  [911, "3.2", 6, ["radius", "cosine"], /radius.*first.*cosine/i],
  [911, "3.2", 6, ["cosine", "tangent"], /signed coordinates.*tangent.*y\/x.*A/],
  [
    911,
    "3.2",
    6,
    ["radius", "sine", "tangent", "axis"],
    /radius.*first.*signed coordinates.*tangent.*y\/x.*A/,
  ],
] as const)(
  "orders the missed inputs for row %i in Topic %s",
  (row, topic, maxScore, errors, advice) => {
    const missed = [...errors];
    const last = { attempt: 1, score: maxScore - missed.length, maxScore, feedback: "", missed };
    render(<TransferPractice task={{ ...task, row, topic, attempt: 2, last }} />);
    const panel = within(screen.getByRole("region", { name: "Earlier steps to check" }));
    expect(panel.getByText(advice)).toBeVisible();
    for (const check of recoveryChecks(row, missed)) {
      fireEvent.click(panel.getByText(check.title));
      const prompt = check.step.prompt;
      const power = prompt.match(/(\d+)\^([a-z])/);
      if (!power) {
        expect(panel.getByText(prompt)).toBeVisible();
        continue;
      }
      const [start, end] = prompt.split(power[0]);
      const question = panel.getByText(start.trim(), { selector: "legend", exact: false });
      expect(question).toBeVisible();
      expect(question).toHaveTextContent(end.trim());
      expect(question.querySelector("annotation")).toHaveTextContent(`${power[1]}^{${power[2]}}`);
    }
  },
);

it.each([2, 12, 14])("uses the canceled factor on saved attempt %i", (attempt) => {
  const last = { attempt, score: 1, maxScore: 3, feedback: "", missed: ["zero", "upper"] };
  render(
    <TransferPractice task={{ ...task, row: 879, topic: "1.8", attempt: attempt + 1, last }} />,
  );
  expect(screen.getByRole("region", { name: "Earlier steps to check" })).toHaveTextContent(
    /larger excluded input first.*numerator/i,
  );
  expect(firstStepAdvice(879, ["zero", "lower"], attempt)).toBe("");
});

it.each([3, 9, 15, 21])(
  "uses the saved residual week on attempt %i instead of the new question",
  (attempt) => {
    const last = {
      attempt,
      score: 2,
      maxScore: 5,
      feedback: "",
      missed: ["slope", "residual", "prediction"],
    };
    render(
      <TransferPractice task={{ ...task, row: 890, topic: "1.14", attempt: attempt + 1, last }} />,
    );
    const panel = screen.getByRole("region", { name: "Earlier steps to check" });
    expect(panel).toHaveTextContent(/fitted line first.*prediction week.*week zero.*intercept/i);
    expect(panel).not.toHaveTextContent(/observation week/i);
    expect(firstStepAdvice(890, ["slope", "residual"], attempt)).not.toMatch(/fitted line first/i);
    expect(firstStepAdvice(890, ["intercept", "residual"], attempt)).toMatch(
      /week zero.*intercept/i,
    );
  },
);

it.each([
  [801, ["near", "far"]],
  [801, ["direction", "range"]],
  [879, ["zero", "upper"]],
  [879, ["lower", "upper"]],
  [890, ["prediction", "residual"]],
  [890, ["slope", "reliability"]],
  [891, ["ratio", "initialA"]],
  [891, ["difference", "initialG"]],
  [897, ["offset", "factor"]],
  [897, ["output", "time"]],
  [898, ["exponential", "pattern", "limit"]],
  [963, ["square", "middle", "slope"]],
  [907, ["fitA", "fitB", "input", "output"]],
  [911, ["radius", "tangent", "axis", "radians"]],
  [911, ["sine", "cosine", "axis"]],
  [913, ["tangent"]],
  [929, ["horizontal", "upright"]],
  [967, ["horizontal", "travel"]],
  [967, ["initial", "speed"]],
  [860, ["displacement", "speed"]],
] as const)("does not infer a missed input from independent parts on row %i", (row, errors) => {
  expect(firstStepAdvice(row, [...errors])).toBe("");
});

it("offers distinct checks without marking an earlier skill incorrect or recording new grades", () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  const { container, rerender } = render(
    <TransferPractice
      task={{
        ...task,
        row: 874,
        topic: "1.6",
        attempt: 2,
        last: {
          attempt: 1,
          score: 1,
          maxScore: 4,
          feedback: "Check the earlier steps.",
          missed: ["degree", "left", "right"],
        },
      }}
    />,
  );
  const region = screen.getByRole("region", { name: "Earlier steps to check" });
  const cards = region.querySelectorAll("details");
  expect(cards.length).toBeGreaterThanOrEqual(2);
  expect(screen.queryByText(/Teacher recommendation/)).toBeNull();
  for (const card of cards) {
    fireEvent.click(card.querySelector("summary")!);
    const radios = card.querySelectorAll("input");
    expect(radios.length).toBeGreaterThanOrEqual(3);
    fireEvent.click(radios[0]);
    fireEvent.click(card.querySelector("button")!);
    expect(card.textContent).toContain("Return to the skill check");
  }
  expect(post).not.toHaveBeenCalled();
  expect(container.querySelector("form input:checked")).toBeNull();
  rerender(
    <TransferPractice
      task={{
        ...task,
        attempt: 3,
        last: { attempt: 2, score: 4, maxScore: 4, feedback: "All parts are correct.", missed: [] },
      }}
    />,
  );
  expect(screen.queryByRole("region", { name: "Earlier steps to check" })).toBeNull();
});

it("spaces equal output factors equally and labels the original observations", () => {
  const semiLog = {
    logBase: 10,
    xLabel: "Time",
    yLabel: "Mass",
    points: [
      [0, 1],
      [1, 10],
      [2, 100],
      [3, 1000],
      [4, 10000],
    ],
  };
  render(
    <TransferPractice task={{ ...task, points: undefined, semiLog, row: 908, topic: "2.15" }} />,
  );
  const plot = screen.getByRole("img", { name: /Mass.*Time/ });
  const dots = Array.from(plot.querySelectorAll("circle"), (p) => Number(p.getAttribute("cy")));
  expect(dots).toHaveLength(5);
  const step = dots[0] - dots[1];
  expect(step).toBeGreaterThan(0);
  for (let i = 1; i < dots.length; i++) expect(dots[i - 1] - dots[i]).toBeCloseTo(step);
  expect(plot).toHaveAccessibleName(/\(2, 100\)/);
  expect(plot).toHaveTextContent("10000");
  expect(plot.querySelector("polyline")).toBeNull();
});

it.each([1, -1])(
  "plots the five marked points on the actual cycle with initial direction %i",
  (direction) => {
    const wave = {
      pi: true,
      points: [
        [-0.5, 2],
        [0, 2 + direction * 3],
        [0.5, 2],
        [1, 2 - direction * 3],
        [1.5, 2],
      ],
    };
    render(
      <TransferPractice task={{ ...task, points: undefined, wave, row: 850, topic: "3.6" }} />,
    );
    const plot = screen.getByRole("img", { name: /Sinusoidal/ });
    expect(plot).toHaveAccessibleName(/−π\/2, 2.*3π\/2, 2/);
    expect(plot).toHaveTextContent("3π/2");
    const coords = plot
      .querySelector("polyline")!
      .getAttribute("points")!
      .split(" ")
      .map((pair) => pair.split(",").map(Number));
    const dots = Array.from(plot.querySelectorAll("circle"), (p) => [
      Number(p.getAttribute("cx")),
      Number(p.getAttribute("cy")),
    ]);
    expect(dots).toHaveLength(5);
    for (let i = 0; i < 5; i++) {
      expect(coords[i * 32][0]).toBeCloseTo(dots[i][0]);
      expect(coords[i * 32][1]).toBeCloseTo(dots[i][1]);
    }
    expect(Math.sign(dots[0][1] - dots[1][1])).toBe(direction);
    expect((dots[0][1] - coords[16][1]) / (dots[0][1] - dots[1][1])).toBeCloseTo(Math.SQRT1_2);
  },
);

it("reserves rounding for fields that ask for it", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        topic: "4.8",
        row: 934,
        parts: [
          { id: "squared", label: "Squared distance" },
          { id: "angle", label: "Smaller angle in degrees to the nearest tenth" },
        ],
      }}
    />,
  );
  expect(screen.getByText(/Round only when the question asks you to/)).toBeTruthy();
  expect(screen.getByLabelText(/nearest tenth/)).toBeTruthy();
});

const previous = {
  submissionId: "saved-practice",
  attempt: 1,
  score: 1,
  maxScore: 2,
  missed: ["increasing"],
  feedback: "Check the change in height.",
};
const [check] = recoveryChecks(task.row, previous.missed);
const shareButton = { name: "Share these steps" };
function finishCheck(retry: boolean, region?: HTMLElement) {
  const panel = region ? within(region) : screen;
  fireEvent.click(panel.getByText(check.title));
  const stages = retry
    ? (["step", "retry", "returnTask"] as const)
    : (["step", "returnTask"] as const);
  const responses = stages.map((stage) => {
    const q = check[stage];
    const choice = stage === "step" && retry ? q.choices.find((a) => a !== q.answer)! : q.answer;
    expect(panel.queryByText(shareButton.name)).toBeNull();
    fireEvent.click(panel.getByLabelText(choice));
    fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
    if (stage !== "returnTask")
      fireEvent.click(
        panel.getByRole("button", {
          name: stage === "step" && retry ? "Try the step again" : "Try a new problem",
        }),
      );
    return { stage, prompt: q.prompt, choice, correct: choice === q.answer };
  });
  fireEvent.click(panel.getByText("Review your steps"));
  return { title: check.title, earlierLesson: check.earlierLesson, responses };
}

it.each([
  ["Check answers", "request"],
  ["Check answers", "response body"],
  ["Share these steps", "request"],
  ["Share these steps", "response body"],
])("allows an exact manual retry of %s when the %s stalls", async (action, stage) => {
  const deadline = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(deadline.signal);
  const post = vi.fn().mockImplementationOnce((_, { signal }) => {
    const stall = () =>
      new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason)));
    return stage === "request" ? stall() : { ok: true, status: 200, json: stall };
  });
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
  const sharing = action === "Share these steps";
  const shared = sharing ? finishCheck(true) : undefined;
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "-2/3" } });
  fireEvent.click(screen.getByLabelText("Down"));
  const button = screen.getByRole("button", { name: action });
  await act(async () => {
    fireEvent.click(button);
  });
  expect(timeout).toHaveBeenCalledWith(30_000);
  expect(post.mock.calls[0][1].signal).toBe(deadline.signal);
  expect(button).toBeDisabled();
  await act(async () => deadline.abort(new DOMException("Timed out", "TimeoutError")));
  expect(screen.getByRole("alert")).toHaveTextContent(
    sharing ? /did not confirm sharing/ : /did not confirm your result/,
  );
  expect(screen.getByLabelText("Rise")).toHaveValue("-2/3");
  expect(screen.getByLabelText("Down")).toBeChecked();
  expect(screen.getByText(/Previous result/)).toBeVisible();
  expect(post).toHaveBeenCalledTimes(1);
  expect(button).toBeEnabled();
  post.mockResolvedValueOnce(Response.json(shared ?? receipt("-2/3", "Down", 2)));
  fireEvent.click(button);
  expect(
    await screen.findByText(sharing ? "You shared these steps." : "Result · Partly correct"),
  ).toBeVisible();
  expectExactRetry(post);
  expect(screen.queryByRole("alert")).toBeNull();
});

it.each(["Check answers", "Share these steps"])(
  "keeps answers and waits for a manual retry of %s after sign-in expires",
  async (action) => {
    const post = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: "Unauthorized" }, { status: 401 }));
    vi.stubGlobal("fetch", post);
    render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
    const sharing = action === "Share these steps";
    const shared = sharing ? finishCheck(true) : undefined;
    fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "-2/3" } });
    fireEvent.click(screen.getByLabelText("Down"));
    const button = screen.getByRole("button", { name: action });
    fireEvent.click(button);
    const alert = await screen.findByRole("alert");
    const link = within(alert).getByRole("link", { name: "Sign in again" });
    expect(link).toHaveAttribute("href", "/auth/login");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
    expect(alert).toHaveTextContent(/Keep this page open.*same account/);
    expect(alert).toHaveTextContent(action);
    expect(screen.getByLabelText("Rise")).toHaveValue("-2/3");
    expect(screen.getByLabelText("Down")).toBeChecked();
    expect(screen.getByText(/Previous result/)).toBeVisible();
    expect(post).toHaveBeenCalledTimes(1);
    const request = post.mock.calls[0][1];
    expect(new Headers(request.headers).get("x-lesson-user")).toBe("learner");
    if (shared) {
      expect(JSON.parse(request.body).responses).toEqual(
        shared.responses.map(({ prompt, choice }) => ({ prompt, choice })),
      );
    } else {
      expect(JSON.parse(request.body)).toEqual({
        row: task.row,
        version: task.version,
        attempt: 2,
        answers: { rise: "-2/3", increasing: "Down" },
      });
    }
    post.mockResolvedValueOnce(Response.json(shared ?? receipt("-2/3", "Down", 2)));
    fireEvent.click(button);
    expect(
      await screen.findByText(sharing ? "You shared these steps." : "Result · Partly correct"),
    ).toBeVisible();
    expect(link).not.toBeInTheDocument();
    expectExactRetry(post);
  },
);

it("shares only the completed check by keyboard and keeps the first choice, retry and return together", async () => {
  const user = userEvent.setup();
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
  const shared = finishCheck(true);
  expect(screen.getByText(/Teachers who can view this attempt/)).toBeVisible();
  expect(screen.getByText(/Reloading clears unshared answers/)).toBeVisible();
  expect(post).not.toHaveBeenCalled();
  const button = screen.getByRole("button", shareButton);
  button.focus();
  post.mockResolvedValueOnce(Response.json(shared));
  await user.keyboard("{Enter}");
  expect(await screen.findByText("You shared these steps.")).toBeVisible();
  expect(post).toHaveBeenCalledTimes(1);
  expect(post).toHaveBeenCalledWith(
    "/api/precalc/activities/transfer/steps",
    expect.objectContaining({ method: "POST" }),
  );
  expect(JSON.parse(post.mock.calls[0][1].body)).toEqual({
    row: task.row,
    attempt: previous.attempt,
    submissionId: previous.submissionId,
    title: check.title,
    responses: shared.responses.map(({ prompt, choice }) => ({ prompt, choice })),
  });
  expect(screen.getByText(/Previous result · Partly correct/)).toBeVisible();
  expect(screen.queryByRole("button", shareButton)).toBeNull();
});

it("allows retry after a network failure and stops after a changed attempt", async () => {
  const post = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(Response.json(null, { status: 409 }));
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
  finishCheck(false);
  fireEvent.click(screen.getByRole("button", shareButton));
  expect(await screen.findByRole("alert")).toHaveTextContent("Select Share these steps again.");
  fireEvent.click(screen.getByRole("button", shareButton));
  expect(await screen.findByRole("alert")).toHaveTextContent(/Reload/);
  expect(post).toHaveBeenCalledTimes(2);
  expect(JSON.parse(post.mock.calls[1][1].body).responses).toHaveLength(2);
  expect(post.mock.calls[0][1].body).toEqual(post.mock.calls[1][1].body);
  expect(screen.queryByRole("button", shareButton)).toBeNull();
});

it("restores a shared review without allowing replacement or sending private practice", () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  const { rerender } = render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
  const shared = finishCheck(true);
  rerender(
    <TransferPractice
      task={{ ...task, attempt: 2, last: { ...previous, sharedSteps: [shared] } }}
    />,
  );
  const summary = screen.getByText("Shared steps · " + check.title);
  fireEvent.click(summary);
  const lines = summary.closest("details")!.querySelectorAll("li");
  expect(lines).toHaveLength(3);
  shared.responses.forEach(({ prompt, choice, correct }, i) => {
    expect(lines[i]).toHaveTextContent(prompt);
    expect(lines[i]).toHaveTextContent(
      "You chose " + choice + " · " + (correct ? "Correct" : "Incorrect"),
    );
  });
  expect(screen.queryByText(shareButton.name)).toBeNull();
  expect(post).not.toHaveBeenCalled();
});

it("does not offer sharing without an attempt identifier", () => {
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  render(
    <TransferPractice
      task={{ ...task, attempt: 2, last: { ...previous, submissionId: undefined } }}
    />,
  );
  finishCheck(false);
  expect(screen.queryByText(shareButton.name)).toBeNull();
  expect(post).not.toHaveBeenCalled();
});

it.each(["share", "submit"])(
  "holds the other action while a %s request is pending",
  async (first) => {
    let finish!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const post = vi.fn().mockReturnValue(pending);
    vi.stubGlobal("fetch", post);
    const user = userEvent.setup();
    render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
    const shared = finishCheck(true);
    const rise = screen.getByLabelText("Rise");
    fireEvent.change(rise, { target: { value: "1" } });
    fireEvent.click(screen.getByLabelText("Up"));
    const share = screen.getByRole("button", shareButton);
    const submit = screen.getByRole("button", { name: "Check answers" });
    const form = submit.closest("form")!;
    const shareFirst = first === "share";
    act(() => {
      fireEvent.click(shareFirst ? share : submit);
      if (shareFirst) fireEvent.submit(form);
      else fireEvent.click(share);
    });
    expect(post).toHaveBeenCalledTimes(1);
    expect(share).toBeDisabled();
    expect(submit).toBeDisabled();
    if (shareFirst) {
      rise.focus();
      await user.keyboard("{Enter}");
      fireEvent.submit(form);
      finish(Response.json(shared));
      expect(await screen.findByText("You shared these steps.")).toBeVisible();
      expect(submit).toBeEnabled();
      expect(rise).toHaveValue("1");
    } else {
      fireEvent.click(share);
      finish(Response.json(null, { status: 503 }));
      await screen.findByRole("alert");
      expect(share).toBeEnabled();
    }
    expect(post).toHaveBeenCalledTimes(1);
  },
);

function stepProgress(correct: number) {
  return {
    title: check.title,
    earlierLesson: check.earlierLesson,
    partId: "increasing",
    missedAt: 1,
    correct,
  };
}

const perfect = {
  ...previous,
  submissionId: "later-attempt",
  score: 2,
  missed: [],
  feedback: "All parts are correct.",
};
const progressRegion = { name: "Progress on earlier steps" };

it("keeps an earlier check private after a correct result and returns to the skill check", async () => {
  const response = { ...receipt("2", "Up", 2), stepProgress: [stepProgress(1)] };
  const post = vi.fn().mockResolvedValue(Response.json(response));
  vi.stubGlobal("fetch", post);
  render(<TransferPractice task={{ ...task, attempt: 2, last: previous }} />);
  fireEvent.change(screen.getByLabelText("Rise"), { target: { value: "2" } });
  fireEvent.click(screen.getByLabelText("Up"));
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  expect(await screen.findByText("Result · Correct")).toBeVisible();
  const panel = screen.getByRole("region", progressRegion);
  expect(panel).toHaveTextContent("Missed on attempt 1");
  expect(panel).toHaveTextContent("Each full question counts once.");
  expect(panel).toHaveTextContent(
    "A correct step counts toward the goal only if the answers it uses are correct.",
  );
  expect(panel).toHaveTextContent("Different questions can repeat the same step and answer.");
  expect(panel).toHaveTextContent("needs 2 more correct answers");
  expect(panel).toHaveTextContent(check.earlierLesson);
  expect(panel).toHaveTextContent(/no mastery credit/i);
  expect(screen.queryByRole("region", { name: "Earlier steps to check" })).toBeNull();
  finishCheck(false);
  expect(screen.queryByText(shareButton.name)).toBeNull();
  expect(within(panel).getByRole("link", { name: "Return to the skill check" })).toHaveAttribute(
    "href",
    "#skill-check",
  );
  expect(document.getElementById("skill-check")).toHaveTextContent("Try another question");
  expect(post).toHaveBeenCalledTimes(1);
});

it.each([0, 2, 3])(
  "restores %i of 3 correct problems without inferring mastery from the last score",
  (correct) => {
    const last = { ...perfect, attempt: 4, stepProgress: [stepProgress(correct)] };
    render(<TransferPractice task={{ ...task, attempt: 5, last }} />);
    expect(screen.getByText("Previous result · Correct")).toBeVisible();
    const panel = screen.getByRole("region", progressRegion);
    expect(panel).toHaveTextContent(stepLeftText(correct));
    expect(panel).toHaveTextContent(check.title);
    expect(panel).toHaveTextContent(check.earlierLesson);
    expect(panel).toHaveTextContent(/no mastery credit/i);
    expect(panel).not.toHaveTextContent(/mastered/i);
    if (correct === 3) {
      expect(panel).toHaveTextContent("Practice goal met");
      expect(panel).toHaveTextContent("Explain this step in a different problem.");
      expect(panel.querySelector("details")).toBeNull();
    } else {
      expect(panel).not.toHaveTextContent("Practice goal met");
      expect(panel.querySelector("summary")).toHaveTextContent(check.title);
    }
    expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
  },
);

it("separates an older step from a shareable current miss without duplicate checks", () => {
  const [other] = recoveryChecks(task.row, ["decreasing"]);
  const last = {
    ...previous,
    attempt: 3,
    stepProgress: [
      { ...stepProgress(0), missedAt: 3 },
      {
        ...stepProgress(1),
        title: other.title,
        earlierLesson: other.earlierLesson,
        partId: "decreasing",
      },
    ],
  };
  render(<TransferPractice task={{ ...task, attempt: 4, last }} />);
  const old = screen.getByRole("region", progressRegion);
  expect(old).toHaveTextContent(other.title);
  expect(old).not.toHaveTextContent(check.title);
  const current = screen.getByRole("region", { name: "Earlier steps to check" });
  expect(current).toHaveTextContent(check.title);
  expect(old.querySelector("summary")!.id).not.toBe(current.querySelector("summary")!.id);
  finishCheck(false, current);
  expect(within(current).getByRole("button", shareButton)).toBeEnabled();
});

it.each([
  [856, 14, 12],
  [776, 14, 14],
  [776, 25, 24],
])("shows history instead of a current goal for row %i after attempt %i", (row, attempt, end) => {
  const partId = row === 776 ? "real" : "increasing";
  const [{ title, earlierLesson }] = recoveryChecks(row, [partId]);
  const step = { ...stepProgress(3), partId, title, earlierLesson };
  const last = { ...perfect, attempt, stepProgress: [step] };
  render(<TransferPractice task={{ ...task, row, attempt: attempt + 1, last }} />);
  const panel = screen.getByRole("region", progressRegion);
  expect(panel).toHaveTextContent(`Step history · attempts 1–${end}`);
  expect(panel).toHaveTextContent("Repeated questions do not change these counts.");
  expect(panel).toHaveTextContent("step is complete");
  expect(panel).not.toHaveTextContent("Practice goal met");
});

it("keeps the earlier negative polar ray separate from the latest positive ray check", () => {
  const last = {
    ...previous,
    attempt: 9,
    missed: ["ray"],
    score: 5,
    maxScore: 6,
    stepProgress: [
      {
        title: "Locate a negative radius on the opposite ray",
        earlierLesson: "AP Precalculus, Topic 3.13",
        partId: "ray",
        missedAt: 8,
        correct: 0,
      },
    ],
  };
  render(<TransferPractice task={{ ...task, topic: "3.14", row: 925, attempt: 10, last }} />);
  const current = screen.getByRole("region", { name: "Earlier steps to check" });
  expect(current).toHaveTextContent("Keep a positive radius on the input ray");
  const progress = screen.getByRole("region", progressRegion);
  expect(progress).toHaveTextContent("Locate a negative radius on the opposite ray");
  expect(progress).toHaveTextContent(/Questions 1–8.*negative radius.*9–12.*positive radius/);
  expect(progress).not.toHaveTextContent("Practice goal met");
});

it("keeps help available for the latest miss on a repeated problem", () => {
  const last = { ...previous, attempt: 13, stepProgress: [stepProgress(3)] };
  render(<TransferPractice task={{ ...task, attempt: 14, last }} />);
  const current = screen.getByRole("region", { name: "Earlier steps to check" });
  expect(within(current).getByText(check.title)).toBeVisible();
  expect(screen.queryByText("Practice goal met")).toBeNull();
  expect(screen.getAllByText(check.title)).toHaveLength(1);
});

it.each(["−3 only", "−3 and 3", "−3, −2, 2 and 3"])(
  "checks for extra real zeros only when the return includes them (%s)",
  (choice) => {
    const last = { ...previous, missed: ["lower", "upper"] };
    render(<TransferPractice task={{ ...task, topic: "1.5", row: 872, attempt: 2, last }} />);
    const panel = within(screen.getByRole("region", { name: "Earlier steps to check" }));
    const click = (name: string) => fireEvent.click(panel.getByRole("button", { name }));
    const answer = (name: string) => {
      fireEvent.click(panel.getByRole("radio", { name }));
      click("Check answer");
    };
    fireEvent.click(panel.getByText("Find both zeros of a difference of squares"));
    expect(panel.getByText("Integrated Math 2, Lesson 11.7")).toBeVisible();
    answer("−8 and 8");
    click("Try a new problem");
    answer(choice);
    if (choice !== "−3, −2, 2 and 3") {
      expect(panel.getByText("Review your steps")).toBeVisible();
      expect(panel.queryByRole("button", { name: "Check an earlier step" })).toBeNull();
      return;
    }
    expect(panel.queryByText("Review your steps")).toBeNull();
    click("Check an earlier step");
    expect(panel.getByText("Integrated Math 3, Lesson 1.4")).toBeVisible();
    answer("−7, −3, 1 and 3");
    click("Try the step again");
    answer("−4 and 3");
    fireEvent.click(panel.getByText("Review your steps"));
    expect(panel.getByRole("button", shareButton)).toBeEnabled();
    expect(panel.getByRole("link", { name: "Return to the skill check" })).toHaveAttribute(
      "href",
      "#skill-check",
    );
  },
);

it("restores the source of an extra question after a missed return", () => {
  render(
    <TransferPractice
      task={{
        ...task,
        attempt: 2,
        last: {
          ...previous,
          sharedSteps: [
            {
              title: "Review",
              earlierLesson: "Original topic",
              responses: [
                { stage: "step", prompt: "First", choice: "a", correct: true },
                { stage: "returnTask", prompt: "Return", choice: "b", correct: false },
                {
                  stage: "step",
                  prompt: "Second",
                  choice: "c",
                  correct: true,
                  earlierLesson: "Additional topic",
                },
              ],
            },
          ],
        },
      }}
    />,
  );
  const title = screen.getByText("Shared steps · Review");
  fireEvent.click(title);
  expect(title.closest("details")!.querySelectorAll("li")[2]).toHaveTextContent("Additional topic");
});

it("keeps the vertex height check after a different conic and asks for separate work", () => {
  const [v] = recoveryChecks(932, ["k"], 3);
  const [center] = recoveryChecks(932, ["k"], 4);
  const last = {
    ...perfect,
    attempt: 4,
    score: 4,
    maxScore: 5,
    missed: ["k"],
    stepProgress: [
      { missedAt: 3, correct: 0, title: v.title, earlierLesson: v.earlierLesson, partId: "k" },
    ],
  };
  render(<TransferPractice task={{ ...task, row: 932, attempt: 5, last }} />);
  const panel = screen.getByRole("region", progressRegion);
  expect(panel).toHaveTextContent(v.title);
  expect(panel).toHaveTextContent("Ask your teacher");
  expect(panel).not.toHaveTextContent("more correct answer");
  const current = screen.getByRole("region", { name: "Earlier steps to check" });
  expect(current).toHaveTextContent(center.title);
  expect(current).not.toHaveTextContent(v.title);
});

it("keeps the vertical ray exercise available after a correct horizontal answer", () => {
  const title = "Find the slope of a vertical ray";
  const last = {
    ...perfect,
    attempt: 2,
    stepProgress: [
      {
        title,
        earlierLesson: "AP Precalculus, Topic 3.2",
        partId: "axes",
        missedAt: 1,
        correct: 0,
      },
    ],
  };
  render(<TransferPractice task={{ ...task, topic: "3.2", row: 942, attempt: 3, last }} />);
  const panel = screen.getByRole("region", progressRegion);
  expect(panel).toHaveTextContent("needs 3 more correct answers");
  expect(panel.querySelector("summary")).toHaveTextContent(title);
  expect(panel).toHaveTextContent("A terminal ray passes through (0, −1)");
  expect(panel).not.toHaveTextContent("Practice goal met");
});

it("starts each open ray check with the direction the student missed", () => {
  const last = {
    ...perfect,
    attempt: 3,
    stepProgress: ["vertical", "horizontal"].map((ray, i) => ({
      title: "Find the slope of a " + ray + " ray",
      earlierLesson: "AP Precalculus, Topic 3.2",
      partId: "axis",
      missedAt: i + 1,
      correct: 1 - i,
    })),
  };
  render(<TransferPractice task={{ ...task, topic: "3.2", row: 911, attempt: 4, last }} />);
  const panel = screen.getByRole("region", progressRegion);
  const [vertical, horizontal] = panel.querySelectorAll("details");
  expect(vertical).toHaveTextContent("Find the slope of a vertical ray");
  expect(vertical).toHaveTextContent("A terminal ray passes through (0, −1)");
  expect(horizontal).toHaveTextContent("Find the slope of a horizontal ray");
  expect(horizontal).toHaveTextContent("A terminal ray passes through (−1, 0)");
});

it.each([
  [928, "axis", /same axis question.*horizontal axis/i],
  [928, "peak", /height rules repeat.*7 − t/i],
  [928, "landing", /height rules repeat.*7 − t/i],
  [929, "upright", /same secant type.*same point/i],
] as const)("checks fresh work after three correct responses on %i %s", (row, partId, note) => {
  const [{ title, earlierLesson }] = recoveryChecks(row, [partId]);
  const step = { ...stepProgress(3), partId, title, earlierLesson };
  const last = { ...perfect, attempt: 4, stepProgress: [step] };
  render(<TransferPractice task={{ ...task, row, attempt: 5, last }} />);
  const progress = screen.getByRole("region", progressRegion);
  expect(progress).toHaveTextContent("step is complete");
  expect(progress).toHaveTextContent(note);
});
