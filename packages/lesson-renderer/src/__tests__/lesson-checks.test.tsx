import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonCheckPanel, LessonChecks, type LessonCheck } from "../components/LessonChecks";

function question(prompt: string) {
  return { prompt, choices: ["A", "B", "C"], answer: "B", explanation: "Solution for " + prompt };
}
const check: LessonCheck = {
  title: "Compare graphs",
  earlierLesson: "Integrated Math 1, Lesson 3.5",
  entry: question("First graph"),
  step: question("Read one point"),
  retry: question("Read another point"),
  returnTask: question("New graph"),
};
function start() {
  render(<LessonChecks checks={[check]} returnId="lesson" />);
  fireEvent.click(screen.getByText(check.title));
  expect(screen.getByRole("link", { name: "Return to the lesson" }).getAttribute("href")).toBe(
    "#lesson",
  );
}
function submit(answer: string) {
  fireEvent.click(screen.getByRole("radio", { name: answer }));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
}
function next(prompt: string) {
  fireEvent.click(
    screen.getByRole("button", {
      name: /^(Check an earlier step|Try the step again|Try a new problem|Check the method on a fresh problem)$/,
    }),
  );
  expect(document.activeElement?.textContent).toContain(prompt);
  expect(screen.getByRole("button", { name: "Check answer" }).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("group", { name: prompt })).toBeTruthy();
}
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it("keeps the two independent problems free of hints and never writes a score", () => {
  const network = vi.spyOn(globalThis, "fetch");
  const storage = vi.spyOn(Storage.prototype, "setItem");
  start();
  expect(screen.queryByText(check.earlierLesson)).toBeNull();
  expect(screen.getByRole("button", { name: "Check answer" }).hasAttribute("disabled")).toBe(true);
  submit("B");
  expect(screen.queryByText(check.entry.explanation)).toBeNull();
  next("New graph");
  submit("B");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.queryByText(check.step.prompt)).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(network).not.toHaveBeenCalled();
  expect(storage).not.toHaveBeenCalled();
});
it.each(["B", "C"])(
  "lets a student request a step before answering and try a fresh target after %s",
  (first) => {
    const network = vi.spyOn(globalThis, "fetch");
    start();
    expect(screen.queryByText(check.earlierLesson)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Practice an earlier step first" }));
    expect(document.activeElement?.textContent).toContain(check.step.prompt);
    expect(screen.getByText(check.earlierLesson)).toBeTruthy();
    expect(screen.queryByText(/incorrect/i)).toBeNull();
    submit(first);
    if (first === "C") {
      expect(screen.getByText(check.step.explanation)).toBeTruthy();
      next(check.retry.prompt);
      submit("B");
    }
    expect(screen.queryByText(check.entry.explanation)).toBeNull();
    next(check.returnTask.prompt);
    submit("C");
    expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(network).not.toHaveBeenCalled();
  },
);
it("preserves a selected target answer until the student checks it", () => {
  start();
  fireEvent.click(screen.getByRole("radio", { name: "A" }));
  expect(screen.queryByRole("button", { name: "Practice an earlier step first" })).toBeNull();
  expect(screen.getByRole("radio", { name: "A", checked: true })).toBeTruthy();
});
it("checks a possible cause separately and skips the retry after a correct earlier step", () => {
  start();
  submit("A");
  expect(screen.queryByText(check.entry.explanation)).toBeNull();
  next("Read one point");
  expect(screen.getByText(check.earlierLesson)).toBeTruthy();
  const description = document.activeElement?.getAttribute("aria-describedby");
  expect(document.getElementById(description ?? "")?.textContent).toContain(check.earlierLesson);
  submit("B");
  expect(screen.getByText(check.entry.explanation)).toBeTruthy();
  next("New graph");
  submit("C");
  expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
it.each(["B", "C"])(
  "teaches a missed earlier step and offers a fresh return after retry %s",
  (answer) => {
    start();
    submit("A");
    next("Read one point");
    submit("C");
    expect(screen.getByText(check.step.explanation)).toBeTruthy();
    expect(screen.queryByText(check.entry.explanation)).toBeNull();
    next("Read another point");
    submit(answer);
    expect(screen.getByText(check.retry.explanation)).toBeTruthy();
    expect(screen.getByText(check.entry.explanation)).toBeTruthy();
    if (answer === "C") expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
    next("New graph");
    submit("B");
    expect(screen.queryByRole("button")).toBeNull();
  },
);
it("also checks a miss on the second independent problem without reusing its answer", () => {
  start();
  submit("B");
  next("New graph");
  submit("C");
  expect(screen.queryByText(check.returnTask.explanation)).toBeNull();
  next("Read one point");
  submit("B");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.getByRole("button").textContent).toBe("Try the question again");
});
it("keeps two checks independent and resets on a new lesson", () => {
  const second = { ...check, title: "Compare rates", entry: question("Read a rate") };
  const view = render(<LessonChecks checks={[check, second]} returnId="lesson" />);
  for (const name of [check.title, second.title]) fireEvent.click(screen.getByText(name));
  const first = within(screen.getByRole("group", { name: check.entry.prompt }));
  fireEvent.click(first.getByRole("radio", { name: "A" }));
  const other = within(screen.getByRole("group", { name: second.entry.prompt }));
  fireEvent.click(other.getByRole("radio", { name: "B" }));
  expect(first.getByRole("radio", { name: "A", checked: true })).toBeTruthy();
  view.rerender(
    <LessonChecks checks={[{ ...check, entry: question("Different graph") }]} returnId="lesson" />,
  );
  expect(screen.queryByRole("radio", { checked: true })).toBeNull();
  view.rerender(<LessonChecks checks={undefined} returnId="lesson" />);
  expect(view.container.textContent).toBe("");
});

it("opens only the selected step and returns to its assigned phase", () => {
  const other = { ...check, title: "Other", entry: question("Other entry") };
  render(
    <LessonChecks
      checks={[other, check]}
      returnId="lesson"
      recommendation={{ index: 1, target: "exit ticket", returnId: "phase-exit" }}
    />,
  );
  expect(screen.getByText("Other").closest("details")?.open).toBe(false);
  expect(screen.getByText(/Your teacher recommends/).closest("details")?.open).toBe(true);
  expect(screen.getByText(/Your teacher recommends/).textContent).toContain("exit ticket");
  const selected = within(screen.getByText(/Your teacher recommends/).closest("details")!);
  for (const [prompt, answer] of [
    [check.step.prompt, "A"],
    [check.retry.prompt, "B"],
    [check.returnTask.prompt, "B"],
  ]) {
    expect(selected.getByRole("group", { name: prompt })).toBeTruthy();
    fireEvent.click(selected.getByRole("radio", { name: answer }));
    fireEvent.click(selected.getByRole("button", { name: "Check answer" }));
    if (prompt !== check.returnTask.prompt) fireEvent.click(selected.getByRole("button"));
  }
  expect(selected.getByRole("link").getAttribute("href")).toBe("#phase-exit");
});

it.each([
  "#optional-practice-0",
  "#optional-practice-01",
  "#optional-practice-2",
  "#optional-practice-1a",
  "#lesson",
])("preserves a direct attempt for the unrelated anchor %s", (hash) => {
  window.history.replaceState(null, "", hash);
  try {
    render(<LessonChecks checks={[check]} returnId="lesson" />);
    expect(screen.getByText(check.title).closest("details")?.open).toBe(false);
    expect(screen.getByText(check.entry.prompt)).toBeTruthy();
    expect(screen.queryByText(check.step.prompt)).toBeNull();
  } finally {
    window.history.replaceState(null, "", "/");
  }
});

it("keeps a teacher recommendation separate from an earlier step opened by a student link", () => {
  const other = {
    ...check,
    title: "Other",
    entry: question("Other entry"),
    step: question("Other step"),
  };
  window.history.replaceState(null, "", "#optional-practice-2");
  try {
    render(
      <LessonChecks
        checks={[other, check]}
        returnId="lesson"
        recommendation={{ index: 0, target: "exit ticket", returnId: "phase-exit" }}
      />,
    );
    const assigned = within(screen.getByText(/Teacher recommendation/).closest("details")!);
    expect(assigned.getByRole("group", { name: other.step.prompt })).toBeTruthy();
    expect(assigned.getByRole("link").getAttribute("href")).toBe("#phase-exit");
    const linked = within(screen.getByText(check.title).closest("details")!);
    expect(linked.getByRole("group", { name: check.step.prompt })).toBeTruthy();
    expect(linked.getByRole("link").getAttribute("href")).toBe("#lesson");
    expect(document.activeElement?.textContent).toBe(check.step.prompt);
  } finally {
    window.history.replaceState(null, "", "/");
  }
});

it("starts scored recovery at the missed operation and returns without a teacher claim", () => {
  const { entry, ...step } = check;
  const network = vi.spyOn(globalThis, "fetch");
  render(<LessonCheckPanel check={step} returnId="attempt" number={1} />);
  expect(screen.queryByText(entry.prompt)).toBeNull();
  expect(screen.queryByText(/Teacher recommendation/)).toBeNull();
  fireEvent.click(screen.getByText(check.title));
  expect(screen.getByText(check.earlierLesson)).toBeTruthy();
  submit("A");
  expect(screen.getByText(check.step.explanation)).toBeTruthy();
  next(check.retry.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("B");
  expect(screen.getByRole("link", { name: "Return to the skill check" }).getAttribute("href")).toBe(
    "#attempt",
  );
  expect(screen.queryByText(/Return to the lesson/)).toBeNull();
  fireEvent.click(screen.getByText("Review your steps"));
  const answers = screen.getAllByRole("listitem");
  expect(answers.map((item) => item.textContent)).toEqual([
    expect.stringContaining("You chose A · Incorrect"),
    expect.stringContaining("You chose B · Correct"),
    expect.stringContaining("You chose B · Correct"),
  ]);
  expect(network).not.toHaveBeenCalled();
});

const targeted: LessonCheck = {
  ...check,
  entry: {
    ...check.entry,
    choiceChecks: { A: "Check the sign of the change.", C: "Compare the two time intervals." },
  },
  returnTask: {
    ...check.returnTask,
    choiceChecks: { A: "Check the units of the slope.", C: "Read both axis scales." },
  },
};

it.each(["A", "C"])("asks about the selected operation only after checking %s", (choice) => {
  const network = vi.spyOn(globalThis, "fetch");
  const storage = vi.spyOn(Storage.prototype, "setItem");
  render(<LessonChecks checks={[targeted]} returnId="lesson" />);
  fireEvent.click(screen.getByText(targeted.title));
  const other = choice === "A" ? "C" : "A";
  const prompt = targeted.entry.choiceChecks![choice];
  fireEvent.click(screen.getByRole("radio", { name: other }));
  fireEvent.click(screen.getByRole("radio", { name: choice }));
  expect(screen.queryByText(prompt)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(document.activeElement?.textContent).toContain(prompt);
  expect(screen.queryByText(targeted.entry.choiceChecks![other])).toBeNull();
  expect(screen.queryByText(check.entry.explanation)).toBeNull();
  next(check.step.prompt);
  expect(screen.queryByText(prompt)).toBeNull();
  submit("B");
  expect(screen.getByText(check.entry.explanation)).toBeTruthy();
  next(check.returnTask.prompt);
  submit(choice);
  expect(screen.getByText(targeted.returnTask.choiceChecks![choice])).toBeTruthy();
  expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  expect(network).not.toHaveBeenCalled();
  expect(storage).not.toHaveBeenCalled();
});

it("checks a new error after direct entry without showing either solution early", () => {
  render(<LessonChecks checks={[targeted]} returnId="lesson" />);
  fireEvent.click(screen.getByText(targeted.title));
  submit("B");
  expect(screen.queryByText(targeted.entry.choiceChecks!.A)).toBeNull();
  next(check.returnTask.prompt);
  submit("A");
  expect(screen.getByText(targeted.returnTask.choiceChecks!.A)).toBeTruthy();
  expect(screen.queryByText(targeted.entry.choiceChecks!.A)).toBeNull();
  expect(screen.queryByText(check.returnTask.explanation)).toBeNull();
  next(check.step.prompt);
  submit("B");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.queryByText(check.entry.explanation)).toBeNull();
});

const signPractice = {
  earlierLesson: "Check signed change",
  step: question("Subtract the starting height"),
  retry: question("Subtract the initial balance"),
};
const unitsPractice = {
  earlierLesson: "Check units",
  step: question("Read the time unit"),
  retry: question("Convert the time unit"),
};
const routed: LessonCheck = {
  ...targeted,
  entry: { ...targeted.entry, choicePractice: { A: signPractice } },
  returnTask: { ...targeted.returnTask, choicePractice: { A: unitsPractice, C: signPractice } },
};

const savedBase = "/student/im1/";
const savedLink = { name: "Try a saved check (opens in a new tab)" };

it("offers a saved check only after a missed default retry and keeps the lesson controls", () => {
  const network = vi.spyOn(globalThis, "fetch");
  const storage = vi.spyOn(Storage.prototype, "setItem");
  render(
    <LessonChecks
      checks={[{ ...routed, savedPracticePath: "prerequisites?pair=230-237" }]}
      savedPracticeBase={savedBase}
      returnId="lesson"
    />,
  );
  fireEvent.click(screen.getByText(routed.title));
  submit("C");
  expect(screen.queryByRole("link", savedLink)).toBeNull();
  next(check.step.prompt);
  submit("A");
  expect(screen.queryByRole("link", savedLink)).toBeNull();
  next(check.retry.prompt);
  fireEvent.click(screen.getByRole("radio", { name: "C" }));
  expect(screen.queryByRole("link", savedLink)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  const link = screen.getByRole("link", savedLink);
  expect(link.getAttribute("href")).toBe(savedBase + "prerequisites?pair=230-237");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  expect(
    screen.getByText(
      "Your teacher can see the saved answers. This check does not change your grade or mastery. Return to this tab to continue.",
    ),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: "Try the question again" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Return to the lesson" })).toBeTruthy();
  next(check.returnTask.prompt);
  expect(screen.queryByRole("link", savedLink)).toBeNull();
  expect(network).not.toHaveBeenCalled();
  expect(storage).not.toHaveBeenCalled();
});

it.each([
  ["a different operation", "A", "C", savedBase, "prerequisites?pair=230-237"],
  ["a correct retry", "C", "B", savedBase, "prerequisites?pair=230-237"],
  ["no base", "C", "C", undefined, "prerequisites?pair=230-237"],
  ["no path", "C", "C", savedBase, undefined],
] as const)("omits the saved check for %s", (_, entry, retry, base, savedPracticePath) => {
  render(
    <LessonChecks
      checks={[{ ...routed, savedPracticePath }]}
      savedPracticeBase={base}
      returnId="lesson"
    />,
  );
  fireEvent.click(screen.getByText(routed.title));
  submit(entry);
  const practice = entry === "A" ? signPractice : check;
  next(practice.step.prompt);
  submit("A");
  next(practice.retry.prompt);
  submit(retry);
  expect(screen.queryByRole("link", savedLink)).toBeNull();
  expect(screen.queryByText(/your teacher can see the saved answers/i)).toBeNull();
});

function startRouted() {
  render(<LessonChecks checks={[routed]} returnId="lesson" />);
  fireEvent.click(screen.getByText(routed.title));
}

it("uses the checked choice for the step and retry without changing credit", () => {
  const send = vi.spyOn(globalThis, "fetch");
  const save = vi.spyOn(Storage.prototype, "setItem");
  startRouted();
  fireEvent.click(screen.getByRole("radio", { name: "C" }));
  submit("A");
  expect(screen.queryByText(signPractice.earlierLesson)).toBeNull();
  next(signPractice.step.prompt);
  expect(screen.getByText(signPractice.earlierLesson)).toBeTruthy();
  expect(screen.queryByText(check.earlierLesson)).toBeNull();
  submit("C");
  expect(screen.getByText(signPractice.step.explanation)).toBeTruthy();
  expect(screen.queryByText(check.entry.explanation)).toBeNull();
  next(signPractice.retry.prompt);
  submit("B");
  expect(screen.getByText(check.entry.explanation)).toBeTruthy();
  next(check.returnTask.prompt);
  submit("B");
  expect(screen.queryByRole("button")).toBeNull();
  expect(send).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});

it("checks a different operation on return and offers an optional retry", () => {
  startRouted();
  submit("A");
  next(signPractice.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("A");
  expect(screen.queryByText(check.returnTask.explanation)).toBeNull();
  next(unitsPractice.step.prompt);
  expect(screen.getByText(unitsPractice.earlierLesson)).toBeTruthy();
  submit("A");
  next(unitsPractice.retry.prompt);
  submit("B");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.getByRole("button").textContent).toBe("Try the question again");
});

it("stops after a repeated error on the same operation", () => {
  startRouted();
  submit("A");
  next(signPractice.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("C");
  expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});

it("keeps direct success and a correct default step separate from a new missed operation", () => {
  startRouted();
  submit("B");
  next(check.returnTask.prompt);
  submit("A");
  next(unitsPractice.step.prompt);
  submit("B");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  expect(screen.getByRole("button").textContent).toBe("Try the question again");
});

it("can use the default step on return after a different earlier check", () => {
  render(
    <LessonChecks checks={[{ ...routed, returnTask: targeted.returnTask }]} returnId="lesson" />,
  );
  fireEvent.click(screen.getByText(routed.title));
  submit("A");
  next(signPractice.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("A");
  next(check.step.prompt);
  submit("B");
  expect(screen.getByRole("button").textContent).toBe("Try the question again");
});

const fresh = question("Read a third graph");
const withConfirmation = { ...routed, confirmation: fresh };

function startWithConfirmation() {
  render(<LessonChecks checks={[withConfirmation]} returnId="lesson" />);
  fireEvent.click(screen.getByText(routed.title));
  expect(screen.queryByText(fresh.prompt)).toBeNull();
}

it("ends after two direct successes without a third problem or an earlier explanation", () => {
  startWithConfirmation();
  submit("B");
  next(check.returnTask.prompt);
  submit("B");
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByText(fresh.prompt)).toBeNull();
  expect(screen.queryByText(/review your steps/i)).toBeNull();
});

it.each(["B", "C"])(
  "returns to a fresh target after checking a different operation and stops after %s",
  (last) => {
    const network = vi.spyOn(globalThis, "fetch");
    const storage = vi.spyOn(Storage.prototype, "setItem");
    startWithConfirmation();
    submit("A");
    next(signPractice.step.prompt);
    submit("B");
    next(check.returnTask.prompt);
    submit("A");
    expect(screen.queryByText(check.returnTask.explanation)).toBeNull();
    next(unitsPractice.step.prompt);
    submit("A");
    next(unitsPractice.retry.prompt);
    submit("B");
    expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
    expect(screen.queryByText(fresh.explanation)).toBeNull();
    next(fresh.prompt);
    expect(screen.queryByText(check.returnTask.explanation)).toBeNull();
    expect(screen.queryByText(/review your steps/i)).toBeNull();
    expect(screen.queryByText(fresh.explanation)).toBeNull();
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
    submit(last);
    expect(screen.getByText(fresh.explanation)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    if (last === "C") expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
    const recap = screen.getByText("Review your steps");
    fireEvent.click(recap);
    const steps = within(recap.closest("details")!)
      .getAllByRole("listitem")
      .map((item) => item.textContent);
    expect(steps).toHaveLength(6);
    expect(steps[0]).toContain("First graph");
    expect(steps[0]).toContain("You chose A");
    expect(steps[1]).toContain(signPractice.earlierLesson);
    expect(steps[2]).toContain("New graph");
    expect(steps[3]).toContain(unitsPractice.earlierLesson);
    expect(steps[4]).toContain(unitsPractice.retry.prompt);
    expect(steps[5]).toContain(fresh.prompt);
    expect(steps[5]).toContain(last === "C" ? "Incorrect" : "Correct");
    expect(network).not.toHaveBeenCalled();
    expect(storage).not.toHaveBeenCalled();
  },
);

it("gives a fresh target instead of repeating the same earlier question on a second miss", () => {
  startWithConfirmation();
  submit("A");
  next(signPractice.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("C");
  expect(screen.getByText(check.returnTask.explanation)).toBeTruthy();
  next(fresh.prompt);
  submit("C");
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
});

it("checks a miss after direct success and preserves a failed earlier retry in the review", () => {
  startWithConfirmation();
  submit("B");
  next(check.returnTask.prompt);
  submit("C");
  next(signPractice.step.prompt);
  submit("C");
  next(signPractice.retry.prompt);
  submit("A");
  expect(screen.getByText(/ask your teacher/i)).toBeTruthy();
  next(fresh.prompt);
  submit("B");
  expect(screen.queryByRole("button")).toBeNull();
  const recap = screen.getByText("Review your steps");
  expect(recap.closest("details")?.textContent).toMatch(
    /Subtract the initial balance.*Incorrect.*Read a third graph.*Correct/,
  );
});

it("keeps a teacher request and returns to the assigned phase after a missed return", () => {
  render(
    <LessonChecks
      checks={[withConfirmation]}
      returnId="lesson"
      recommendation={{ index: 0, target: "exit ticket", returnId: "phase-exit" }}
    />,
  );
  submit("B");
  next(check.returnTask.prompt);
  submit("A");
  next(unitsPractice.step.prompt);
  submit("B");
  next(fresh.prompt);
  submit("B");
  expect(screen.getByRole("link").getAttribute("href")).toBe("#phase-exit");
  const recap = screen.getByText("Review your steps").closest("details");
  expect(recap?.textContent).not.toContain(check.entry.prompt);
  expect(recap?.textContent).toContain(check.earlierLesson);
});

it.each(["B", "C"])(
  "keeps a missed earlier step visible after a correct return only if the retry also failed (%s)",
  (retry) => {
    startWithConfirmation();
    submit("A");
    next(signPractice.step.prompt);
    submit("C");
    next(signPractice.retry.prompt);
    submit(retry);
    next(check.returnTask.prompt);
    submit("B");
    const feedback = document.activeElement?.textContent;
    expect(feedback).toContain("Correct.");
    expect(screen.getByText("Review your steps").closest("details")?.open).toBe(false);
    if (retry === "C") {
      expect(feedback).toContain("Show your teacher");
      expect(feedback).toContain(signPractice.retry.prompt);
    } else {
      expect(feedback).not.toContain("Show your teacher");
      expect(feedback).not.toContain(signPractice.retry.prompt);
    }
  },
);

it("opens the promised review after two misses even without a confirmation task", () => {
  startRouted();
  submit("A");
  next(signPractice.step.prompt);
  submit("C");
  next(signPractice.retry.prompt);
  submit("C");
  next(check.returnTask.prompt);
  submit("B");
  expect(document.activeElement?.textContent).toContain("Open Review your steps");
  const recap = screen.getByText("Review your steps");
  fireEvent.click(recap);
  expect(recap.closest("details")?.textContent).toContain(signPractice.step.prompt);
  expect(recap.closest("details")?.textContent).toContain(signPractice.retry.prompt);
});

it("names both missed retries after a correct confirmation", () => {
  startWithConfirmation();
  for (const practice of [signPractice, unitsPractice]) {
    submit("A");
    next(practice.step.prompt);
    submit("C");
    next(practice.retry.prompt);
    submit("A");
    next(practice === signPractice ? check.returnTask.prompt : fresh.prompt);
  }
  submit("B");
  const feedback = document.activeElement?.textContent;
  expect(feedback).toContain("Correct.");
  expect(feedback).toContain("Show your teacher");
  expect(feedback).toContain(signPractice.retry.prompt);
  expect(feedback).toContain(unitsPractice.retry.prompt);
});

it("shows a temporary review after supported success without requiring a third target", () => {
  startWithConfirmation();
  submit("C");
  next(check.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("B");
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.queryByText(fresh.prompt)).toBeNull();
  expect(screen.getByText("Review your steps").closest("details")?.textContent).toContain(
    check.step.prompt,
  );
});

it.each([
  ["B", "A", 2],
  ["A", "B", 3],
] as const)("separates earlier answers from the return answer %s then %s", (first, last, count) => {
  const { entry, ...step } = check;
  render(<LessonCheckPanel check={step} returnId="attempt" number={1} />);
  fireEvent.click(screen.getByText(check.title));
  expect(screen.queryByText(entry.prompt)).toBeNull();
  submit(first);
  if (first === "A") {
    next(check.retry.prompt);
    submit("C");
  }
  next(check.returnTask.prompt);
  expect(screen.queryByText("Review your steps")).toBeNull();
  submit(last);
  if (first === "A")
    expect(screen.getByText(/Show your teacher both earlier answers/)).toBeTruthy();
  fireEvent.click(screen.getByText("Review your steps"));
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(count);
  expect(items[0].textContent).toContain("You chose " + first);
  expect(items[count - 1].textContent).toContain("You chose " + last);
});

it.each(["entry", "returnTask"] as const)(
  "keeps a practice retry separate from %s evidence",
  (stage) => {
    const share = vi.fn((_answers: { prompt: string; choice: string }[]) => null);
    render(
      <LessonCheckPanel
        check={{ ...check, confirmation: fresh }}
        number={1}
        returnId="lesson"
        renderShare={share}
      />,
    );
    fireEvent.click(screen.getByText(check.title));
    if (stage === "returnTask") {
      submit("B");
      next(check.returnTask.prompt);
    }
    submit("C");
    next(check.step.prompt);
    submit("A");
    expect(screen.queryByRole("button", { name: "Try the question again" })).toBeNull();
    next(check.retry.prompt);
    submit("B");
    const original = check[stage];
    expect(screen.getByText(original.explanation).closest("details")?.open).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Try the question again" }));
    expect(document.activeElement?.textContent).toBe(original.prompt);
    const retry = within(screen.getByRole("group", { name: original.prompt }));
    expect(retry.queryByRole("radio", { checked: true })).toBeNull();
    expect(screen.queryByText(original.explanation)).toBeNull();
    const button = screen.getByRole("button", { name: "Check answer" });
    expect(button.hasAttribute("disabled")).toBe(true);
    fireEvent.click(retry.getByRole("radio", { name: stage === "entry" ? "B" : "A" }));
    fireEvent.click(button);
    expect(document.activeElement?.textContent).toContain(
      stage === "entry" ? "Correct." : "That answer is incorrect.",
    );
    expect(document.activeElement?.textContent).toContain(original.explanation);
    expect(screen.queryByRole("button", { name: "Try the question again" })).toBeNull();
    next(stage === "entry" ? check.returnTask.prompt : fresh.prompt);
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
    submit("B");
    const answers = share.mock.lastCall![0];
    expect(answers.filter((item) => item.prompt === original.prompt)).toEqual([
      { prompt: original.prompt, choice: "C" },
    ]);
  },
);

it("returns only the selected check to its exercise and preserves a teacher recommendation", () => {
  const second = { ...check, title: "Compare tables", entry: question("First table") };
  const checks = [second, check];
  const exerciseReturn = { index: 0, href: "/student/lessons/1.6#exercise" };
  const view = render(
    <LessonChecks checks={[second]} returnId="lesson" exerciseReturn={exerciseReturn} />,
  );
  fireEvent.click(screen.getByText(second.title));
  submit("A");
  next(check.step.prompt);
  submit("B");
  next(check.returnTask.prompt);
  submit("B");
  expect(screen.getByRole("link", { name: "Return to the exercise" }).getAttribute("href")).toBe(
    exerciseReturn.href,
  );
  expect(screen.queryByText(/Return to the lesson\./)).toBeNull();
  view.rerender(<LessonChecks checks={checks} returnId="lesson" exerciseReturn={exerciseReturn} />);
  fireEvent.click(screen.getByText(check.title));
  expect(screen.getByRole("link", { name: "Return to the lesson" }).getAttribute("href")).toBe(
    "#lesson",
  );
  view.rerender(
    <LessonChecks
      checks={checks}
      returnId="lesson"
      exerciseReturn={exerciseReturn}
      recommendation={{ index: 0, target: "exit ticket", returnId: "exit" }}
    />,
  );
  expect(screen.queryByRole("link", { name: "Return to the exercise" })).toBeNull();
  expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toContain("#exit");
});
