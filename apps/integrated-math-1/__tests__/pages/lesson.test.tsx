import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Lesson from "@/app/curriculum/[slug]/page";
import Login from "@/app/auth/login/page";
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  query: vi.fn(),
  push: vi.fn(),
  signIn: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireServerSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getPublishedLesson: "lesson" } },
  fetchInternalQuery: mocks.query,
}));
vi.mock("@/components/auth/AuthProvider", () => ({ useAuth: () => ({ signIn: mocks.signIn }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mocks.push }),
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
    expect(mocks.query).toHaveBeenCalledWith("lesson", { userId: "reader", slug });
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
  ["//other.example/path", "/student/dashboard"],
  ["/curriculum/../admin", "/student/dashboard"],
])(
  "returns to a specific lesson after sign-in only for an exact lesson path %s",
  async (redirect, expected) => {
    window.history.replaceState(null, "", "/auth/login?redirect=" + encodeURIComponent(redirect));
    const { container } = render(<Login />);
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith(expected));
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
        for (const text of [
          item.paper.solution,
          item.paper.criteria,
          item.review.teacher,
          item.review.source,
          item.checkpoint.explanation,
        ])
          expect(screen.getByText(text)).toBeVisible();
      } else {
        for (const text of [
          item.paper.solution,
          item.paper.criteria,
          item.review.teacher,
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
it("checks the contributing step, tries a fresh question and returns to the original response", async () => {
  const { default: items } = await import("../../curriculum/lesson-practice.json");
  const { checkpoint, review } = items[slug];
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
    render(await page());
    const submit = (value: string) => {
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    };
    submit("4");
    await screen.findByText(/Could not check/);
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    submit("4");
    await screen.findByText(review.step.prompt);
    expect(screen.getByText("This lesson")).toBeVisible();
    expect(screen.queryByText(review.retry.prompt)).toBeNull();
    submit("222");
    await screen.findByText(review.step.hint);
    submit(String(review.step.answer));
    await screen.findByText(review.retry.prompt);
    expect(screen.getByText(review.step.explanation)).toBeVisible();
    submit(String(review.retry.answer));
    await screen.findByText(/Try the checkpoint again/);
    expect(screen.getByLabelText("Your answer")).toHaveFocus();
    expect(screen.getByLabelText("Your answer")).toHaveValue("4");
    submit(String(checkpoint.answer));
    expect(await screen.findByText(checkpoint.explanation)).toBeVisible();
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
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      await screen.findByText(message);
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
