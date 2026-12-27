import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import StudentDashboard from "@/app/student/dashboard/page";
import LessonPage from "@/app/student/lessons/[slug]/page";

const { query, guard, refresh } = vi.hoisted(() => ({
  query: vi.fn(),
  refresh: vi.fn(),
  guard: vi.fn(async () => ({ sub: "student" })),
}));
vi.mock("@/app/student/dashboard/actions", () => ({ joinClass: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: guard,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { student: { getDashboardData: "dashboard" }, learning: { getLesson: "getLesson" } },
}));

beforeEach(() => {
  query.mockReset();
});
it.each([
  ["module-1-lesson-2", 1],
  ["module-4-lesson-3", 1],
  ["module-9-lesson-4", 1],
  ["module-9-lesson-5", 2],
  ["module-9-lesson-1", 1],
  ["module-9-lesson-3", 0],
] as const)("offers the matching checks for %s", async (slug, count) => {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    return;
  }
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  const link = region!.querySelector("a")!;
  expect(document.querySelector(link.hash)).toBeTruthy();
});
it("clears the graphing answer when the student opens the algebra lesson", async () => {
  const lesson = async (slug: string) => {
    query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
    return LessonPage({ params: Promise.resolve({ slug }) });
  };
  const view = render(await lesson("module-9-lesson-4"));
  expect(screen.queryByText("Solve a system by substitution")).toBeNull();
  fireEvent.click(screen.getByText("Find the intersection of two lines"));
  const radio = screen.getAllByRole("radio").at(-1)!;
  fireEvent.click(radio);
  expect(radio).toBeChecked();
  view.rerender(await lesson("module-9-lesson-5"));
  expect(screen.getByText("Solve a system by substitution")).toBeVisible();
  expect(view.container.querySelector("input:checked")).toBeNull();
});
it.each(["signed equations", "multipliers"])(
  "reviews %s and returns to elimination without saving a grade",
  async (method) => {
    const slug = "module-9-lesson-5";
    query.mockResolvedValueOnce({ title: "Systems", slug, phases: [] });
    const send = vi.spyOn(globalThis, "fetch");
    try {
      render(await LessonPage({ params: Promise.resolve({ slug }) }));
      const summary = screen.getByText("Solve a system by elimination");
      fireEvent.click(summary);
      const practice = within(summary.closest("details")!);
      const click = (name: string) => fireEvent.click(practice.getByRole("button", { name }));
      const answer = (name: string) => {
        fireEvent.click(practice.getByRole("radio", { name }));
        click("Check answer");
      };
      if (method === "signed equations") {
        click("Practice an earlier step first");
        expect(practice.getByText("Integrated Math 1, Lessons 7.3 and 7.4")).toBeVisible();
        answer("8x = 28");
        click("Try the step again");
        answer("−11x = 44");
      } else {
        answer("2 and 3. (1, 2)");
        click("Check an earlier step");
        expect(
          practice.getByText("Integrated Math 1, Lesson 7.4, choosing multipliers"),
        ).toBeVisible();
        answer("3 and 5");
        click("Try the step again");
        answer("7 and 4");
        expect(practice.getByText("Review the problem")).toBeVisible();
      }
      click("Try a new problem");
      answer("2 and 3. (−1, 2)");
      expect(practice.getByText("Correct.")).toBeVisible();
      expect(practice.getByText(/Subtract the second equation/)).toBeVisible();
      expect(send).not.toHaveBeenCalled();
    } finally {
      send.mockRestore();
    }
  },
);

async function openPractice(slug: string, name: string) {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const summary = screen.getByText(name);
  fireEvent.click(summary);
  const practice = within(summary.closest("details")!);
  const click = (label: string) => fireEvent.click(practice.getByRole("button", { name: label }));
  const answer = (label: string) => {
    fireEvent.click(practice.getByRole("radio", { name: label }));
    click("Check answer");
  };
  return { practice, click, answer };
}

it.each([
  [
    "module-9-lesson-5",
    "Solve a system by elimination",
    "2 and 3. (2, 1)",
    "5 and 3",
    "2 and 3. (−1, 2)",
  ],
  [
    "module-11-lesson-6",
    "Factor a quadratic trinomial by grouping",
    "(3x + 1)(2x + 3)",
    "−28",
    "(3x − 5)(2x − 1)",
  ],
  [
    "module-12-lesson-5",
    "Add the same constant on both sides",
    "−9 and 1",
    "(x + 6)²",
    "−18 and 2",
    "(y + 5)²",
  ],
  [
    "module-12-lesson-9",
    "Choose a sum or a difference for a model",
    "7n + 30",
    "3x − 5",
    "11n − 28",
    "3x² − 4x + 12",
  ],
])(
  "checks the operation behind a wrong choice in %s and returns to the target",
  async (slug, name, wrong, step, target, retry?: string) => {
    const { practice, click, answer } = await openPractice(slug, name);
    answer(wrong);
    click("Check an earlier step");
    answer(step);
    if (retry) {
      click("Try the step again");
      answer(retry);
      expect(practice.getByText("Correct.")).toBeVisible();
    }
    click("Try a new problem");
    answer(target);
    expect(practice.getByText("Correct.")).toBeVisible();
    expect(practice.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
      "href",
      "#lesson-work",
    );
  },
);

it("switches from balancing both sides to checking the sign after a new error in Lesson 12.5", async () => {
  const { practice, click, answer } = await openPractice(
    "module-12-lesson-5",
    "Add the same constant on both sides",
  );
  answer("1 and 7");
  click("Check an earlier step");
  answer("25");
  click("Try a new problem");
  answer("−2 and 18");
  click("Check an earlier step");
  answer("(x − 6)²");
  click("Check the method on a fresh problem");
  answer("2 and 12");
  expect(practice.getByText("Correct.")).toBeVisible();
});

it("keeps supplementary work behind lesson access", async () => {
  query.mockResolvedValueOnce(null);
  await expect(
    LessonPage({ params: Promise.resolve({ slug: "module-9-lesson-4" }) }),
  ).rejects.toThrow("No lesson");
});

const shared = {
  id: "lesson",
  slug: "module-9-lesson-4",
  title: "Systems",
  unitNumber: 9,
  orderIndex: 4,
  total: 1,
  phases: [
    {
      id: "phase",
      number: 1,
      title: "Test",
      unlocked: true,
      completed: false,
      sections: [
        {
          kind: "question",
          id: "question",
          prompt: "Find x.",
          answerType: "numeric",
          choices: [],
          hint: "",
        },
      ],
    },
  ],
};
const first = {
  ...shared,
  classId: "early",
  className: "Morning",
  assignmentId: "first",
  completed: 1,
};
const second = {
  ...shared,
  classId: "late",
  className: "Afternoon",
  assignmentId: "second",
  completed: 0,
};
const params = Promise.resolve({ slug: shared.slug });
it("shows the current task before the worksheet and checks, with a return link to the work", async () => {
  query.mockResolvedValueOnce(second);
  render(await LessonPage({ params }));
  const work = screen.getByRole("button", { name: "Complete this phase" });
  const worksheet = screen.getByRole("link", { name: /original worksheet/ });
  const optional = screen.getByRole("region", { name: "Optional practice" });
  expect(work.compareDocumentPosition(worksheet)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(work.compareDocumentPosition(optional)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(worksheet).toHaveAttribute("href", "/curriculum/worksheets/Int2_0904_practice.pdf");
  expect(worksheet).toHaveAttribute("target", "_blank");
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveClass("underline");
  expect(worksheet).toHaveClass("underline");
  const start = document.getElementById("lesson-work");
  expect(start).toHaveAttribute("tabindex", "-1");
  expect(start).toContainElement(work);
  fireEvent.click(within(optional).getByText("Find the intersection of two lines"));
  expect(within(optional).getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
    "href",
    "#lesson-work",
  );
});
it("resumes the open phase and lists locked phase titles once after the action", async () => {
  const current = shared.phases[0];
  const locked = {
    ...current,
    unlocked: false,
    sections: [{ kind: "text", markdown: "Hidden text" }],
  };
  query.mockResolvedValueOnce({
    ...first,
    phases: [
      { ...current, completed: true, title: "Explore", sections: [], id: "past" },
      { ...current, number: 2 },
      { ...locked, title: "Practice", id: "next", number: 3 },
      { ...locked, title: "Reflect", id: "last", number: 4 },
    ],
  });
  render(await LessonPage({ params }));
  expect(screen.getByText("1. Explore — Complete")).toBeVisible();
  expect(screen.getByRole("heading", { name: "2. Test" })).toBeVisible();
  const action = screen.getByRole("button", { name: "Complete this phase" });
  const list = screen.getByRole("list", { name: "Locked phases" });
  expect(action.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(
    within(list)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["3. Practice", "4. Reflect"]);
  expect(screen.getByText("Complete the current phase to unlock the next phase.")).toBeVisible();
  expect(
    screen.queryByText(/Complete the previous phase first|Hidden text|Lesson complete/),
  ).toBeNull();
  expect(screen.queryByRole("link", { name: /Next lesson/ })).toBeNull();
  expect(query).toHaveBeenCalledTimes(1);
});
const finished = { ...first, phases: [{ ...shared.phases[0], completed: true, sections: [] }] };
const later = {
  ...first,
  slug: "module-10-lesson-2",
  orderIndex: 2,
  unitNumber: 10,
  title: "Radicals",
  assignmentId: "later",
  completed: 1,
  total: 3,
};
it("focuses the completion message only after a successful final phase refresh", async () => {
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ success: true }));
  try {
    query
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(finished)
      .mockResolvedValueOnce([first, later]);
    const view = render(await LessonPage({ params }));
    fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    expect(screen.queryByText("Lesson complete.")).toBeNull();
    view.rerender(await LessonPage({ params }));
    expect(screen.getByText("Lesson complete.")).toHaveFocus();
  } finally {
    send.mockRestore();
  }
});
it("keeps a completed lesson open when the next assignment lookup fails", async () => {
  query.mockResolvedValueOnce(finished).mockRejectedValueOnce(new Error("Dashboard unavailable"));
  render(await LessonPage({ params }));
  expect(screen.getByText("Lesson complete.")).toBeVisible();
  expect(screen.queryByRole("link", { name: /Next lesson/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Back to My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});
it("keeps a failure to load the current assignment visible", async () => {
  query.mockRejectedValueOnce(new Error("Lesson unavailable"));
  await expect(LessonPage({ params })).rejects.toThrow("Lesson unavailable");
  expect(query).toHaveBeenCalledTimes(1);
});
it("uses the resolved assignment to continue in the same class after completion", async () => {
  query
    .mockResolvedValueOnce(finished)
    .mockResolvedValueOnce([
      { ...later, assignmentId: "earlier", unitNumber: 1 },
      first,
      { ...later, classId: "different", assignmentId: "elsewhere" },
      { ...later, assignmentId: "done", completed: 3 },
      later,
    ]);
  render(await LessonPage({ params }));
  expect(query).toHaveBeenLastCalledWith("dashboard", {
    userId: "student",
    now: expect.any(Number),
  });
  expect(screen.getByText("Lesson complete.")).toBeVisible();
  expect(screen.getByText("Lesson complete.")).not.toHaveFocus();
  const next = screen.getByRole("link", { name: /Next lesson.*Radicals/ });
  expect(next).toHaveAttribute("href", "/student/lessons/module-10-lesson-2?assignmentId=later");
  expect(next).toHaveClass("underline");
  expect(screen.getByRole("link", { name: "Back to My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});
it.each([
  [first],
  [later],
  [first, { ...later, classId: "different" }],
  [{ ...first, completed: 0 }, later],
])("shows only the return link if no valid later assignment exists (%#)", async (...rows) => {
  query.mockResolvedValueOnce(finished).mockResolvedValueOnce(rows);
  render(await LessonPage({ params }));
  expect(screen.queryByRole("link", { name: /Next lesson/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Back to My lessons" })).toHaveClass("underline");
});
it("never treats missing work as completion", async () => {
  query.mockResolvedValueOnce({ ...first, phases: [] });
  render(await LessonPage({ params }));
  expect(screen.queryByText("Lesson complete.")).toBeNull();
  expect(screen.queryByRole("link", { name: /Next lesson/ })).toBeNull();
  expect(query).toHaveBeenCalledTimes(1);
});
it.each([false, true])("links to practice with assigned lessons %s", async (assigned) => {
  query.mockResolvedValueOnce(assigned ? [first] : []);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: "Practice" })).toHaveAttribute(
    "href",
    "/student/practice",
  );
});
it("distinguishes the two assignments and continues the unfinished class", async () => {
  query.mockResolvedValueOnce([first, second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  expect(query).toHaveBeenLastCalledWith("dashboard", {
    userId: "student",
    now: expect.any(Number),
  });
  expect(
    within(screen.getByRole("list"))
      .getAllByRole("link")
      .every((link) => link.classList.contains("underline")),
  ).toBe(true);
  for (const row of [first, second]) {
    const links = screen.getAllByRole("link", { name: new RegExp(row.className) });
    expect(links).toHaveLength(row.completed ? 1 : 2);
    for (const link of links)
      expect(link).toHaveAttribute(
        "href",
        "/student/lessons/" + row.slug + "?assignmentId=" + row.assignmentId,
      );
    expect(screen.getByRole("progressbar", { name: new RegExp(row.className) })).toHaveAttribute(
      "value",
      String(row.completed),
    );
  }
});
it("resumes a later assignment before untouched work without reordering the lesson list", async () => {
  const proof = {
    ...second,
    id: "proof",
    assignmentId: "in-progress",
    slug: "module-1-lesson-5",
    title: "Indirect Proof",
    unitNumber: 1,
    orderIndex: 5,
    completed: 9,
    total: 10,
  };
  const earlier = {
    ...proof,
    id: "bisectors",
    assignmentId: "untouched",
    slug: "module-1-lesson-1",
    title: "Perpendicular Bisectors",
    orderIndex: 1,
    completed: 0,
  };
  const done = {
    ...proof,
    classId: "early",
    className: "Morning",
    assignmentId: "done",
    completed: 10,
  };
  query.mockResolvedValueOnce([earlier, done, proof]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: /Continue Afternoon.*Indirect Proof/ })).toHaveAttribute(
    "href",
    "/student/lessons/module-1-lesson-5?assignmentId=in-progress",
  );
  const links = within(screen.getByRole("list")).getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href")?.split("=")[1])).toEqual([
    "untouched",
    "done",
    "in-progress",
  ]);
});
it("puts the unfinished lesson and list before the closed class form", async () => {
  query.mockResolvedValueOnce([first, second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  const resume = screen.getByRole("link", { name: /Continue Afternoon/ });
  expect(screen.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
  expect(screen.getAllByRole("link").slice(0, 2)).toEqual([
    resume,
    screen.getByRole("link", { name: "Practice" }),
  ]);
  const list = screen.getByRole("list");
  const summary = screen.getByText("Join another class");
  const code = screen.getByLabelText("Class code");
  expect(resume.compareDocumentPosition(list)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(list.compareDocumentPosition(summary)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(code).not.toBeVisible();
  fireEvent.click(summary);
  expect(code).toBeVisible();
  expect(code).toBeRequired();
  expect(screen.getByRole("button", { name: "Join class" })).toBeEnabled();
});
it.each([undefined, "joined"])(
  "keeps class access visible with no lessons (join=%s)",
  async (join) => {
    query.mockResolvedValueOnce([]);
    render(await StudentDashboard({ searchParams: Promise.resolve({ join }) }));
    expect(screen.getByRole("textbox", { name: "Class code" })).toBeVisible();
    expect(screen.getByText(/No lessons are available yet/)).toBeVisible();
    expect(screen.queryByRole("link", { name: /Continue/ })).toBeNull();
    if (join) expect(screen.getByRole("status")).toBeVisible();
  },
);
it("confirms enrollment even when the class form is closed and all work is complete", async () => {
  query.mockResolvedValueOnce([first]);
  render(await StudentDashboard({ searchParams: Promise.resolve({ join: "joined" }) }));
  expect(screen.getByRole("status")).toBeVisible();
  expect(screen.getByLabelText("Class code")).not.toBeVisible();
  expect(screen.queryByRole("link", { name: /Continue/ })).toBeNull();
});
it.each(["invalid_class", "enrollment_closed", "unavailable"])(
  "shows the message and opens the class form after %s",
  async (join) => {
    query.mockResolvedValueOnce([second]);
    render(await StudentDashboard({ searchParams: Promise.resolve({ join }) }));
    expect(screen.getByRole("alert")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Class code" })).toBeVisible();
  },
);
it.each([0, 5, 10])("styles the native progress bar for %i of 10 phases", async (completed) => {
  query.mockResolvedValueOnce([{ ...first, total: 10, completed }]);
  render(await StudentDashboard({ searchParams: Promise.resolve({}) }));
  const bar = screen.getByRole("progressbar", { name: "Morning · Systems progress" });
  expect(bar).toHaveProperty("position", completed / 10);
  expect(bar).toHaveClass(
    "appearance-none",
    "bg-muted",
    "[&::-webkit-progress-bar]:bg-transparent",
    "[&::-webkit-progress-value]:bg-primary",
    "[&::-moz-progress-bar]:bg-primary",
  );
  expect(screen.getByText(`${completed} of 10 phases complete`)).toBeVisible();
});
it("preserves the selected class at sign in and clears drafts when the class changes", async () => {
  const open = async (row: typeof first) => {
    query.mockResolvedValueOnce(row);
    return LessonPage({
      params,
      searchParams: Promise.resolve({ assignmentId: row.assignmentId }),
    });
  };
  const view = render(await open(first));
  expect(guard).toHaveBeenLastCalledWith("/student/lessons/" + first.slug + "?assignmentId=first");
  expect(query).toHaveBeenLastCalledWith("getLesson", {
    userId: "student",
    slug: first.slug,
    assignmentId: "first",
  });
  expect(screen.getByText(/Morning/)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "12" } });
  fireEvent.click(screen.getByText("Find the intersection of two lines"));
  fireEvent.click(screen.getAllByRole("radio").at(-1)!);
  view.rerender(await open(second));
  expect(screen.getByText(/Afternoon/)).toBeVisible();
  expect(view.container.querySelector("input:checked")).toBeNull();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
});
it("keeps the resolved assignment on completion from an older lesson link", async () => {
  query.mockResolvedValueOnce(second);
  const send = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ error: "Test response" }, { status: 409 }));
  try {
    render(await LessonPage({ params }));
    expect(query).toHaveBeenLastCalledWith("getLesson", { userId: "student", slug: shared.slug });
    fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
    expect(await screen.findByText("Test response")).toBeVisible();
    expect(new Headers(send.mock.calls[0][1]?.headers).get("x-lesson-user")).toBe("student");
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toEqual({
      operation: "complete",
      phaseId: "phase",
      assignmentId: "second",
    });
  } finally {
    send.mockRestore();
  }
});
it("does not resolve an invalid or repeated assignment as an older link", async () => {
  query.mockClear();
  for (const assignmentId of ["", "a&other", "a".repeat(101), ["first", "second"]]) {
    await expect(
      LessonPage({ params, searchParams: Promise.resolve({ assignmentId }) }),
    ).rejects.toThrow("No lesson");
  }
  expect(query).not.toHaveBeenCalled();
});
it("directs a student with an unavailable lesson link to select a class", async () => {
  const { default: ChooseAssignment } = await import("@/app/student/lessons/[slug]/not-found");
  render(<ChooseAssignment />);
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveClass("underline");
  expect(screen.getByText(/choose your class/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "My lessons" })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});

it("keeps the short code field open when the student must wait", async () => {
  query.mockResolvedValueOnce([second]);
  render(await StudentDashboard({ searchParams: Promise.resolve({ join: "limited" }) }));
  expect(screen.getByRole("textbox", { name: "Class code" })).toHaveAttribute("minlength", "8");
  expect(screen.getByRole("alert")).toHaveTextContent(/Wait one minute/);
});

it.each([
  ["module-13-lesson-1", /Problem 11.*possible sine value/],
  ["module-13-lesson-2", /Problem 9.*30°.*Problem 23.*90°/],
] as const)("shows the corrected directions beside the original PDF for %s", async (slug, text) => {
  query.mockResolvedValueOnce({ title: "Lesson", slug, phases: [] });
  render(await LessonPage({ params: Promise.resolve({ slug }) }));
  const link = screen.getByRole("link", { name: /original worksheet/ });
  expect(link.parentElement).toHaveTextContent(text);
});

it.each([
  [
    "module-10-lesson-4",
    "Convert between radicals and rational powers",
    "⁵√(x⁶), x ≥ 0",
    "3/5",
    "√(p⁹)",
    "t^(3/5), t ≥ 0",
    "v ≥ 0",
    "1/√(x⁷), x > 0",
  ],
  [
    "module-12-lesson-6",
    "Use the discriminant to count real roots",
    "76, two",
    "57",
    "41",
    "0, two",
    "No real roots",
    "13, two",
  ],
])(
  "checks a new error separately and returns to the lesson in %s",
  async (slug, name, wrong, miss, retry, other, step, confirmation) => {
    const { practice, click, answer } = await openPractice(slug, name);
    answer(wrong);
    click("Check an earlier step");
    answer(miss);
    click("Try the step again");
    answer(retry);
    click("Try a new problem");
    answer(other);
    click("Check an earlier step");
    answer(step);
    click("Check the method on a fresh problem");
    answer(confirmation);
    expect(practice.getByText("Correct.")).toBeVisible();
    expect(practice.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
      "href",
      "#lesson-work",
    );
  },
);
