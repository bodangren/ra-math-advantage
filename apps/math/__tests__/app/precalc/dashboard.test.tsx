/// <reference types="vite/client" />
import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { getFunctionName } from "convex/server";
import Practice from "@/app/student/[course]/practice/page";
import Check from "@/app/student/[course]/lesson/[lessonSlug]/checks/[row]/page";
import Dashboard from "@/components/precalc/Dashboard";
import { loadTopicPractice } from "@/components/precalc/student/TopicPractice";
import { dashboardChecks } from "@/lib/precalc/practice/dashboard-checks";
import { transferTask } from "@/convex/precalc/transferPractice";
import {
  PRECALCULUS_PILOT_NODE_ID as intervals,
  PRECALCULUS_TOPIC_12_NODE_ID as table,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_NODE_ID as extrema,
  PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_NODE_ID as polynomial,
  PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_NODE_ID as end,
} from "@/lib/precalc/learning-evidence/precalc-pilot";

const { access, query } = vi.hoisted(() => ({ access: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw Error("redirect " + url);
  },
  useRouter: () => ({ refresh: vi.fn() }),
  notFound: () => {
    throw Error("missing");
  },
}));
vi.mock("next/link", () => ({
  default: ({ href, children, target, rel }: React.ComponentProps<"a">) => (
    <a href={href} target={target} rel={rel}>
      {children}
    </a>
  ),
}));
beforeEach(() => {
  access.mockReset().mockResolvedValue({ courseKey: "precalc", claims: { sub: "learner" } });
  query.mockReset();
});
const base = "/student/precalc/lesson/";
const mode = "independent_practice";
const params = Promise.resolve({ course: "precalc" });
const unavailable = { guidedPractice: null, independentPractice: null };
async function dashboard(
  data: object,
  saved: object = unavailable,
  status = "ready_for_practice",
  approved = mode,
) {
  query.mockImplementation(async (ref) => {
    switch (getFunctionName(ref)) {
      case "precalc/student:getDashboardData":
        return { assignments: [], dueReviews: [], ...data };
      case "precalc/activities:getSavedTopic11Practice":
        return saved;
      case "precalc/activities:getTopic11LearnerDeliveryState":
        return status;
      case "precalc/activities:getApprovedPrecalculusPilot":
        return [{ mode: approved }];
      case "precalc/course:getLessons":
        return [{ topic: "1.1", title: "Change in Tandem" }];
      default:
        throw Error(getFunctionName(ref));
    }
  });
  const view = render(await Dashboard({ learnerId: "learner" }));
  expect(query).toHaveBeenCalledWith(expect.anything(), {
    userId: "learner",
    includeSkillChecks: true,
  });
  return view;
}

it("reads no AP progress if course access fails", async () => {
  access.mockRejectedValueOnce(Error("forbidden"));
  await expect(Practice({ params })).rejects.toThrow("forbidden");
  expect(query).not.toHaveBeenCalled();
});

it("opens Daily Practice for AP Precalculus", async () => {
  query.mockResolvedValueOnce({ today: 0, question: null, usedUp: [] });
  render(await Practice({ params }));
  expect(access).toHaveBeenCalledWith("student", params, "/student/precalc/practice");
  expect(screen.getByRole("heading", { name: "Daily Practice" })).toBeVisible();
});

const firstUnfinished = { topic: "1.2", title: "Rates" };
const submitted = {
  id: "a",
  className: "Period A",
  title: "Sequences",
  topic: "2.1",
  hasReflection: true,
};
const nextLink = () => within(screen.getByRole("region", { name: "Next" })).getByRole("link");

it("offers a lesson and enrollment instructions when there are no assignments or reviews", async () => {
  await dashboard({ firstUnfinished });
  expect(nextLink()).toHaveAttribute("href", base + "1.2");
  expect(screen.getByText(/No lessons are assigned/)).toHaveTextContent(/username.*teacher/);
  expect(screen.queryByText("No practice reviews are due.")).toBeNull();
  expect(screen.queryByText("Earlier lesson practice")).toBeNull();
  expect(screen.queryByText("Skill checks to review")).toBeNull();
  expect(screen.queryByText("Continue earlier steps")).toBeNull();
  expect(screen.queryByText("Independent practice to review")).toBeNull();
  expect(query).toHaveBeenCalledTimes(2);
});

it("opens all lessons after the last reflection without claiming mastery", async () => {
  await dashboard({ assignments: [submitted], firstUnfinished: null });
  expect(nextLink()).toHaveAttribute("href", "/student/precalc/lesson");
  expect(screen.getAllByRole("link", { name: "All lessons" })).toHaveLength(1);
  expect(screen.getByRole("link", { name: /Period A/ }).closest("li")).toHaveTextContent(
    "Reflection submitted",
  );
  expect(document.body).not.toHaveTextContent(/mastered|completed|ask your teacher to add/i);
});

it("chooses the outstanding class assignment before an unfinished topic or practice retry", async () => {
  await dashboard({
    firstUnfinished,
    assignments: [
      submitted,
      {
        ...submitted,
        id: "b",
        className: "Period B",
        hasReflection: false,
        earlierReflection: true,
      },
    ],
    independentMisses: [
      { nodeId: end, score: 5, maxScore: 12, attempt: 1, feedback: "Check the signs." },
    ],
  });
  expect(nextLink()).toHaveAttribute("href", base + "2.1");
  expect(screen.getByText(/Assigned by Period B/)).toHaveTextContent(
    /ask your teacher.*new reflection/i,
  );
  expect(screen.getByRole("link", { name: /Period B/ }).closest("li")).toHaveTextContent(
    "Earlier reflection",
  );
  expect(screen.queryByText(/not saved a reflection/i)).toBeNull();
  expect(screen.getByText(/select Start new attempt/)).toBeVisible();
  expect(screen.queryByText(/Form B/)).toBeNull();
  expect(screen.getByRole("link", { name: "Return to independent practice" })).toHaveAttribute(
    "href",
    base + "1.6#" + end + "-" + mode,
  );
});

it("resumes the unfinished topic before a practice-only review or optional step", async () => {
  await dashboard({
    firstUnfinished,
    assignments: [submitted],
    dueReviews: [
      { id: "r", nodeId: end, title: "End behavior", mode: "guided_practice", canUpdate: false },
    ],
    transferSteps: [
      {
        row: 776,
        topic: "1.5",
        title: "Conjugate zeros",
        steps: [
          { title: "Count copies", earlierLesson: "Lesson 3.5", correct: 1, onNextQuestion: false },
          {
            title: "Find the real part",
            earlierLesson: "Lesson 3.5",
            correct: 2,
            onNextQuestion: true,
          },
        ],
      },
    ],
  });
  expect(nextLink()).toHaveAttribute("href", base + "1.2");
  expect(screen.getByRole("link", { name: /End behavior/ })).toHaveAttribute(
    "href",
    base + "1.6#" + end + "-guided_practice",
  );
  expect(screen.getByText(/Count copies/)).toHaveTextContent(
    /needs 2 more.*next question does not check/,
  );
  expect(screen.getByText(/Find the real part/)).toHaveTextContent(
    /needs 1 more.*next question checks/,
  );
  expect(query).toHaveBeenCalledTimes(2);
});

it.each([
  ["ready_for_practice", mode, true],
  ["needs_acknowledgement", mode, false],
  ["ready_for_practice", "guided_practice", false],
] as const)(
  "keeps earlier practice separate from the next assigned lesson (%s, %s)",
  async (status, approved, ready) => {
    await dashboard(
      {
        assignments: [
          { id: "a", className: "A", title: "Sequences", topic: "2.1", hasReflection: false },
        ],
        dueReviews: [
          { id: "r", title: "End behavior", nodeId: end, mode, canUpdate: false },
          { id: "s", title: "Intervals", nodeId: intervals, mode, canUpdate: true },
        ],
      },
      unavailable,
      status,
      approved,
    );
    const next = within(screen.getByRole("region", { name: "Next" }));
    expect(next.getByRole("link")).toHaveAttribute("href", base + "2.1");
    expect(screen.getByRole("heading", { name: "Earlier lesson practice" })).toBeVisible();
    if (ready)
      expect(screen.getByRole("link", { name: /Intervals/ })).toHaveAttribute(
        "href",
        base + "1.1#" + intervals + "-" + mode,
      );
    expect(screen.getByRole("link", { name: /End behavior/ }).closest("li")).toHaveTextContent(
      "Practice only",
    );
    expect(Boolean(screen.queryByRole("link", { name: /Intervals/ }))).toBe(ready);
    if (!ready)
      expect(screen.getByRole("link", { name: /Topic 1.1 status/ })).toHaveAttribute(
        "href",
        base + "1.1",
      );
  },
);

it("shows pending delivery and saved scores separately from mastery and unfinished steps", async () => {
  const saved = { attemptOrdinal: 4, score: 2, maxScore: 3, feedback: "Check the intervals." };
  await dashboard(
    {
      transferMisses: [
        { row: 912, topic: "3.3", title: "Convert coordinates", score: 3, maxScore: 4, attempt: 2 },
      ],
      transferSteps: [
        {
          row: 925,
          topic: "3.14",
          title: "Polar graph",
          steps: [
            {
              title: "Locate a negative radius",
              earlierLesson: "Topic 3.13",
              correct: 1,
              onNextQuestion: false,
            },
          ],
        },
      ],
    },
    {
      guidedPractice: {
        ...saved,
        submissionId: "g",
        mode: "guided_practice",
        deliveryState: "needs_delivery",
      },
      independentPractice: {
        ...saved,
        submissionId: "i",
        mode,
        score: 1,
        deliveryState: "delivery_unavailable",
      },
    },
  );
  const history = screen.getByRole("region", { name: "Saved Topic 1.1 practice" });
  expect(history).toHaveTextContent(
    /Guided practice.*Attempt 4.*Partly correct.*Check the intervals.*Independent practice.*Partly correct/,
  );
  expect(history).toHaveTextContent("Your work is saved but not counted");
  expect(history).not.toHaveTextContent(/mastered|completed/i);
  expect(within(history).getByRole("link", { name: /update your progress/ })).toHaveAttribute(
    "href",
    base + "1.1",
  );
  for (const [name, path, text, evidence] of [
    [
      "Skill checks to review",
      "3.3/checks/912",
      "Attempt 2 · Partly correct",
      "Each check is evidence for your objectives",
    ],
    [
      "Continue earlier steps",
      "3.14/checks/925",
      "new problem with a negative radius",
      "no mastery credit",
    ],
  ]) {
    const area = screen.getByRole("region", { name });
    expect(area).toHaveTextContent(text);
    expect(area).toHaveTextContent(evidence);
    expect(within(area).getByRole("link")).toHaveAttribute("href", base + path);
  }
});

it.each([true, false])(
  "resumes every missed exercise with independent prerequisite checks available = %s",
  async (available) => {
    const independentMisses = dashboardChecks.map(([nodeId, maxScore]) => ({
      nodeId,
      maxScore,
      score: 0,
      attempt: 2,
      alternate: true,
      feedback: "Review the sign.",
    }));
    await dashboard({ independentMisses, earlierCheckRows: available ? [776, 859, 868] : [] });
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(18);
    for (const [i, [id, , topic, index, check]] of dashboardChecks.entries()) {
      const exercise = id + "-" + mode;
      const card = within(cards[i]);
      expect(card.getByText(/Form B/)).toBeVisible();
      expect(card.getByRole("link", { name: /Optional practice/ })).toHaveAttribute(
        "href",
        base + topic + "?exercise=" + exercise + "#optional-practice-" + (index + 1),
      );
      expect(card.getByRole("link", { name: /Return to independent practice/ })).toHaveAttribute(
        "href",
        base + id.split(".").slice(3, 5).join(".") + "#" + exercise,
      );
      const link = card.queryByRole("link", { name: /Independent check/ });
      if (available && check)
        expect(link).toHaveAttribute(
          "href",
          base + topic + "/checks/" + check.row + "?exercise=" + exercise,
        );
      else expect(link).toBeNull();
    }
  },
);

it.each([
  [false, true, true],
  [true, true, false],
  [false, false, false],
])(
  "alternates a missed table only for practice (form B %s, practice only %s)",
  async (alternate, practiceOnly, change) => {
    query.mockImplementation(async (ref) => {
      const name = getFunctionName(ref);
      if (name === "precalc/student:getDashboardData")
        return { independentMisses: [{ nodeId: table, alternate }] };
      return name.endsWith(":getPrecalculusTopic12KnowledgeState")
        ? { nodeId: table, status: "in_progress", readiness: "ready", practiceOnly, title: "Rates" }
        : null;
    });
    const { practice } = await loadTopicPractice("1.2", "learner", false);
    render(<>{practice}</>);
    const calls = query.mock.calls.filter(([ref]) =>
      getFunctionName(ref).endsWith("KnowledgeState"),
    );
    expect(calls).toHaveLength(6);
    expect(new Set(calls.map(([, args]) => args.now)).size).toBe(1);
    expect(screen.queryAllByText("Form B · Practice only")).toHaveLength(change ? 1 : 0);
  },
);

it("keeps Topic 1.4 practice in order when the end behavior skill has no state", async () => {
  query.mockImplementation(async (ref) => {
    const name = getFunctionName(ref);
    if (name === "precalc/student:getDashboardData")
      return { independentMisses: [{ nodeId: polynomial }] };
    if (name.endsWith(":getPrecalculusTopic14PolynomialExtremaKnowledgeState"))
      return { nodeId: extrema, title: "Find extrema", status: "in_progress", readiness: "ready" };
    return undefined;
  });
  const { practice } = await loadTopicPractice("1.4", "learner", false);
  const { container } = render(<>{practice}</>);
  const calls = query.mock.calls.filter(([ref]) => getFunctionName(ref).endsWith("KnowledgeState"));
  expect(calls).toHaveLength(4);
  expect(new Set(calls.map(([, args]) => args.now)).size).toBe(1);
  expect(getFunctionName(calls[3][0])).toMatch(/Topic14PolynomialEndBehaviorKnowledgeState$/);
  expect(screen.getAllByText("Find extrema")).toHaveLength(2);
  expect(screen.queryByText(/Form B/)).toBeNull();
  expect(Array.from(container.querySelectorAll("h2"), (h) => h.textContent).slice(-3)).toEqual([
    "Worked Example: Polynomial End Behavior",
    "Guided Practice: Polynomial End Behavior",
    "Independent Practice: Polynomial End Behavior",
  ]);
});

const files = import.meta.glob<Record<string, { row: number; title: string; lesson: string }>>(
  "../../../curriculum/precalc/skill-checks/*.json",
  { eager: true, import: "default" },
);
const checks = Object.values(files).flatMap((file) =>
  Object.entries(file).map(([nodeId, { row, title, lesson }]) => ({
    nodeId,
    row,
    title,
    topic: lesson.slice(6),
  })),
);
const skill = (row: number) => checks.find((c) => c.row === row)!;
const path = (row: number) => base + skill(row).topic + "/checks/" + row;
async function open(
  row: number,
  errors: Record<number, string[] | null>,
  searchParams: { from?: string; exercise?: string } = {},
) {
  query.mockImplementation(async (_, { row: id }) => {
    const missed = errors[id];
    if (missed === null) return null;
    const attempt = missed ? 2 : 1;
    const { prompt, parts } = transferTask(id, attempt);
    const maxScore = transferTask(id, 1).parts.length;
    return {
      ...skill(id),
      prompt,
      parts,
      attempt,
      last: missed
        ? {
            attempt: 1,
            score: maxScore - missed.length,
            maxScore,
            missed,
            feedback: "Check this step.",
          }
        : null,
    };
  });
  return render(
    await Check({
      params: Promise.resolve({
        course: "precalc",
        lessonSlug: skill(row).topic,
        row: String(row),
      }),
      searchParams: Promise.resolve(searchParams),
    }),
  );
}

it.each([
  [760, "lower", 753],
  [862, "least", 859],
  [866, "sign", 853],
  [867, "coefficient", 868],
  [870, "multiplicity", 776],
  [872, "upper", 753],
  [878, "b", 868],
  [880, "middle", 879],
  [883, "denominator", 818],
  [911, "axis", 942],
  [913, "sine", 911],
  [919, "slope", 942],
  [926, "rate", 860],
  [929, "vertical", 860],
  [940, "image", 939],
  [968, "next", 937],
] as const)(
  "links a saved miss on row %i to its prerequisite and removes the return after correction",
  async (row, part, earlier) => {
    const errors = { [row]: [part] };
    const href = path(earlier) + "?from=" + row;
    const view = await open(row, errors);
    expect(screen.getByRole("link", { name: /optional/i })).toHaveAttribute("href", href);
    view.unmount();
    const source = { from: String(row) };
    const earlierView = await open(earlier, errors, source);
    expect(access).toHaveBeenLastCalledWith("student", expect.anything(), href);
    const back = 'a[href="' + path(row) + '#skill-check"]';
    expect(document.querySelector(back)).toBeVisible();
    earlierView.unmount();
    await open(earlier, { [row]: [] }, source);
    expect(document.querySelector(back)).toBeNull();
  },
);

it.each([
  [911, ["sine", "tangent"]],
  [913, ["reference", "sine", "tangent"]],
  [866, ["speed"]],
] as const)(
  "keeps direct entry when the first mistake on %i needs a different step",
  async (row, parts) => {
    await open(row, { [row]: [...parts] });
    expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
    expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
  },
);

it("keeps the Topic 3.3 return while offering tangent practice for a new or saved ray error", async () => {
  const from = { from: "913" };
  const errors = { 913: ["sine"] };
  const view = await open(911, errors, from);
  const checkLinks = () => {
    const link = screen.getByRole("link", { name: /Practice tangent/ });
    expect(link).toHaveAttribute("href", path(942) + "?from=911");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText(/Return to this tab/)).toBeVisible();
    expect(screen.getByRole("link", { name: /Return to Topic 3.3/ })).toHaveAttribute(
      "href",
      path(913) + "#skill-check",
    );
  };
  expect(screen.queryByRole("link", { name: /Practice tangent/ })).toBeNull();
  const { prompt, parts } = transferTask(911, 1);
  const review = parts.map(({ id, label, answer, choices, feedback }) => {
    const isCorrect = id !== "axis";
    const rawAnswer = isCorrect ? String(answer) : choices!.find((c) => c !== answer)!;
    if (choices)
      fireEvent.click(
        within(screen.getByRole("group", { name: label })).getByRole("radio", { name: rawAnswer }),
      );
    else fireEvent.change(screen.getByLabelText(label), { target: { value: rawAnswer } });
    return { id, label, rawAnswer, isCorrect, explanation: feedback };
  });
  const saved = {
    attempt: 1,
    submissionId: "saved",
    score: parts.length - 1,
    maxScore: parts.length,
    missed: ["axis"],
    feedback: "Check the ray.",
    review: { prompt, parts: review },
  };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(saved)));
  try {
    fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
    expect(await screen.findByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      path(911) + "?from=913",
    );
    checkLinks();
  } finally {
    vi.unstubAllGlobals();
  }
  view.unmount();
  await open(911, { ...errors, 911: saved.missed }, from);
  checkLinks();
});

it("checks the two tangent links independently when a result changes or a check is unavailable", async () => {
  const from = { from: "913" };
  for (const earlier of [[], ["sine", "tangent"], ["radians"]]) {
    const view = await open(911, { 913: ["sine"], 911: earlier }, from);
    expect(screen.queryByRole("link", { name: /Practice tangent/ })).toBeNull();
    expect(screen.getByRole("link", { name: /Return to Topic 3.3/ })).toBeVisible();
    view.unmount();
  }
  const unsaved = await open(911, { 911: ["axis"] }, from);
  expect(screen.queryByRole("link", { name: /Return to Topic 3.3/ })).toBeNull();
  expect(screen.getByRole("link", { name: /Practice tangent/ })).toHaveAttribute(
    "href",
    path(942) + "?from=911",
  );
  unsaved.unmount();
  for (const origin of [null, [], ["reference"]]) {
    const view = await open(911, { 913: origin, 911: ["tangent"] }, from);
    expect(screen.queryByRole("link", { name: /Return to Topic 3.3/ })).toBeNull();
    expect(screen.getByRole("link", { name: /Practice tangent/ })).toHaveAttribute(
      "href",
      path(942) + "?from=911",
    );
    view.unmount();
  }
  await open(911, { 913: ["sine"], 911: ["axis"], 942: null }, from);
  expect(screen.queryByRole("link", { name: /Practice tangent/ })).toBeNull();
  expect(screen.getByRole("link", { name: /Return to Topic 3.3/ })).toBeVisible();
});

it.each(["guided", "independent"])(
  "preserves the %s origin on all three separate prerequisite checks",
  async (kind) => {
    for (const [id, , topic, , check] of dashboardChecks) {
      if (!check) continue;
      const exercise = id + "-" + kind + "_practice";
      for (const errors of [{}, { [check.row]: [] }]) {
        const view = await open(check.row, errors, { exercise });
        expect(access).toHaveBeenLastCalledWith(
          "student",
          expect.anything(),
          path(check.row) + "?exercise=" + exercise,
        );
        expect(
          screen.getByRole("link", { name: "Return to " + kind + " practice" }),
        ).toHaveAttribute("href", base + topic + "#" + exercise);
        view.unmount();
      }
    }
  },
);
