import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LessonPage from "@/app/student/lessons/[topic]/page";

const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { getLesson: "getLesson" } },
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

const independent = {
  _id: "independent",
  title: "Independent Practice",
  canReviewRationalZeros: true,
  sections: [],
  responses: [],
};
const explore = {
  ...independent,
  _id: "explore",
  title: "Explore",
  canReviewRationalZeros: false,
};
const review = {
  _id: "latest",
  response: "My written answer",
  score: 1,
  maxScore: 4,
  rationalReview: "restrictions",
};

async function renderLesson(phases: object[] = [explore, independent], topic = "1.8") {
  mocks.query.mockResolvedValue({ title: "Rational Functions and Zeros", phases });
  return render(await LessonPage({ params: Promise.resolve({ topic }) }));
}

function answer(group: string, choice: string) {
  fireEvent.click(
    within(screen.getByRole("group", { name: group })).getByRole("radio", { name: choice }),
  );
}

function check() {
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
}

describe("Topic 1.8 rational zeros self-check", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.auth.mockResolvedValue({ sub: "profiles:direct-entry", role: "student" });
    vi.spyOn(globalThis, "fetch");
    vi.spyOn(Storage.prototype, "setItem");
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

  it("gives each radio label and action a full touch target in every round", async () => {
    await renderLesson();
    const selfCheck = within(screen.getByRole("region", { name: "Rational zeros self-check" }));
    const choices = selfCheck.getAllByRole("radio");
    expect(choices).toHaveLength(9);
    for (const choice of choices) {
      expect(choice.closest("label")).toHaveClass(
        "min-h-11",
        "border",
        "has-checked:border-current",
        "focus-within:outline-2",
      );
    }
    fireEvent.click(choices[0].closest("label")!);
    expect(choices[0]).toBeChecked();
    answer("Cancel common factors", "(x + 1)/(x + 4)");
    answer("Find valid zeros", "7");
    expect(selfCheck.getByRole("button", { name: "Check answers" })).toHaveClass(
      "btn-primary",
      "min-h-11",
    );
    check();
    const retry = selfCheck.getByRole("button", { name: "Try new questions" });
    expect(retry).toHaveClass("btn-primary", "min-h-11");
    fireEvent.click(retry);
    const reset = selfCheck.getByRole("button", { name: "Check all three steps" });
    expect(reset).toHaveClass("btn-secondary", "min-h-11");
    fireEvent.click(reset);
    expect(selfCheck.getAllByRole("radio")).toHaveLength(9);
    expect(selfCheck.getByRole("link", { name: "Continue to written work" })).toHaveClass(
      "min-h-11",
      "underline",
    );
  });

  it("lets a direct-entry student check all three steps and solve a new rational-zero problem", async () => {
    await renderLesson();
    expect(mocks.auth).toHaveBeenCalledWith("/student/lessons/1.8");
    expect(mocks.query).toHaveBeenCalledExactlyOnceWith("getLesson", {
      learnerId: "profiles:direct-entry",
      unit: 1,
      topic: 8,
    });
    expect(screen.getByRole("heading", { name: "Rational zeros self-check" })).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Teacher recommendation" })).toBeNull();
    expect(screen.getByText(/this check is optional/i)).toBeInTheDocument();
    check();
    expect(screen.getByRole("status")).toHaveTextContent("Select an answer for each question.");
    answer("Original restrictions", "−5 and 2");
    answer("Cancel common factors", "(x − 6)/(x + 4)");
    answer("Find valid zeros", "7");
    check();
    const returnButton = screen.getByRole("button", { name: "Try the return problem" });
    expect(returnButton).toHaveClass("btn-primary", "min-h-11");
    fireEvent.click(returnButton);

    expect(screen.getByRole("group", { name: "Original restrictions" })).toHaveFocus();
    expect(screen.getByText(/\(x² − 16\)\/\(x² − x − 12\)/)).toBeInTheDocument();
    answer("Original restrictions", "−3 and 4");
    answer("Cancel common factors", "(x + 4)/(x + 3)");
    answer("Find valid zeros", "−4");
    check();
    expect(screen.getByRole("status")).toHaveTextContent("Your return answers are correct.");
    const anchor = screen.getByRole("link", { name: "Continue to written work" });
    expect(document.getElementById(anchor.getAttribute("href")!.slice(1))).toHaveTextContent(
      "Lesson response",
    );
  });

  it.each([
    ["restrictions", "Original restrictions", "Keep the original restrictions"],
    ["cancellation", "Cancel common factors", "Reduce the expression"],
    ["zeros", "Find valid zeros", "Test which numerator zeros are valid"],
  ])(
    "shows the latest teacher recommendation for %s outside the response details",
    async (rationalReview, group, message) => {
      await renderLesson([
        {
          ...independent,
          responses: [
            { ...review, score: 0, rationalReview },
            { ...review, _id: "earlier", rationalReview: "cancellation", score: 2 },
          ],
        },
      ]);
      const recommendation = screen.getByRole("complementary", { name: "Teacher recommendation" });
      expect(recommendation).toHaveTextContent(message);
      expect(recommendation.closest("details")).toBeNull();
      const selfCheck = within(screen.getByRole("region", { name: "Rational zeros self-check" }));
      expect(selfCheck.getAllByRole("group")).toEqual([
        selfCheck.getByRole("group", { name: group }),
      ]);
      fireEvent.click(selfCheck.getByRole("button", { name: "Check all three steps" }));
      expect(selfCheck.getAllByRole("group")).toHaveLength(3);
    },
  );

  it("asks only for the reduced rule on the original domain in both cancellation questions", async () => {
    await renderLesson([
      { ...independent, responses: [{ ...review, rationalReview: "cancellation" }] },
    ]);
    const group = screen.getByRole("group", { name: "Cancel common factors" });
    expect(group).toHaveAccessibleDescription(
      "On the original domain, which rule remains for ((x + 1)(x − 6))/((x + 1)(x + 4))?",
    );
    answer("Cancel common factors", "(x + 1)/(x + 4)");
    check();
    fireEvent.click(screen.getByRole("button", { name: "Try a new question" }));
    expect(
      screen.getByRole("group", { name: "Cancel common factors" }),
    ).toHaveAccessibleDescription(
      "On the original domain, which rule remains for ((x − 3)(x + 8))/((x − 3)(x − 2))?",
    );
    answer("Cancel common factors", "(x + 8)/(x − 2)");
    check();
    expect(screen.getByRole("status")).toHaveTextContent("Your answers are correct.");
  });

  it("explains a wrong step, gives another question and then offers a fresh complete problem", async () => {
    await renderLesson([{ ...independent, responses: [review] }]);
    answer("Original restrictions", "2 only");
    check();
    expect(screen.getByRole("status")).toHaveTextContent(
      /set the original denominator equal to zero/i,
    );
    expect(screen.queryByRole("button", { name: "Try the return problem" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try a new question" }));
    expect(screen.getByRole("group", { name: "Original restrictions" })).toHaveFocus();
    answer("Original restrictions", "−7 and 4");
    check();
    fireEvent.click(screen.getByRole("button", { name: "Try the return problem" }));
    answer("Original restrictions", "−3 and 4");
    answer("Cancel common factors", "(x + 4)/(x + 3)");
    answer("Find valid zeros", "4");
    check();
    expect(screen.getByRole("status")).toHaveTextContent(/a zero must be in the original domain/i);
    fireEvent.click(screen.getByRole("button", { name: "Try another return problem" }));
    expect(screen.getByText(/\(x² − 9\)\/\(x² − 2x − 3\)/)).toBeInTheDocument();
    answer("Original restrictions", "−1 and 3");
    answer("Cancel common factors", "(x + 3)/(x + 1)");
    answer("Find valid zeros", "−3");
    check();
    expect(screen.getByRole("status")).toHaveTextContent("Your return answers are correct.");
  });

  it.each([
    { ...review, score: undefined },
    { ...review, score: 4 },
    { ...review, score: -1 },
    { ...review, score: 5 },
    { ...review, maxScore: Infinity },
    { ...review, maxScore: undefined },
    { ...review, rationalReview: "irrelevant" },
    { ...review, rationalReview: undefined },
  ])(
    "ignores an earlier recommendation when the latest response is ineligible (%j)",
    async (latest) => {
      await renderLesson([{ ...independent, responses: [latest, { ...review, _id: "earlier" }] }]);
      expect(screen.queryByRole("complementary", { name: "Teacher recommendation" })).toBeNull();
      const selfCheck = within(screen.getByRole("region", { name: "Rational zeros self-check" }));
      expect(selfCheck.getAllByRole("group")).toHaveLength(3);
    },
  );

  it("ignores a recommendation outside the flagged current phase", async () => {
    await renderLesson([{ ...explore, responses: [review] }]);
    expect(screen.queryByRole("heading", { name: "Rational zeros self-check" })).toBeNull();
    expect(screen.queryByRole("complementary", { name: "Teacher recommendation" })).toBeNull();
  });

  it("requires Topic 1.8 even when a phase flag is present", async () => {
    await renderLesson([{ ...independent, responses: [review] }], "1.9");
    expect(screen.queryByRole("heading", { name: "Rational zeros self-check" })).toBeNull();
  });
});

it.each(["chosen", "full", "new", "changed", "edition", "duplicate", "no choice"])(
  "checks the written suggestion against the latest matching work (%s)",
  async (change) => {
    const { writtenChecks } = await import("@/lib/written-checks");
    const { writtenPrompt } = await import("@/lib/lesson-source");
    const practice = writtenChecks["4.1"];
    const phase = {
      ...independent,
      _id: "exit",
      title: "Reflection",
      canReviewRationalZeros: false,
      sections: [
        {
          _id: "text",
          sectionType: "text",
          content: { markdown: change === "changed" ? "Other" : writtenPrompt("4.1") },
        },
      ],
      responses: [
        ...(change === "new" ? [{ _id: "new", response: "New" }] : []),
        {
          ...review,
          score: change === "full" ? 4 : 1,
          writtenReview: change === "no choice" ? undefined : practice.title,
        },
      ],
    };
    mocks.query.mockResolvedValue({
      title: "Parametric functions",
      version: change === "edition" ? 0 : practice.version,
      phases: change === "duplicate" ? [phase, { ...phase, _id: "extra" }] : [phase],
    });
    const view = render(await LessonPage({ params: Promise.resolve({ topic: "4.1" }) }));
    expect(!!within(view.container).queryByText(/Your teacher recommends/)).toBe(
      change === "chosen",
    );
  },
);
