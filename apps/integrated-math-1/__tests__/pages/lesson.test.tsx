import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Lesson from "@/app/curriculum/[slug]/page";
import Login from "@/app/auth/login/page";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  query: vi.fn(),
  replace: vi.fn(),
  signIn: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireServerSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getPublishedLesson: "lesson" } },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/components/auth/AuthProvider", () => ({
  useAuth: () => ({
    signIn: mocks.signIn,
    user: { id: "reader" },
    profile: { id: "reader", role: "student" },
    loading: false,
  }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(window.location.search),
  notFound: () => {
    throw Error("not found");
  },
}));
const slug = "module-3-lesson-1";
const page = () => Lesson({ params: Promise.resolve({ slug }) });
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ role: "student", sub: "reader" });
  mocks.query.mockResolvedValue({
    title: "Representing Relations",
    version: 1,
    staff: false,
    phases: [
      {
        phaseNumber: 1,
        title: "Vocabulary",
        sections: ["## Vocabulary\n\n- **Relation** is a set of ordered pairs."],
      },
      {
        phaseNumber: 2,
        title: "Independent Practice",
        sections: ["List the domain of the relation.", "Compare it with the range."],
      },
    ],
    standards: [
      { code: "F-IF.A.1", description: "Identify the domain and range.", isPrimary: true },
      { code: "8.F.A.1", description: "Identify functions.", isPrimary: false },
    ],
  });
});
it.each(["student", "teacher"])(
  "shows published notes, standards and section links to a %s",
  async (role) => {
    mocks.session.mockResolvedValue({ role, sub: "reader" });
    render(await page());
    expect(mocks.session).toHaveBeenCalledWith("/curriculum/" + slug);
    expect(mocks.query).toHaveBeenCalledWith("lesson", {
      userId: "reader",
      slug,
      asOf: expect.any(Number),
    });
    expect(Boolean(screen.queryByRole("link", { name: "Back to dashboard" }))).toBe(
      role === "student",
    );
    expect(screen.queryByRole("link", { name: /Next lesson/ })).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Representing Relations" })).toBeVisible();
    expect(screen.getAllByRole("heading", { name: "Vocabulary" })).toHaveLength(1);
    expect(screen.getByText("Relation").tagName).toBe("STRONG");
    const nav = within(screen.getByRole("navigation", { name: "On this page" }));
    const target = nav.getByRole("link", { name: /Independent Practice/ }).getAttribute("href")!;
    expect(document.querySelector(target)).toHaveTextContent("Compare it with the range.");
    expect(screen.getByRole("link", { name: /Module 3/ })).toHaveAttribute(
      "href",
      "/curriculum#module-3",
    );
    fireEvent.click(screen.getByText("Common Core standards"));
    expect(screen.getByText("F-IF.A.1")).toBeVisible();
    expect(screen.getByText("Identify functions.")).toBeVisible();
    expect(screen.getByText(/does not change your mastery/i)).toBeVisible();
  },
);
it("checks sign-in before looking up lesson content", async () => {
  mocks.session.mockRejectedValue(Error("redirect"));
  await expect(page()).rejects.toThrow("redirect");
  expect(mocks.query).not.toHaveBeenCalled();
});
it("does not show unavailable material", async () => {
  mocks.query.mockResolvedValue(null);
  await expect(page()).rejects.toThrow("not found");
});
it.each([
  ["/curriculum/" + slug, "/curriculum/" + slug],
  ["/curriculum/" + slug + "?assignment=abc123", "/curriculum/" + slug + "?assignment=abc123"],
  ["/curriculum/" + slug + "?assignment=a&assignment=b", "/student/dashboard"],
  ["/curriculum/" + slug + "?assignment=abc123#other", "/student/dashboard"],
  ["/curriculum/" + slug + "?assignment=../teacher", "/student/dashboard"],
  ["//other.example/path", "/student/dashboard"],
  ["/curriculum/../admin", "/student/dashboard"],
])(
  "returns to a specific lesson after sign-in only for an exact lesson path %s",
  async (redirect, expected) => {
    window.history.replaceState(null, "", "/auth/login?redirect=" + encodeURIComponent(redirect));
    const { container } = render(<Login />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith(expected));
    window.history.replaceState(null, "", "/");
  },
);

it("keeps the paper key on the server unless the session and current account both allow staff access", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const item = items[slug];
  for (const role of ["student", "teacher", "admin"]) {
    for (const staff of [false, true]) {
      mocks.session.mockResolvedValueOnce({ role, sub: "reader" });
      mocks.query.mockResolvedValueOnce({
        title: item.title,
        version: 1,
        staff,
        standards: [],
        phases: [],
      });
      const view = render(await page());
      expect(screen.getByText(item.paper.prompt)).toBeVisible();
      expect(screen.getByText(item.checkpoint.prompt)).toBeVisible();
      expect(screen.getByRole("link", { name: "Practice" })).toHaveAttribute("href", "#practice");
      if (staff && role !== "student") {
        fireEvent.click(screen.getByText("Teacher key"));
        expect(screen.queryByText(/Find this skill in the high school report/)).toBeNull();
        for (const text of [
          item.paper.solution,
          item.paper.criteria,
          item.review.title,
          item.review.specific.title,
          item.review.teacher,
          item.review.specific.teacher,
          item.review.specific.prompt,
          item.review.specific.explanation,
          item.review.source,
          item.checkpoint.explanation,
        ])
          expect(screen.getByText(text)).toBeVisible();
      } else {
        for (const text of [
          item.paper.solution,
          item.paper.criteria,
          item.review.title,
          item.review.specific.title,
          item.review.teacher,
          item.review.specific.teacher,
          item.review.specific.prompt,
          item.review.specific.explanation,
          item.review.source,
          item.checkpoint.explanation,
          item.review.step.prompt,
        ])
          expect(screen.queryByText(text)).toBeNull();
      }
      view.unmount();
    }
  }
});
it.each([
  [2, "Representing Relations"],
  [1, "An edited lesson"],
])("keeps only notes for a mismatched version or title", async (version, title) => {
  mocks.query.mockResolvedValueOnce({ title, version, staff: true, standards: [], phases: [] });
  render(await page());
  expect(screen.getByRole("heading", { name: title })).toBeVisible();
  expect(screen.queryByRole("link", { name: "Practice" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Check answer" })).toBeNull();
});
it("names the follow-up problem and the incorrect checkpoint answer separately in the teacher preview", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint, review } = items[slug];
  mocks.session.mockResolvedValueOnce({ role: "teacher", sub: "reader" });
  savedLesson(undefined, true);
  const send = vi.fn().mockRejectedValueOnce(new Error("offline"));
  for (const response of [
    {
      correct: false,
      feedback: "Check the outputs.",
      next: { stage: "step", prompt: review.step.prompt, source: "This lesson" },
    },
    { correct: false, feedback: review.step.hint },
    {
      correct: true,
      feedback: review.step.explanation,
      next: { stage: "retry", prompt: review.retry.prompt },
    },
    { correct: true, feedback: review.retry.explanation },
    { correct: true, feedback: checkpoint.explanation },
  ])
    send.mockResolvedValueOnce(Response.json(response));
  vi.stubGlobal("fetch", send);
  try {
    const { container } = render(await page());
    const preview = within(container.querySelector<HTMLElement>("#checkpoint")!);
    expect(preview.getByText(/This preview does not save/)).toBeVisible();
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    check("4");
    await screen.findByText(/Could not check/);
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    check("4");
    await preview.findByText(review.step.prompt);
    expect(screen.getByRole("status")).toHaveTextContent(/^Not correct\./);
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    expect(screen.getByLabelText("Answer for this step")).toHaveAccessibleDescription(
      review.step.prompt + " Enter a number or a fraction.",
    );
    expect(preview.getByText("This lesson")).toBeVisible();
    expect(preview.queryByText(review.retry.prompt)).toBeNull();
    check("222");
    await screen.findByText(review.step.hint);
    expect(screen.getByText("Not correct.")).toBeVisible();
    check(String(review.step.answer));
    await preview.findByText(review.retry.prompt);
    expect(screen.getByRole("status")).toHaveTextContent(/^Correct\./);
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    expect(preview.queryByText(review.step.prompt)).toBeNull();
    expect(screen.getByLabelText("Answer for this problem")).toHaveAccessibleDescription(
      review.retry.prompt + " Enter a number or a fraction.",
    );
    expect(preview.getByText(review.step.explanation)).toBeVisible();
    check(String(review.retry.answer));
    await screen.findByText(/Try the checkpoint again/);
    expectFollowUpResult(true);
    expect(preview.queryByText(review.retry.prompt)).toBeNull();
    expect(screen.getByText(checkpoint.prompt)).toBeVisible();
    expect(screen.getByLabelText("Your answer")).toHaveFocus();
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    check(String(checkpoint.answer));
    expect(await preview.findByText(checkpoint.explanation)).toBeVisible();
    expect(preview.queryByText("Your saved answer")).toBeNull();
    expect(screen.getByText("Correct.")).toBeVisible();
    expect(send.mock.calls.map(([, options]) => JSON.parse(options.body).stage)).toEqual([
      "checkpoint",
      "checkpoint",
      "step",
      "step",
      "retry",
      "checkpoint",
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["module-1-lesson-6", "module-8-lesson-4"] as const)(
  "shows only the required decimal format for the %s follow-up",
  async (slug) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const item = items[slug];
    mocks.query.mockResolvedValueOnce({
      title: item.title,
      version: 1,
      staff: false,
      standards: [],
      phases: [],
      practice: {
        stage: "step",
        prompt: item.review.step.prompt,
        feedback: "",
        original: "1",
        attemptNumber: 1,
        position: 1,
      },
    });
    render(await Lesson({ params: Promise.resolve({ slug }) }));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(item.review.step.prompt);
    expect(screen.queryByText("Enter a number or a fraction.")).toBeNull();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({ error: "Enter a number or a fraction." }, { status: 400 }),
        ),
    );
    try {
      const checkpoint = within(document.getElementById("checkpoint")!);
      fireEvent.change(checkpoint.getByRole("textbox"), { target: { value: "1/0" } });
      fireEvent.click(checkpoint.getByRole("button", { name: "Check answer" }));
      expect(await screen.findByText("Enter a decimal.")).toBeVisible();
      expect(screen.queryByText("Enter a number or a fraction.")).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

it.each(["checkpoint", "retry"] as const)(
  "asks for a decimal or whole number on the 11.8 %s",
  async (stage) => {
    const slug = "module-11-lesson-8";
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const item = items[slug];
    const question = stage === "checkpoint" ? item.checkpoint : item.review.retry;
    mocks.query.mockResolvedValueOnce({
      title: item.title,
      version: 1,
      staff: false,
      standards: [],
      phases: [],
      practice: {
        stage,
        prompt: question.prompt,
        feedback: "",
        original: "",
        attemptNumber: 1,
        position: 2,
      },
    });
    render(await Lesson({ params: Promise.resolve({ slug }) }));
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(/whole number or a decimal/i);
    expect(screen.queryByText("Enter a number or a fraction.")).toBeNull();
  },
);

it("describes a mathematical practice without claiming content mastery for formal logic", async () => {
  const slug = "module-12-lesson-3";
  mocks.query.mockResolvedValueOnce({
    title: "Deductive Reasoning",
    version: 1,
    staff: false,
    standards: [],
    phases: [],
  });
  render(await Lesson({ params: Promise.resolve({ slug }) }));
  expect(screen.getByText(/Common Core mathematical practice MP3/)).toBeVisible();
  expect(screen.queryByText("G-CO.A.2")).toBeNull();
});

it("gives a hint first for each question and keeps the original answer after two worked examples", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { review } = items[slug];
  const send = vi.fn();
  for (const response of [
    {
      correct: false,
      feedback: review.title,
      next: { stage: "step", prompt: review.step.prompt, source: "This lesson" },
    },
    { correct: false, feedback: review.step.hint },
    {
      correct: false,
      feedback: review.step.explanation,
      next: { stage: "retry", prompt: review.retry.prompt },
    },
    { correct: false, feedback: review.retry.hint },
    { correct: false, feedback: review.retry.explanation },
  ])
    send.mockResolvedValueOnce(Response.json(response));
  vi.stubGlobal("fetch", send);
  try {
    render(await page());
    for (const [answer, message] of [
      ["42", review.step.prompt],
      ["9", review.step.hint],
      ["10", review.retry.prompt],
      ["11", review.retry.hint],
      ["13", /Try the checkpoint again/],
    ] as const) {
      check(answer);
      await screen.findByText(message);
      if (answer === "13") expectFollowUpResult(false);
      else expect(screen.getByText("Not correct.")).toBeVisible();
      if (answer === "10")
        expect(screen.getByText(/Worked step/)).toHaveTextContent(review.step.explanation);
    }
    expect(screen.getByLabelText("Your answer")).toHaveValue("42");
    expect(screen.getByText(/Try the checkpoint again/)).toHaveTextContent(
      review.retry.explanation,
    );
    expect(screen.queryByText("Correct.")).toBeNull();
    expect(send.mock.calls.map(([, options]) => JSON.parse(options.body).usedHint)).toEqual([
      undefined,
      undefined,
      true,
      undefined,
      true,
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  ["module-3-lesson-3", "Write a linear function in standard form", "x + 6y = −18"],
  ["module-5-lesson-5", "Plot residuals and judge the fit", "No clear curve appears"],
  ["module-14-lesson-3", "Construct a congruent triangle", "The two arcs meet at F"],
] as const)(
  "shows the worked steps and keeps the original task for %s",
  async (slug, heading, check) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const item = items[slug];
    mocks.query.mockResolvedValueOnce({
      title: item.title,
      version: 1,
      staff: false,
      standards: [],
      phases: [],
    });
    const { container } = render(await Lesson({ params: Promise.resolve({ slug }) }));
    expect(screen.getByRole("heading", { name: heading })).toBeVisible();
    expect(screen.getByText(item.paper.prompt)).toBeVisible();
    expect(screen.getByText(item.checkpoint.prompt)).toBeVisible();
    expect(container).toHaveTextContent(check);
    expect(container.querySelector(".katex-error")).toBeNull();
    if (slug === "module-5-lesson-5") {
      expect(screen.getByRole("img", { name: /residuals/i })).toHaveAttribute(
        "src",
        "/curriculum/sunlight-residuals.svg",
      );
      const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
      expect(rows).toHaveLength(11);
      for (const row of rows) {
        const [hours, height, residual] = within(row)
          .getAllByRole("cell")
          .map((cell) => Number(cell.textContent?.replace("−", "-")));
        expect(residual).toBeCloseTo(height - (0.591837 * hours + 1.510204), 2);
      }
    }
    if (slug === "module-14-lesson-3") {
      expect(screen.getByRole("img", { name: /arcs/i })).toHaveAttribute(
        "src",
        "/curriculum/copy-triangle.svg",
      );
      expect(screen.getByText(/Construct triangle PQR/)).toBeVisible();
      expect(container).not.toHaveTextContent("PQ = 7");
      expect(container).not.toHaveTextContent("Require the two arc marks");
    }
  },
);

it.each([
  ["teacher", true, 1, true],
  ["teacher", false, 1, false],
  ["student", true, 1, false],
  ["teacher", true, 2, false],
] as const)(
  "checks both roles and the lesson edition before showing a construction key to %s with staff=%s on version %i",
  async (role, staff, version, allowed) => {
    const slug = "module-14-lesson-3";
    mocks.session.mockResolvedValueOnce({ role, sub: "reader" });
    mocks.query.mockResolvedValueOnce({
      title: "Proving Triangles Congruent: SSS, SAS",
      version,
      staff,
      standards: [],
      phases: [],
    });
    const { container } = render(await Lesson({ params: Promise.resolve({ slug }) }));
    if (allowed) {
      fireEvent.click(screen.getByText("Teacher key"));
      expect(screen.getByText(/PQ = 7/)).toBeVisible();
      expect(screen.getByText(/Require the two arc marks/)).toBeVisible();
    } else {
      expect(container).not.toHaveTextContent("PQ = 7");
      expect(container).not.toHaveTextContent("Require the two arc marks");
    }
    expect(Boolean(screen.queryByText(/Construct triangle PQR/))).toBe(version === 1);
  },
);

const assignment = "assigned123";
const assignedPage = (value: string | string[] = assignment) =>
  Lesson({
    params: Promise.resolve({ slug }),
    searchParams: Promise.resolve({ assignment: value }),
  });
function savedLesson(practice: unknown, staff = false) {
  mocks.query.mockResolvedValueOnce({
    title: "Representing Relations",
    version: 1,
    staff,
    phases: [],
    standards: [],
    practice,
  });
}
function check(value: string) {
  fireEvent.change(
    screen.getByRole("textbox", {
      name: /^(Your answer|Answer for this step|Answer for this problem)$/,
    }),
    { target: { value } },
  );
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
}
function expectFollowUpResult(correct: boolean) {
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent(
    correct
      ? "Your answer to the follow-up problem was correct."
      : "Your answer to the follow-up problem was incorrect.",
  );
  expect(status).toHaveTextContent("Your original checkpoint answer was incorrect.");
  expect(within(status).queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
}
const practice = {
  className: "Period 2",
  attemptNumber: 1,
  position: 1,
  original: "4",
  stage: "step",
  prompt: "Identify the output.",
  feedback: "Check the outputs.",
  correct: false,
  source: "This lesson",
};
const canLeave = () => window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

it("keeps a typed step on Cancel and releases the warning on discard or restore", async () => {
  savedLesson({ ...practice, position: 2, correctionAnswer: "24" });
  const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
  try {
    render(await assignedPage());
    const field = screen.getByLabelText("Answer for this step");
    expect(canLeave()).toBe(true);
    fireEvent.change(field, { target: { value: "25" } });
    expect(canLeave()).toBe(false);
    fireEvent.change(field, { target: { value: "24" } });
    expect(canLeave()).toBe(true);
    fireEvent.change(field, { target: { value: "0" } });
    const back = screen.getByRole("button", { name: "Return to checkpoint" });
    fireEvent.click(back);
    expect(confirm).toHaveBeenCalledOnce();
    expect(field).toHaveValue("0");
    expect(canLeave()).toBe(false);
    fireEvent.click(back);
    expect(screen.getByLabelText("Your answer")).toHaveValue(practice.original);
    expect(canLeave()).toBe(true);
    expect(confirm).toHaveBeenCalledTimes(2);
  } finally {
    confirm.mockRestore();
  }
});

it.each(["checkpoint", "step", "retry", "return"] as const)(
  "retries the exact %s answer with a fresh deadline after a stalled save",
  async (stage) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const { checkpoint, review } = items[slug];
    const prompt = stage === "step" || stage === "retry" ? review[stage].prompt : checkpoint.prompt;
    const initial = {
      ...practice,
      stage,
      prompt,
      position: { checkpoint: 0, step: 1, retry: 2, return: 3 }[stage],
      attemptNumber: stage === "checkpoint" ? 0 : 1,
      original: stage === "checkpoint" ? "" : practice.original,
    };
    savedLesson(initial);
    const answer = String(
      stage === "step" || stage === "retry" ? review[stage].answer : checkpoint.answer,
    );
    const next = {
      ...initial,
      correct: true,
      feedback: "Saved response",
      ...(stage === "step"
        ? { stage: "retry", prompt: review.retry.prompt, position: 2 }
        : stage === "retry"
          ? { stage: "return", prompt: checkpoint.prompt, position: 3 }
          : {
              stage: "solved",
              original: answer,
              position: 1,
              attemptNumber: initial.attemptNumber + 1,
            }),
    };
    const slow = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(slow.signal);
    const send = vi
      .fn()
      .mockImplementationOnce((_url, options) => {
        const waiting = new Promise((_, reject) =>
          options.signal?.addEventListener("abort", () => reject(options.signal.reason)),
        );
        return stage === "step" || stage === "return" ? { ok: true, json: () => waiting } : waiting;
      })
      .mockResolvedValueOnce(Response.json({ practice: next }));
    vi.stubGlobal("fetch", send);
    try {
      render(await assignedPage());
      expect(canLeave()).toBe(true);
      const input = screen.getByRole("textbox");
      fireEvent.change(input, { target: { value: answer } });
      expect(canLeave()).toBe(false);
      const submit = screen.getByRole("button", { name: "Check answer" });
      fireEvent.click(submit);
      expect(submit).toBeDisabled();
      expect(timeout).toHaveBeenCalledWith(30000);
      expect(send.mock.calls[0][1].signal).toBe(slow.signal);
      slow.abort(new DOMException("Timeout", "TimeoutError"));
      await screen.findByText(/could not confirm.*check answer/i);
      expect(input).toHaveValue(answer);
      expect(input).toHaveProperty("readOnly", true);
      if (stage === "step" || stage === "retry")
        expect(screen.getByRole("button", { name: "Return to checkpoint" })).toBeDisabled();
      expect(canLeave()).toBe(false);
      expect(submit).toBeEnabled();
      fireEvent.click(submit);
      await screen.findByText(/Saved response/);
      expect(canLeave()).toBe(true);
      expect(timeout.mock.calls).toEqual([[30000], [30000]]);
      const [first, second] = send.mock.calls;
      expect(second[1].signal).not.toBe(first[1].signal);
      expect(second[1].signal.aborted).toBe(false);
      expect(second[1]).toEqual({ ...first[1], signal: second[1].signal });
      expect(JSON.parse(second[1].body)).toMatchObject({
        slug,
        assignment,
        stage: stage === "return" ? "checkpoint" : stage,
        attemptNumber: initial.attemptNumber,
        position: initial.position,
        answer,
        prompt,
      });
    } finally {
      timeout.mockRestore();
      vi.unstubAllGlobals();
    }
  },
);

it("permits a correction after the server rejects an invalid answer on retry", async () => {
  savedLesson(practice);
  const signal = AbortSignal.abort(new DOMException("Timeout", "TimeoutError"));
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(signal);
  const send = vi
    .fn()
    .mockRejectedValueOnce(signal.reason)
    .mockResolvedValueOnce(Response.json({ error: "Check your answer." }, { status: 400 }));
  vi.stubGlobal("fetch", send);
  try {
    render(await assignedPage());
    check("1/0");
    await screen.findByText(/could not confirm/i);
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Check your answer.");
    expect(screen.getByRole("textbox")).toHaveProperty("readOnly", false);
    expect(screen.getByRole("button", { name: "Return to checkpoint" })).toBeEnabled();
    expect(canLeave()).toBe(false);
  } finally {
    timeout.mockRestore();
    vi.unstubAllGlobals();
  }
});

it("returns a learner with an assigned correction to class lessons", async () => {
  savedLesson({ ...practice, position: 2, correctionAnswer: "24" });
  render(await assignedPage());
  expect(screen.getByRole("textbox", { name: "Answer for this step" })).toHaveValue("24");
  expect(screen.getByRole("link", { name: "Class lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard#classes",
  );
  expect(screen.queryByRole("link", { name: "Module 3 lessons" })).toBeNull();
});
it.each([
  [true, "second", "/curriculum/module-3-lesson-3?assignment=second"],
  [false, undefined, "/curriculum/module-3-lesson-3"],
  [true, undefined, null],
  [false, "second", null],
] as const)(
  "keeps next navigation in its assignment context (%s, %s)",
  async (assigned, id, url) => {
    mocks.query.mockResolvedValueOnce({
      title: "Representing Relations",
      version: 1,
      staff: false,
      phases: [],
      standards: [],
      practice: assigned ? practice : undefined,
      next: { slug: "module-3-lesson-3", assignment: id },
    });
    render(await (assigned ? assignedPage() : page()));
    const next = screen.queryByRole("link", { name: /Next lesson/ });
    if (url) expect(next).toHaveAttribute("href", url);
    else expect(next).toBeNull();
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
    if (assigned)
      expect(document.getElementById("checkpoint")).toContainElement(
        screen.getByRole("textbox", { name: "Answer for this step" }),
      );
  },
);
it("lists both slope mistakes in the teacher key", async () => {
  const slug = "module-4-lesson-2";
  mocks.session.mockResolvedValue({ role: "teacher", sub: "reader" });
  mocks.query.mockResolvedValueOnce({
    title: "Rate of Change and Slope",
    version: 1,
    staff: true,
    phases: [],
    standards: [],
  });
  render(await Lesson({ params: Promise.resolve({ slug }) }));
  fireEvent.click(screen.getByText("Teacher key"));
  expect(screen.getByText("Check an answer of -0.5 or 2")).toBeVisible();
  expect(screen.getByText(/ignoring the signs of the changes/)).toBeVisible();
});

it("shows the saved bounds until the student starts a new checkpoint", async () => {
  const slug = "module-7-lesson-5";
  const prompt = "For x = 2, how many integer values of y satisfy both y > x − 1 and 2x + y ≤ 9?";
  mocks.query.mockResolvedValueOnce({
    title: "Systems of Inequalities",
    version: 1,
    staff: false,
    phases: [],
    standards: [],
    practice: {
      stage: "solved",
      prompt,
      attemptNumber: 1,
      position: 1,
      original: "4",
      feedback: "",
    },
  });
  render(await Lesson({ params: Promise.resolve({ slug }) }));
  expect(screen.getByText(prompt)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Practice again" }));
  expect(screen.getByLabelText("Your answer")).toHaveAccessibleDescription(/2x \+ y ≤ 9\.5/);
});

it("keeps the entered fraction on a solved personal checkpoint until Practice again", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint } = items[slug];
  savedLesson({
    stage: "solved",
    original: "6/2",
    prompt: checkpoint.prompt,
    feedback: checkpoint.explanation,
    position: 1,
    attemptNumber: 1,
    correct: true,
  });
  render(await page());
  expect(screen.getByText("Your saved answer")).toBeVisible();
  expect(screen.getByText("6/2")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Practice again" }));
  expect(screen.queryByText("6/2")).toBeNull();
  expect(screen.queryByText("Your saved answer")).toBeNull();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
});
it.each([
  ["step", "Answer for this step", 2],
  ["retry", "Answer for this problem", 3],
] as const)(
  "restores the student's %s answer with its hint after reload",
  async (stage, label, position) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const { prompt, hint } = items[slug].review[stage];
    savedLesson({
      ...practice,
      stage,
      position,
      prompt,
      feedback: hint,
      correctionAnswer: "８８/７",
    });
    render(await assignedPage());
    expect(screen.getByText(hint)).toBeVisible();
    expect(screen.getByLabelText(label)).toHaveValue("８８/７");
    fireEvent.click(screen.getByRole("button", { name: "Return to checkpoint" }));
    expect(screen.getByLabelText("Your answer")).toHaveValue(practice.original);
  },
);

it.each(["step", "retry"] as const)(
  "restores a saved %s correction when the original checkpoint reply was lost",
  async (stage) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const { checkpoint, review } = items[slug];
    savedLesson({
      className: practice.className,
      stage: "checkpoint",
      original: "",
      prompt: checkpoint.prompt,
      feedback: "",
      attemptNumber: 0,
      position: 0,
    });
    // Another tab reached a hint before this tab repeated the checkpoint request.
    const { prompt, hint } = stage === "step" ? review.specific : review.retry;
    const next = {
      ...practice,
      stage,
      prompt,
      feedback: hint,
      position: stage === "step" ? 2 : 3,
      correctionAnswer: "９/１",
    };
    const send = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Lost reply"))
      .mockResolvedValueOnce(Response.json({ practice: next }));
    vi.stubGlobal("fetch", send);
    try {
      render(await assignedPage());
      check(practice.original);
      await screen.findByText("Could not check your answer. Try again.");
      expect(screen.getByLabelText("Your answer")).toHaveValue(practice.original);
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      await screen.findByText(hint);
      expect(send).toHaveBeenCalledTimes(2);
      const [first, second] = send.mock.calls;
      expect(second[1].signal).not.toBe(first[1].signal);
      expect(second).toEqual([first[0], { ...first[1], signal: expect.any(AbortSignal) }]);
      expect(screen.getByText(prompt)).toBeVisible();
      const input = screen.getByRole("textbox");
      expect(input).toHaveValue(next.correctionAnswer);
      await waitFor(() => expect(input).toHaveFocus());
      expect(input).toHaveProperty("selectionStart", 0);
      expect(input).toHaveProperty("selectionEnd", next.correctionAnswer.length);
      fireEvent.click(screen.getByRole("button", { name: "Return to checkpoint" }));
      expect(screen.getByLabelText("Your answer")).toHaveValue(practice.original);
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

it("keeps the class assignment through sign-in and reload and submits the current answer once", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint, review } = items[slug];
  savedLesson(practice);
  const hinted = { ...practice, position: 2, feedback: review.step.hint };
  const retry = {
    ...practice,
    correct: true,
    stage: "retry",
    position: 3,
    prompt: review.retry.prompt,
    feedback: review.step.explanation,
  };
  const done = {
    ...practice,
    correct: true,
    stage: "return",
    position: 4,
    prompt: checkpoint.prompt,
    feedback: review.retry.explanation,
  };
  const solved = {
    ...practice,
    correct: true,
    stage: "solved",
    attemptNumber: 2,
    position: 1,
    prompt: checkpoint.prompt,
    original: "3",
    feedback: checkpoint.explanation,
  };
  const send = vi.fn();
  for (const result of [hinted, retry, done, solved, { ...practice, attemptNumber: 3 }])
    send.mockResolvedValueOnce(Response.json({ practice: result }));
  vi.stubGlobal("fetch", send);
  try {
    const view = render(await assignedPage());
    expect(mocks.session).toHaveBeenCalledWith("/curriculum/" + slug + "?assignment=" + assignment);
    expect(mocks.query).toHaveBeenCalledWith("lesson", {
      userId: "reader",
      slug,
      assignment,
      asOf: expect.any(Number),
    });
    expect(screen.getByText(/Period 2.*teacher can see/)).toBeVisible();
    expect(screen.getByText(/does not change your grade or mastery/)).toBeVisible();
    expect(screen.getByText(practice.prompt)).toBeVisible();
    expect(screen.getByText("This lesson")).toBeVisible();
    expect(screen.getByLabelText("Answer for this step")).toHaveValue("");
    expect(screen.getByText("Not correct.")).toBeVisible();
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    expect(screen.queryByText(review.retry.prompt)).toBeNull();
    check("9");
    await screen.findByText(review.step.hint);
    expect(screen.getByLabelText("Answer for this step")).toHaveFocus();
    expect(screen.getByText("Not correct.")).toBeVisible();
    check("11");
    await screen.findByText(review.retry.prompt);
    expect(screen.getByText(review.step.explanation)).toBeVisible();
    expect(screen.getByLabelText("Answer for this problem")).toHaveValue("");
    expect(screen.getByText("Correct.")).toBeVisible();
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    check("2");
    await screen.findByText(/Try the checkpoint again/);
    expect(screen.getByLabelText("Your answer")).toHaveFocus();
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    expect(screen.getByLabelText("Your answer")).toHaveProperty("selectionStart", 0);
    expectFollowUpResult(true);
    expect(screen.queryByText("Your saved answer")).toBeNull();
    view.unmount();
    savedLesson(done);
    const restored = render(await assignedPage());
    expectFollowUpResult(true);
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    check("3");
    await screen.findByText(checkpoint.explanation);
    expect(screen.getByText("Correct.")).toBeVisible();
    expect(screen.getByText("Your saved answer")).toBeVisible();
    expect(screen.getByRole("definition")).toHaveTextContent(/^3$/);
    restored.unmount();
    savedLesson(solved);
    render(await assignedPage());
    expect(screen.getByText("Correct.")).toBeVisible();
    expect(screen.queryByLabelText("Your answer")).toBeNull();
    expect(screen.getByRole("definition")).toHaveTextContent(/^3$/);
    fireEvent.click(screen.getByRole("button", { name: "Practice again" }));
    expect(screen.queryByText("Your saved answer")).toBeNull();
    expect(screen.getByLabelText("Your answer")).toHaveFocus();
    expect(screen.getByLabelText("Your answer")).toHaveValue("");
    expect(screen.queryByText(checkpoint.explanation)).toBeNull();
    expect(screen.queryByText("Correct.")).toBeNull();
    check("4");
    await screen.findByText(practice.prompt);
    expect(send.mock.calls.map(([, options]) => JSON.parse(options.body))).toEqual([
      {
        slug,
        assignment,
        stage: "step",
        answer: "9",
        prompt: practice.prompt,
        attemptNumber: 1,
        position: 1,
      },
      {
        slug,
        assignment,
        stage: "step",
        answer: "11",
        prompt: practice.prompt,
        attemptNumber: 1,
        position: 2,
      },
      {
        slug,
        assignment,
        stage: "retry",
        answer: "2",
        prompt: review.retry.prompt,
        attemptNumber: 1,
        position: 3,
      },
      {
        slug,
        assignment,
        stage: "checkpoint",
        answer: "3",
        prompt: checkpoint.prompt,
        attemptNumber: 1,
        position: 4,
      },
      {
        slug,
        assignment,
        stage: "checkpoint",
        answer: "4",
        prompt: checkpoint.prompt,
        attemptNumber: 2,
        position: 1,
      },
    ]);
  } finally {
    vi.unstubAllGlobals();
  }
});
it("restores the original response and permits a direct retry from a saved practice step", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint, review } = items[slug];
  savedLesson({
    ...practice,
    stage: "return",
    position: 5,
    feedback: "Worked step. " + review.retry.explanation,
  });
  const view = render(await assignedPage());
  expect(screen.getByText(/Try the checkpoint again/)).toHaveTextContent("Worked step.");
  expectFollowUpResult(false);
  expect(screen.getByLabelText("Your answer")).toHaveValue("4");
  view.unmount();
  savedLesson({
    ...practice,
    attemptNumber: 2,
    stage: "retry",
    position: 3,
    feedback: review.retry.hint,
    prompt: review.retry.prompt,
  });
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Reload the lesson." }, { status: 409 }));
  vi.stubGlobal("fetch", send);
  try {
    render(await assignedPage());
    expect(screen.getByText(review.retry.hint)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Try the follow-up problem" })).toBeVisible();
    expect(screen.getByText("Not correct.")).toBeVisible();
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Return to checkpoint" }));
    expect(screen.getByText(checkpoint.prompt)).toBeVisible();
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    expect(screen.getByLabelText("Your answer")).toHaveFocus();
    expect(send).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Your answer")).toHaveProperty("selectionStart", 0);
    check("3");
    await screen.findByText(/Reload/);
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    expect(screen.getByLabelText("Your answer")).toHaveValue("3");
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
      slug,
      assignment,
      attemptNumber: 2,
      position: 3,
      stage: "checkpoint",
      answer: "3",
      prompt: checkpoint.prompt,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
it.each(["checkpoint", "step"] as const)(
  "keeps the %s answer until the student retries after sign-in",
  async (stage) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const { checkpoint, review } = items[slug];
    const current =
      stage === "step"
        ? practice
        : {
            className: practice.className,
            stage,
            original: "",
            prompt: checkpoint.prompt,
            feedback: "",
            position: 0,
            attemptNumber: 0,
          };
    const next =
      stage === "step" ? { ...practice, position: 2, feedback: review.step.hint } : practice;
    savedLesson(current);
    const send = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: "Unauthorized" }, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ practice: next }));
    vi.stubGlobal("fetch", send);
    try {
      render(await assignedPage());
      check("4");
      const login = await screen.findByRole("link", { name: "Sign in again" });
      expect(login).toHaveAttribute("href", "/auth/login");
      expect(login).toHaveAttribute("target", "_blank");
      expect(login).toHaveAttribute("rel", "noreferrer");
      const status = screen.getByRole("status");
      expect(status).toHaveTextContent("Your answer was not saved.");
      expect(status).toHaveTextContent(/same account.*Check answer/);
      expect(status).not.toHaveTextContent(/Unauthorized|Not correct/);
      expect(screen.getByText(current.prompt)).toBeVisible();
      expect(screen.getByRole("textbox")).toHaveValue("4");
      expect(send).toHaveBeenCalledTimes(1);
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      await screen.findByText(next.feedback);
      expect(login).not.toBeInTheDocument();
      expect(send).toHaveBeenCalledTimes(2);
      const [first, second] = send.mock.calls;
      expect(second[1].signal).not.toBe(first[1].signal);
      expect(second).toEqual([first[0], { ...first[1], signal: expect.any(AbortSignal) }]);
      const request = send.mock.calls[1][1];
      expect(new Headers(request.headers).get("x-lesson-user")).toBe("reader");
      expect(JSON.parse(request.body)).toMatchObject({
        stage,
        assignment,
        answer: "4",
        position: current.position,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  },
);
it("clears a previous verdict for an invalid answer without losing the active step", async () => {
  savedLesson(practice);
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValueOnce(Response.json({ error: "Enter a number." }, { status: 400 })),
  );
  try {
    render(await assignedPage());
    expect(screen.getByText("Not correct.")).toBeVisible();
    check("1/0");
    await screen.findByText("Enter a number.");
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    expect(screen.getByText(practice.prompt)).toBeVisible();
    expect(screen.getByLabelText("Answer for this step")).toHaveValue("1/0");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("saves private answers without attaching an assignment", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint } = items[slug];
  savedLesson({
    stage: "checkpoint",
    original: "",
    prompt: checkpoint.prompt,
    feedback: "",
    position: 0,
    attemptNumber: 0,
  });
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ practice: { ...practice, className: undefined } }));
  vi.stubGlobal("fetch", send);
  try {
    render(await page());
    expect(screen.getByText(/Only you can see your saved answers/)).toBeVisible();
    expect(screen.queryByText(/^(Not correct|Correct)\.$/)).toBeNull();
    check("4");
    await screen.findByText(practice.prompt);
    expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
      slug,
      position: 0,
      attemptNumber: 0,
      stage: "checkpoint",
      prompt: checkpoint.prompt,
      answer: "4",
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
it("refuses to fall back to personal practice when an assignment is unavailable or invalid", async () => {
  for (const value of ["", "a&b", ["a", "b"], "x".repeat(101)])
    await expect(assignedPage(value)).rejects.toThrow("not found");
  expect(mocks.query).not.toHaveBeenCalled();
  for (const saved of [undefined, { ...practice, className: undefined }]) {
    savedLesson(saved);
    await expect(assignedPage()).rejects.toThrow("not found");
  }
  savedLesson(practice, true);
  await expect(assignedPage()).rejects.toThrow("not found");
  mocks.session.mockResolvedValue({ role: "teacher", sub: "reader" });
  await expect(assignedPage()).rejects.toThrow("not found");
});
it("does not send saved student data in the teacher preview", async () => {
  mocks.session.mockResolvedValueOnce({ role: "teacher", sub: "reader" });
  savedLesson(practice, true);
  const send = vi.fn().mockResolvedValueOnce(
    Response.json({
      correct: false,
      feedback: "Preview",
      next: { stage: "step", prompt: "Step", source: "This lesson" },
    }),
  );
  vi.stubGlobal("fetch", send);
  try {
    render(await page());
    expect(screen.getByText(/preview.*does not save/i)).toBeVisible();
    expect(screen.queryByText(practice.prompt)).toBeNull();
    check("4");
    await screen.findByText("Step");
    expect(screen.getByLabelText("Answer for this step")).toBeVisible();
    expect(screen.getByText("Not correct.")).toBeVisible();
    expect(document.getElementById("checkpoint-question")).toBeNull();
    const request = JSON.parse(send.mock.calls[0][1].body);
    expect(request).not.toHaveProperty("position");
    expect(request).not.toHaveProperty("attemptNumber");
    expect(request).not.toHaveProperty("assignment");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("offers separate checks for the three methods in Lesson 5.2 only on the matching edition", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const slug = "module-5-lesson-2";
  for (const version of [1, 2]) {
    mocks.query.mockResolvedValueOnce({
      title: items[slug].title,
      version,
      staff: false,
      phases: [],
      standards: [],
    });
    const view = render(await Lesson({ params: Promise.resolve({ slug }) }));
    const checks = screen.queryByRole("region", { name: "Optional practice" });
    if (version === 1) {
      expect(screen.getByRole("link", { name: "Optional practice" })).toHaveAttribute(
        "href",
        "#optional-practice",
      );
      expect(checks?.querySelectorAll("summary")).toHaveLength(3);
      expect(checks?.querySelectorAll('a[href="#practice"]')).toHaveLength(3);
      expect(checks).not.toHaveTextContent(items[slug].paper.solution);
    } else expect(checks).toBeNull();
    view.unmount();
  }
});

it("offers a closed practice preview only in the teacher view of Lesson 1.1", async () => {
  const slug = "module-1-lesson-1";
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const data = { title: items[slug].title, version: 1, phases: [], standards: [] };
  const show = async (role: string, staff: boolean) => {
    mocks.session.mockResolvedValueOnce({ role, sub: "reader" });
    mocks.query.mockResolvedValueOnce({ ...data, staff });
    return render(await Lesson({ params: Promise.resolve({ slug }) }));
  };
  for (const [role, staff] of [
    ["student", false],
    ["student", true],
    ["teacher", false],
  ] as const) {
    const view = await show(role, staff);
    expect(screen.queryByText("Preview Lesson 1.1 practice")).toBeNull();
    view.unmount();
  }
  await show("teacher", true);
  const summary = screen.getByText("Preview Lesson 1.1 practice");
  const details = summary.closest("details")!;
  expect(summary.tagName).toBe("SUMMARY");
  expect(details).not.toHaveAttribute("open");
  const preview = within(details);
  expect(details.textContent).not.toMatch(/Skill review|Practice review|draft/i);
  for (const [mode, phrase] of [
    ["Worked", "the sum of 16 and 17, divided by 12"],
    ["Guided", "the sum of 9 and 11, divided by 10"],
    ["Independent", "the product of 17 and the difference between 25 and 7"],
  ]) {
    const item = preview.getByText(mode).closest("li")!;
    expect(item).toHaveTextContent(`Write a numerical expression for “${phrase}”`);
  }
  expect(details).toHaveTextContent(/group/i);
  expect(details).toHaveTextContent(/new expression/i);
  expect(details.textContent).not.toMatch(/\{\{blank|16\s*\+\s*17|25\s*[-−]\s*7/);
});

it.each([
  ["1.4", "2", "−3x − 12", "−15", "8", "−4t + 10", "2a + 18"],
  ["1.4", "2", "−13x + 12", "−14p", "3a", "−16t − 10", "2a + 18"],
  ["4.5", "1", "−10", "3", "−4", "8", "−2.5"],
  ["4.5", "1", "5", "7", "−9", "−4", "−2.5"],
  ["5.5", "1", "5", "4", "−6", "−7", "5"],
  ["6.4", "4", "All real numbers", "−1", "No", "No solution", "All real numbers, then no solution"],
] as const)(
  "returns to the lesson after checking a missing prerequisite in %s",
  async (id, n, ...choices) => {
    const { default: items } = await import("../../curriculum/lesson-practice.json");
    const slug = ("module-" + id.replace(".", "-lesson-")) as keyof typeof items;
    mocks.query.mockResolvedValueOnce({
      title: items[slug].title,
      version: 1,
      staff: false,
      phases: [],
      standards: [],
    });
    render(await Lesson({ params: Promise.resolve({ slug }) }));
    const summary = document.getElementById("optional-practice-" + n);
    expect(summary).toBeInTheDocument();
    fireEvent.click(summary!);
    const panel = within(summary!.closest("details")!);
    const next = [
      "Check an earlier step",
      "Try the step again",
      "Try a new problem",
      "Check the method on a fresh problem",
    ];
    choices.forEach((choice, index) => {
      fireEvent.click(panel.getByRole("radio", { name: choice }));
      fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
      if (index < next.length) fireEvent.click(panel.getByRole("button", { name: next[index] }));
    });
    expect(panel.getByText("Correct.")).toBeVisible();
    expect(panel.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
      "href",
      "#practice",
    );
  },
);
