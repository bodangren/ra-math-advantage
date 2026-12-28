import { describe, it, expect, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { expectReportDownload } from "@/__tests__/fixtures/exports/expectReportDownload";
import { StudentCompetencyDetailGrid } from "@/components/teacher/StudentCompetencyDetailGrid";
import { reviewChecks } from "@/lib/activities/lesson-review";
import type { StudentCompetencyDetail } from "@math-platform/teacher-reporting-core";

const createMockDetail = (overrides = {}): StudentCompetencyDetail => ({
  studentId: "s1",
  displayName: "Alice Johnson",
  username: "alice",
  competencies: [
    {
      standardId: "std1",
      standardCode: "A-SSE.2",
      standardDescription: "Use structure of expressions",
      category: "Algebra",
      masteryLevel: 95,
      evidenceActivityId: "act1",
      lastUpdated: 1234567890000,
      updatedBy: "teacher1",
      unitNumber: 1,
      lessonTitle: "Lesson 1: Polynomials",
    },
    {
      standardId: "std2",
      standardCode: "A-APR.1",
      standardDescription: "Understand polynomial operations",
      category: "Algebra",
      masteryLevel: 70,
      evidenceActivityId: null,
      lastUpdated: null,
      updatedBy: null,
      unitNumber: 2,
      lessonTitle: "Lesson 2: Factoring",
    },
    {
      standardId: "std3",
      standardCode: "F-IF.7",
      standardDescription: "Graph functions",
      category: null,
      masteryLevel: null,
      evidenceActivityId: null,
      lastUpdated: null,
      updatedBy: null,
      unitNumber: null,
      lessonTitle: null,
    },
  ],
  ...overrides,
});

describe("StudentCompetencyDetailGrid", () => {
  describe("Rendering", () => {
    it("shows the username without repeating the student page title", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("@alice")).toBeVisible();
      expect(screen.queryByText(/Alice Johnson/)).toBeNull();
      expect(screen.getByText("3 standards")).toBeInTheDocument();
    });

    it("renders standard codes and descriptions", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("A-SSE.2")).toBeInTheDocument();
      for (const item of detail.competencies) {
        const row = screen.getByText(item.standardCode).closest("tr");
        expect(row).toHaveAttribute("id", "standard-" + item.standardId);
        expect(row).toHaveAttribute("tabindex", "-1");
      }
      expect(screen.getByText("Use structure of expressions")).toBeInTheDocument();
      expect(screen.getByText("A-APR.1")).toBeInTheDocument();
      expect(screen.getByText("F-IF.7")).toBeInTheDocument();
    });

    it("distinguishes recorded scores from evidence of full mastery", () => {
      render(<StudentCompetencyDetailGrid detail={createMockDetail()} />);
      expect(screen.getByRole("columnheader", { name: "Recorded score" })).toBeVisible();
      expect(screen.getByText(/Check independent work for the full standard/)).toBeVisible();
    });

    it("renders mastery percentages", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("95%")).toBeInTheDocument();
      expect(screen.getByText("70%")).toBeInTheDocument();
    });

    it("lists scored standards first and closes standards without scores", () => {
      const detail = createMockDetail();
      detail.competencies.reverse();
      detail.competencies[1].masteryLevel = 0;
      render(<StudentCompetencyDetailGrid detail={detail} />);
      expect(screen.getByText("0%")).toBeVisible();
      expect(screen.getByText("F-IF.7")).not.toBeVisible();
      expect(
        screen.getByText("A-APR.1").compareDocumentPosition(screen.getByText("F-IF.7")) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      fireEvent.click(screen.getByText(/Standards without scores/));
      expect(screen.getByText("F-IF.7")).toBeVisible();
      expect(screen.getByText("Graph functions")).toBeVisible();
      expect(screen.getByText("F-IF.7").closest("tr")).toHaveAttribute("id", "standard-std3");
    });

    it("renders unit numbers and lesson titles", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("Module 1")).toBeInTheDocument();
      expect(screen.getByText("Lesson 1: Polynomials")).toBeInTheDocument();
      expect(screen.getByText("Module 2")).toBeInTheDocument();
      expect(screen.getByText("Lesson 2: Factoring")).toBeInTheDocument();
    });
  });

  describe("Color coding", () => {
    it("applies correct background colors for mastery levels", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(document.querySelectorAll(".bg-green-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-yellow-100").length).toBeGreaterThan(0);
      expect(screen.getByText("F-IF.7")).not.toBeVisible();
    });
  });

  describe("Empty state", () => {
    it("shows no data message when competencies are empty", () => {
      const detail = createMockDetail({ competencies: [] });
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("No scores yet.")).toBeVisible();
      expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
        "href",
        "/teacher/gradebook",
      );
    });
    it("keeps all-null standards and checks closed without showing an empty evidence panel", () => {
      const detail = createMockDetail();
      for (const c of detail.competencies) c.masteryLevel = null;
      render(
        <StudentCompetencyDetailGrid
          detail={{ ...detail, history: [] }}
          core={{ "F-IF.7": "Graph functions" }}
          filter={{ classId: "one", q: "Lee" }}
        />,
      );
      expect(screen.getByText("No scores yet.")).toBeVisible();
      expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
        "href",
        "/teacher/gradebook?classId=one&q=Lee",
      );
      expect(screen.queryByText("No linked Independent work on this page.")).toBeNull();
      expect(screen.getByLabelText("Common Core standard")).not.toBeVisible();
      expect(screen.getByText("F-IF.7", { selector: "div" })).not.toBeVisible();
      fireEvent.click(screen.getByText(/Standards without scores/));
      expect(screen.getByText("F-IF.7", { selector: "div" })).toBeVisible();
      expect(screen.getByRole("link", { name: /Check standard F-IF.7/ })).toHaveAttribute(
        "href",
        "/teacher/assessments?standard=F-IF.7&form=entry",
      );
    });
  });
});

it.each([
  [4, "binomial", "IM2 Lesson 11.4"],
  [5, "move", "IM1 Lesson 2.2"],
  [7, "substitute", "IM1 Lesson 1.2"],
  [7, "realBranches", "IM3 Lesson 1.5 Example 1"],
  [10, "vertexForm", "IM2 Lesson 12.5"],
  [10, "extremum", "IM2 Lesson 12.1"],
] as const)(
  "points the teacher to the earlier operation for 1.5 Example %i, %s",
  (example, review, source) => {
    const detail = {
      ...createMockDetail({ competencies: [] }),
      history: [
        {
          lesson: "1.5",
          example,
          attempt: 1,
          score: 0,
          maxScore: example === 4 ? 3 : example === 7 ? 7 : 6,
          at: Date.UTC(2026, 11, 19),
          review,
          skill: "Complete the square",
          standards: [{ code: "A-REI.B.4b", scope: "component" }],
        },
      ],
    };
    render(<StudentCompetencyDetailGrid detail={detail} />);
    expect(screen.getByText(/Check for this attempt/).parentElement).toHaveTextContent(source);
  },
);

it.each([
  ["2.2", 5, "polyEstimate", "IM1 Lesson 4.2", "Estimated dollars per hour → 6"],
  ["2.2", 5, "polyChange", "IM1 Lesson 4.2", "Change (million liters) → −15"],
  ["2.2", 5, "polyElapsed", "IM1 Lesson 4.2", "Elapsed time (years) → 7"],
  ["2.2", 5, "polyRate", "IM1 Lesson 4.2", "Rate (cm per hour) → −2.5"],
  ["1.5", 4, "half", "IM2 Lesson 12.5", "Signed half → −5"],
  ["1.5", 4, "binomial", "IM2 Lesson 11.4", "Coefficient b → −8"],
  ["1.5", 5, "move", "IM1 Lesson 2.2", "New right side → −8"],
  ["1.5", 7, "substitute", "IM1 Lesson 1.2", "f(−2) → 0"],
  ["1.5", 8, "divide", "IM1 Lesson 2.2", "New coefficient of x → −3"],
  ["1.5", 8, "constant", "IM2 Lesson 12.5", "Value of c → 25"],
  ["1.5", 8, "balance", "IM2 Lesson 12.5", "Value of b → −5"],
  ["1.5", 10, "axis", "IM2 Lesson 12.1", "Axis x = → −5"],
  ["1.5", 10, "vertex", "IM2 Lesson 12.1", "Vertex y-coordinate k → −9"],
  ["1.5", 10, "extremum", "IM2 Lesson 12.1", "Extremum → Minimum"],
  ["1.5", 10, "extremumValue", "IM2 Lesson 12.1", "Extremum value → −5"],
  ["1.6", 2, "denominator", "IM2 Lesson 12.6", "Value of 2a → −6"],
  ["1.6", 2, "radical", "IM2 Lesson 10.5", "Largest square factor → 36"],
  ["1.6", 4, "discriminant", "IM2 Lesson 12.6", "Discriminant D → 52"],
  ["1.6", 4, "realCount", "IM2 Lesson 12.6", "D = −12 → 0"],
  ["3.4", 1, "fnInput", "IM1 Lesson 3.2", "Output → −5"],
  ["3.4", 1, "fnDirect", "IM1 Lesson 3.2", "Value of p(−3) → −14"],
  ["3.4", 2, "fnYear", "IM1 Lesson 3.2", "Estimated orders → 35"],
  ["4.2", 5, "fnComposition", "IM3 Lesson 4.1", "g(f(4)) → 6.5"],
  ["4.3", 5, "fnConvert", "IM2 Lesson 10.4", "Root index → 5"],
  ["4.3", 6, "fnEvenDomain", "IM2 Lesson 10.4", "Root index of x^(1/2) → 2"],
  ["4.3", 5, "fnRoot", "IM2 Lesson 10.4", "Square of the root → 9"],
  ["7.3", 2, "graphReciprocalSubstitute", "IM1 Lesson 3.2", "f(0) → −1"],
  ["7.3", 3, "graphCostTable", "IM1 Lesson 3.2", "C at n = 10 ($ per book) → 37"],
  ["9.2", 1, "graphSine", "IM2 Lesson 4.5", "Sine → 3/5"],
  ["9.2", 1, "graphCosineFromLengths", "IM2 Lesson 4.5", "Cosine → 12/13"],
  ["9.2", 1, "graphTangentFromLengths", "IM2 Lesson 4.5", "Tangent → 9/40"],
  ["9.2", 2, "graphCosineFromRatio", "IM2 Lesson 4.5", "Cosine → 12/13"],
  ["9.2", 2, "graphTangentFromRatio", "IM2 Lesson 4.5", "Tangent → 9/40"],
] as const)(
  "shows the student check and key for %s Example %i, %s",
  (lesson, example, review, source, key) => {
    const detail = {
      ...createMockDetail({ competencies: [] }),
      history: [
        {
          lesson,
          example,
          review,
          attempt: 1,
          score: 1,
          maxScore: 2,
          at: Date.UTC(2026, 11, 19),
          skill: reviewChecks[review].title,
          standards: [],
        },
      ],
    };
    render(<StudentCompetencyDetailGrid detail={detail} />);
    const advice = screen.getByText(/Check for this attempt/).parentElement;
    if (review === "fnComposition")
      expect(advice).toHaveTextContent("Check for this attempt. IM3 Lesson 4.1.");
    expect(advice).toHaveTextContent(source);
    expect(advice).toHaveTextContent(reviewChecks[review].prompt);
    if (review === "polyEstimate")
      expect(advice).toHaveTextContent("nearest whole dollar per hour");
    expect(advice).toHaveTextContent(key);
    expect(screen.getByText("1/2")).toBeVisible();
  },
);

it("keeps the missed step with its original score and standard", () => {
  const writtenReview = {
    partId: "axis",
    step: "Axis of symmetry",
    question: "Find the midpoint of 2 and 8.",
    explanation: "The mean of the inputs is 5.",
    problem: "Find the axis of y = (x − 7)².",
    solution: "The square is zero at x = 7.",
  };
  const detail = {
    ...createMockDetail({ competencies: [] }),
    history: [
      {
        lesson: "1.1",
        example: 1,
        attempt: 1,
        score: 7,
        maxScore: 8,
        at: Date.UTC(2026, 11, 20),
        writtenReview,
        skill: "Graph a quadratic",
        standards: [{ code: "F-IF.C.7a", scope: "component" }],
      },
    ],
  };
  const { rerender } = render(<StudentCompetencyDetailGrid detail={detail} />);
  expect(screen.getByText(writtenReview.step)).toBeVisible();
  expect(screen.getByText(writtenReview.question)).toBeVisible();
  expect(screen.getByText("7/8")).toBeVisible();
  fireEvent.click(screen.getByText("Export"));
  const rows = screen.getByLabelText("Common Core evidence text");
  const original = "2026-12-20T00:00:00.000Z\t1.1\t1\t1\t7\t8\tF-IF.C.7a\tcomponent\t0";
  expect(rows).toHaveValue(original);
  const check = {
    source: "IM2 Lesson 12.1",
    prompt: "Find the axis of y = 2x² − 12x + 7.",
    choices: ["3", "−3", "6"],
    answer: "3",
    hint: "Use the signed coefficient.",
    explanation: "The axis is x = 12/4 = 3.",
  };
  const withChecks = {
    ...detail.history[0],
    score: 6,
    rawAnswer: "Private answer",
    writtenReview: {
      ...writtenReview,
      check,
      otherChecks: [
        {
          partId: "vertex",
          step: "Vertex",
          check: {
            ...check,
            prompt: "Find the vertex of y = (x − 4)² − 7.",
            choices: ["(4, −7)", "(−4, −7)", "(4, 7)"],
            answer: "(4, −7)",
            hint: "Check when the square is zero.",
            explanation: "When x = 4, the output is −7.",
          },
        },
      ],
    },
  };
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, history: [withChecks] }} />);
  expect(rows).toHaveValue(
    "2026-12-20T00:00:00.000Z\t1.1\t1\t1\t6\t8\tF-IF.C.7a\tcomponent\t0\taxis,vertex",
  );
  const means = {
    ...withChecks,
    lesson: "8.3",
    example: 3,
    standards: [{ code: "S-ID.A.2", scope: "component" }],
    missedParts: ["independent-8-class1-mean", "independent-8-class2-mean"],
    writtenReview: { ...writtenReview, partId: "independent-8-class1-mean", check },
  };
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, history: [means] }} />);
  expect(rows).toHaveValue(
    "2026-12-20T00:00:00.000Z\t8.3\t3\t1\t6\t8\tS-ID.A.2\tcomponent\t0\tindependent-8-class1-mean,independent-8-class2-mean",
  );
  const invalidPart = { ...means, missedParts: ["independent-8-class1-mean", "bad\tvalue"] };
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, history: [invalidPart] }} />);
  expect(rows).toHaveValue("2026-12-20T00:00:00.000Z\t8.3\t3\t1\t6\t8\tS-ID.A.2\tcomponent\t0");
  const invalid = {
    ...withChecks,
    writtenReview: { ...withChecks.writtenReview, partId: "axis\tPrivate text" },
  };
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, history: [invalid] }} />);
  expect(rows).toHaveValue("2026-12-20T00:00:00.000Z\t1.1\t1\t1\t6\t8\tF-IF.C.7a\tcomponent\t0");
  rerender(
    <StudentCompetencyDetailGrid detail={{ ...detail, history: [{ ...withChecks, score: 8 }] }} />,
  );
  expect(rows).toHaveValue("2026-12-20T00:00:00.000Z\t1.1\t1\t1\t8\t8\tF-IF.C.7a\tcomponent\t0");
});

it("shows step progress without history or scores and clears it for another student", () => {
  const detail = {
    ...createMockDetail({ competencies: [] }),
    stepProgress: [{ title: "Check the constant", lesson: "1.5", example: 4, correct: 3 }],
  };
  const { rerender } = render(<StudentCompetencyDetailGrid detail={detail} />);
  expect(screen.getByText("No scores yet.")).toBeVisible();
  const progress = screen.getByRole("region", { name: "Progress on earlier steps" });
  expect(progress).toHaveTextContent("Lesson 1.5 · Example 4");
  expect(progress).toHaveTextContent("Practice goal met");
  expect(screen.queryByText("Export")).toBeNull();
  rerender(<StudentCompetencyDetailGrid detail={createMockDetail({ studentId: "s2" })} />);
  expect(screen.queryByRole("region", { name: "Progress on earlier steps" })).toBeNull();
});

it.each(["Strand on this page", "Common Core standard"])(
  "enables %s only when the first selection can filter the evidence",
  (label) => {
    const grid = (
      <StudentCompetencyDetailGrid
        detail={createMockDetail({ competencies: [] })}
        core={{ "F-IF.C.7e": "Graph trigonometric functions." }}
      />
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(grid);
    const filter = within(container).getByLabelText(label);
    expect(filter).toBeDisabled();
    render(grid, { container, hydrate: true });
    expect(filter).toBeEnabled();
  },
);

it("shows dated evidence even without a whole-standard score and filters by strand", () => {
  const detail = {
    ...createMockDetail({ competencies: [] }),
    nextCursor: "older",
    stepProgress: [{ title: "Check the constant", lesson: "1.5", example: 8, correct: 1 }],
    history: [
      {
        lesson: "1.5",
        example: 8,
        attempt: 1,
        score: 6,
        maxScore: 7,
        at: Date.UTC(2026, 11, 19),
        review: "constant" as const,
        skill: "Solve a nonreal quadratic",
        standards: [
          { code: "N-CN.C.7", scope: "direct" },
          { code: "A-REI.B.4b", scope: "component" },
        ],
      },
      {
        lesson: "4.5",
        example: 2,
        attempt: 1,
        score: 2,
        maxScore: 2,
        at: Date.UTC(2026, 11, 18),
        skill: "Interpret the graph",
        standards: [{ code: "F-TF.B.6", scope: "direct", plus: true }],
      },
    ],
  };
  const { rerender } = render(<StudentCompetencyDetailGrid detail={detail} />);
  const multiple = {
    ...detail,
    history: [{ ...detail.history[0], score: 5, otherReviews: ["branches" as const] }],
  };
  rerender(<StudentCompetencyDetailGrid detail={multiple} />);
  expect(screen.getByText(reviewChecks.branches.teacher, { exact: false })).not.toBeVisible();
  fireEvent.click(screen.getByText("Other steps to check"));
  expect(screen.getByText(reviewChecks.branches.teacher, { exact: false })).toBeVisible();
  rerender(<StudentCompetencyDetailGrid detail={detail} />);
  expect(screen.queryByText("Other steps to check")).toBeNull();
  expect(
    screen.getByText("19 Dec 2026, 08:00:00 Beijing time", { selector: "time" }),
  ).toBeVisible();
  expect(screen.getByText("6/7")).toBeVisible();
  expect(screen.getByText("No scores yet.")).toBeVisible();
  expect(screen.getByText(/IM2 Lesson 12.5/)).toBeVisible();
  expect(screen.getByText(/Find c so that x² − 10x \+ c/)).toBeVisible();
  expect(screen.getByText(/A-REI.B.4b · Component/)).toBeVisible();
  expect(screen.getByText(/F-TF.B.6 \(\+\) · Direct skill link/)).toBeVisible();
  expect(screen.getByText(/N-CN.C.7 · Direct skill link/)).toBeVisible();
  fireEvent.click(screen.getByText("How to read the practice record"));
  expect(
    screen.getByText(/Neither link confirms lesson coverage or mastery of the full standard/),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Older work" })).toHaveAttribute(
    "href",
    expect.stringContaining("cursor=older"),
  );
  fireEvent.click(screen.getByText("Export"));
  const transfer = screen.getByLabelText("Common Core evidence text");
  expect(transfer).toHaveAttribute("readonly");
  expect(screen.getByText(/filtered practice on this page/i)).toBeVisible();
  const expected = [
    "2026-12-19T00:00:00.000Z\t1.5\t8\t1\t6\t7\tN-CN.C.7\tdirect\t0\tconstant",
    "2026-12-19T00:00:00.000Z\t1.5\t8\t1\t6\t7\tA-REI.B.4b\tcomponent\t0\tconstant",
    "2026-12-18T00:00:00.000Z\t4.5\t2\t1\t2\t2\tF-TF.B.6\tdirect\t1",
  ];
  expect(transfer).toHaveValue(expected.join("\n"));
  expect(screen.getByText(/review check codes/i)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Strand on this page"), { target: { value: "Algebra" } });
  const recent = screen.getByRole<HTMLAnchorElement>("link", { name: "Most recent work" });
  expect(recent.search).toBe("?strand=Algebra");
  expect(screen.queryByText("Interpret the graph")).toBeNull();
  expect(screen.getByText("Solve a nonreal quadratic")).toBeVisible();
  expect(transfer).toHaveValue(expected[1]);
  fireEvent.change(screen.getByLabelText("Strand on this page"), { target: { value: "" } });
  fireEvent.change(screen.getByLabelText("Common Core standard"), {
    target: { value: "A-REI.B.4b" },
  });
  expect(recent.search).toBe("?standard=A-REI.B.4b");
  expect(transfer).toHaveValue(expected[1]);
  fireEvent.change(screen.getByLabelText("Common Core standard"), { target: { value: "" } });
  expect(recent.search).toBe("");
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, history: [detail.history[1]] }} />);
  expect(transfer).toHaveValue(expected[2]);
  const progress = screen.getByRole("region", { name: "Progress on earlier steps" });
  expect(progress).toHaveTextContent("1 of 3");
  expect(progress.closest('[aria-labelledby="independent-work"]')).toBeNull();
});

it("copies the exact text and keeps it selectable when the clipboard fails", async () => {
  const writeText = vi.fn<(value: string) => Promise<void>>();
  writeText.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("Clipboard denied"));
  vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    const detail = {
      ...createMockDetail(),
      history: [
        {
          lesson: "1.5",
          example: 4,
          attempt: 2,
          score: 0,
          maxScore: 3,
          at: Date.UTC(2026, 11, 19, 14, 2, 5, 123),
          skill: "Private free text",
          standards: [{ code: "A-REI.B.4b", scope: "component" }],
        },
      ],
    };
    render(<StudentCompetencyDetailGrid detail={detail} />);
    const summary = screen.getByText("Export", { selector: "summary" });
    const details = summary.closest("details")!;
    expect(details.open).toBe(false);
    expect(screen.getByLabelText("Common Core evidence text")).not.toBeVisible();
    expect(screen.getByText("Private free text")).toBeVisible();
    const history = screen.getByRole("navigation", { name: "Practice history" });
    const scores = screen.getByRole("table", { name: "Student competency detail" });
    expect(scores.compareDocumentPosition(history)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(history.compareDocumentPosition(details)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(details.nextElementSibling).toBeNull();
    fireEvent.click(summary);
    expect(screen.getAllByRole("button", { name: /copy/i })).toHaveLength(1);
    expect(screen.getByText(/same exercise/i)).toHaveTextContent(/new problem/i);
    const copy = screen.getByRole("button", { name: "Copy evidence text" });
    const transfer = screen.getByLabelText("Common Core evidence text");
    const expected = "2026-12-19T14:02:05.123Z\t1.5\t4\t2\t0\t3\tA-REI.B.4b\tcomponent\t0";
    fireEvent.click(copy);
    expect(await screen.findByText("Evidence text copied.")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(expected);
    fireEvent.click(copy);
    expect(await screen.findByText("Select and copy the evidence text below.")).toBeVisible();
    expect(transfer).toHaveValue(expected);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("omits the transfer control when this page has no linked work", () => {
  render(
    <StudentCompetencyDetailGrid
      detail={{ ...createMockDetail(), history: [], nextCursor: "older" }}
    />,
  );
  expect(screen.getByText("No linked Independent work on this page.")).toBeVisible();
  expect(screen.queryByText("Export")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Older work" })).toBeVisible();
});

it("copies ordered checks on each visible row and clears the key on a student, class or page change", async () => {
  const writeText = vi.fn<(value: string) => Promise<void>>().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    const detail = {
      ...createMockDetail(),
      nextCursor: "older",
      history: [
        {
          lesson: "1.5",
          example: 8,
          attempt: 1,
          score: 5,
          maxScore: 7,
          review: "constant" as const,
          otherReviews: ["branches" as const],
          at: Date.UTC(2026, 11, 19),
          skill: "Solve a nonreal quadratic",
          standards: [
            { code: "N-CN.C.7", scope: "direct" },
            { code: "A-REI.B.4b", scope: "component" },
          ],
        },
      ],
    };
    const { rerender } = render(<StudentCompetencyDetailGrid detail={detail} />);
    const key = () => screen.getByLabelText("Temporary review key (optional)");
    const rows = () => screen.getByLabelText("Common Core evidence text");
    const open = () => {
      const summary = screen.getByText("Export");
      if (!summary.closest("details")?.open) fireEvent.click(summary);
    };
    open();
    const original = [
      "2026-12-19T00:00:00.000Z\t1.5\t8\t1\t5\t7\tN-CN.C.7\tdirect\t0\tconstant,branches",
      "2026-12-19T00:00:00.000Z\t1.5\t8\t1\t5\t7\tA-REI.B.4b\tcomponent\t0\tconstant,branches",
    ];
    const prefixed = original.map((row) => "@A_12\t" + row);
    fireEvent.change(key(), { target: { value: "A_12" } });
    expect(rows()).toHaveValue(prefixed.join("\n"));
    expectReportDownload(rows(), "Review IM3 work");
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
    expect(await screen.findByText("Evidence text copied.")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(prefixed.join("\n"));
    fireEvent.change(screen.getByLabelText("Strand on this page"), {
      target: { value: "Algebra" },
    });
    expect(rows()).toHaveValue(prefixed[1]);
    expect(screen.queryByText("Evidence text copied.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
    expect(await screen.findByText("Evidence text copied.")).toBeVisible();
    expect(writeText).toHaveBeenLastCalledWith(prefixed[1]);
    fireEvent.change(key(), { target: { value: "A 12" } });
    expect(rows()).toHaveValue("");
    fireEvent.change(key(), { target: { value: "A_12" } });
    fireEvent.change(screen.getByLabelText("Strand on this page"), { target: { value: "" } });
    const other = { ...detail, studentId: "s2" };
    rerender(<StudentCompetencyDetailGrid detail={other} />);
    expect(rows()).not.toBeVisible();
    open();
    expect(key()).toHaveValue("");
    expect(rows()).toHaveValue(original.join("\n"));
    fireEvent.change(key(), { target: { value: "B-34" } });
    rerender(<StudentCompetencyDetailGrid detail={other} filter={{ classId: "g" }} />);
    expect(rows()).not.toBeVisible();
    open();
    expect(key()).toHaveValue("");
    fireEvent.change(key(), { target: { value: "C-56" } });
    rerender(
      <StudentCompetencyDetailGrid
        detail={{ ...other, nextCursor: null }}
        filter={{ classId: "g" }}
      />,
    );
    expect(rows()).not.toBeVisible();
    open();
    expect(key()).toHaveValue("");
    expect(rows()).toHaveValue(original.join("\n"));
  } finally {
    vi.unstubAllGlobals();
  }
});

it("links only exact core codes in recorded scores, with or without the HS prefix", () => {
  const detail = createMockDetail();
  const codes = ["HSA-APR.D.6", "F-BF.B.4a", "HSF-BF.B.4", "F-BF.B.4b", "A-APR.6", "constructor"];
  detail.competencies = codes.map((standardCode, i) => ({
    ...detail.competencies[0],
    standardCode,
    standardId: String(i),
  }));
  render(
    <StudentCompetencyDetailGrid
      detail={detail}
      core={{ "A-APR.D.6": "Division", "F-BF.B.4a": "Inverses" }}
    />,
  );
  const links = screen.getAllByRole("link", { name: /Check standard/ });
  expect(links.map((a) => a.getAttribute("href"))).toEqual([
    "/teacher/assessments?standard=A-APR.D.6&form=entry",
    "/teacher/assessments?standard=F-BF.B.4a&form=entry",
  ]);
  expect(screen.getByText("HSA-APR.D.6")).toBeVisible();
});

it("shows private earlier checks only for the selected standard and keeps IM3 evidence separate", () => {
  const code = "F-IF.C.7a";
  const detail = {
    ...createMockDetail(),
    history: [
      {
        lesson: "1.1",
        example: 1,
        attempt: 1,
        at: Date.UTC(2026, 11, 1),
        score: 7,
        maxScore: 8,
        skill: "Graph quadratic functions",
        standards: [{ code, scope: "direct" }],
      },
    ],
  };
  const href = "/teacher/im2/assessments?standard=F-IF.C.7a&form=review&view=key";
  render(
    <StudentCompetencyDetailGrid
      detail={detail}
      core={{ "F-IF.C.7e": "Trigonometric functions" }}
      earlierReviews={{ [code]: [{ title: "Integrated Math 2", href }] }}
    />,
  );
  const select = screen.getByLabelText("Common Core standard");
  expect(screen.queryByRole("link", { name: /Earlier check/ })).toBeNull();
  fireEvent.change(select, { target: { value: code } });
  const review = screen.getByRole("link", { name: /Earlier check.*Integrated Math 2/ });
  expect(review).toHaveAttribute("href", href);
  expect(review).toHaveAttribute("target", "_blank");
  expect(review).toHaveAttribute("rel", "noopener noreferrer");
  expect(screen.getByText(/private teacher.*whole standard/i)).toBeVisible();
  expect(screen.getByText("7/8")).toBeVisible();
  expect(screen.getByLabelText("Common Core evidence text")).toHaveValue(
    "2026-12-01T00:00:00.000Z\t1.1\t1\t1\t7\t8\tF-IF.C.7a\tdirect\t0",
  );
  fireEvent.change(select, { target: { value: "F-IF.C.7e" } });
  expect(screen.queryByRole("link", { name: /Earlier check/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Direct entry" })).toBeVisible();
});

it("separates component work, new tasks and repeated scores and clears a previous selection", () => {
  const code = "A-APR.D.6";
  const core = { [code]: "Polynomial division", "S-IC.B.5": "Comparing treatments" };
  const entry = {
    lesson: "2.4",
    example: 2,
    attempt: 1,
    at: Date.UTC(2026, 11, 17),
    score: 7,
    maxScore: 8,
    skill: "Long division",
    standards: [
      { code, scope: "direct" },
      { code: "F-IF.B.4", scope: "component" },
    ],
  };
  const detail = {
    ...createMockDetail(),
    history: [
      { ...entry, attempt: 2, at: Date.UTC(2026, 11, 21), score: 8 },
      { ...entry, example: 3, standards: [{ code, scope: "component" }] },
      entry,
      {
        ...entry,
        example: 1,
        skill: "Another skill",
        standards: [{ code: "F-IF.B.4", scope: "direct" }],
      },
    ],
  };
  const { rerender } = render(<StudentCompetencyDetailGrid detail={detail} core={core} />);
  const select = () => screen.getByLabelText("Common Core standard");
  fireEvent.change(select(), { target: { value: code } });
  expect(screen.getByText(/Direct tasks 1 · Component tasks 1 · Repeat attempts 1/)).toBeVisible();
  expect(screen.getByText(/17 Dec 2026 to 21 Dec 2026/)).toBeVisible();
  expect(screen.queryByText("Another skill")).toBeNull();
  expect(screen.queryByText(/F-IF.B.4 · Component/)).toBeNull();
  expect(screen.getByText("8/8")).toBeVisible();
  expect(screen.getAllByText("7/8")).toHaveLength(2);
  const evidence = screen.getByLabelText<HTMLTextAreaElement>("Common Core evidence text");
  expect(evidence.value.split("\n")).toHaveLength(3);
  expect(evidence.value).not.toContain("F-IF");
  fireEvent.change(screen.getByLabelText("Strand on this page"), {
    target: { value: "Functions" },
  });
  expect(select()).toHaveValue("");
  expect(evidence.value).not.toContain(code);
  expect(screen.queryByText("Polynomial division")).toBeNull();
  fireEvent.change(select(), { target: { value: "F-IF.B.4" } });
  rerender(<StudentCompetencyDetailGrid detail={{ ...detail, studentId: "s2" }} core={core} />);
  expect(select()).toHaveValue("");
  expect(evidence.isConnected).toBe(false);
});
