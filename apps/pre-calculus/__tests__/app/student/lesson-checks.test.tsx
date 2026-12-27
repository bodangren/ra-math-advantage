import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { dashboardChecks } from "@/lib/practice/dashboard-checks";
import { lessonChecks } from "@/lib/lesson-checks";
import TransferPage from "@/app/student/lessons/[topic]/checks/[row]/page";
import LessonPage from "@/app/student/lessons/[topic]/page";
import { circleTransfer } from "@/lib/practice/circle-transfer";
import { answerTransfer } from "./answerTransfer";

const query = vi.hoisted(() => vi.fn());
const auth = vi.hoisted(() => vi.fn(async () => ({ sub: "student" })));
vi.mock("next/navigation", () => ({
  useRouter: () => ({}),
  notFound: () => {
    throw Error("No lesson");
  },
}));
vi.mock("@/components/student/TopicPractice", () => ({
  loadTopicPractice: async () => ({
    practice: null,
    selectedState: { nodeId: dashboardChecks[5][0] },
  }),
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: auth,
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: {
    activities: {
      getApprovedTopic11WorkedSource: "source",
      getTopic11LearnerDeliveryState: "state",
      getApprovedPrecalculusPilot: "pilot",
      getSavedTopic11Practice: "results",
    },
    course: { getLesson: "getLesson", getTransferPractice: "check" },
  },
}));

vi.mock("@/components/course/LessonResponse", () => ({ LessonResponse: () => null }));
vi.mock("@/components/student/PrecalculusTopic11DailyCurriculumPilot", () => ({}));
vi.mock("@/components/student/PrecalculusMasteryAdvantagePilot", () => ({
  PrecalculusMasteryAdvantagePilot: () => null,
}));
it.each([
  ["1.1", 2],
  ["1.2", 6],
  ["2.1", 1],
  ["2.6", 2],
  ["1.3", 2],
  ["1.4", 5],
  ["2.13", 1],
  ["4.14", 1],
  ["1.5", 3],
  ["1.05", 3],
  ["1.10", 1],
  ["2.10", 1],
  ["3.3", 1],
  ["3.13", 2],
  ["3.15", 1],
  ["4.3", 2],
  ["4.13", 1],
  ["1.9", 0],
] as const)("uses the published topic number for %s", async (topic, count) => {
  query.mockResolvedValueOnce({
    title: "Lesson",
    phases: [{ _id: "ex", title: "Explore", sections: [], responses: [] }],
  });
  if (topic === "1.1")
    query
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(null);
  render(await LessonPage({ params: Promise.resolve({ topic }) }));
  const region = screen.queryByRole("region", { name: "Optional practice" });
  if (!count) {
    expect(region).toBeNull();
    expect(document.getElementById("optional-practice")).toBeNull();
    return;
  }
  expect(document.getElementById("optional-practice")).toBe(region);
  expect(region).toHaveAttribute("tabindex", "-1");
  for (let i = 1; i <= count; i++)
    expect(region!.querySelector("summary#optional-practice-" + i)).not.toBeNull();
  expect(within(region!).getAllByText("Try the problem")).toHaveLength(count);
  expect(region!.querySelector("a")!.hash).toBe(
    "#" + screen.getByRole("navigation", { name: "Lesson phases" }).id,
  );
});
it("keeps the lesson and its navigation before both sets of optional checks", async () => {
  query.mockResolvedValueOnce({
    title: "Lesson",
    phases: [
      { _id: "start", title: "Explore", sections: [], responses: [] },
      { _id: "end", title: "Reflection", sections: [], responses: [] },
    ],
    transferChecks: [{ row: 1, title: "Check a skill" }],
  });
  render(await LessonPage({ params: Promise.resolve({ topic: "1.2" }) }));
  const start = screen.getByRole("navigation", { name: "Lesson phases" });
  const end = screen.getByRole("heading", { name: "Reflection" });
  const optional = screen.getByRole("region", { name: "Optional practice" });
  const independent = screen.getByRole("navigation", { name: "Independent skill checks" });
  expect(start).toHaveAttribute("tabindex", "-1");
  expect(within(start).getByRole("link", { name: "Reflection" })).toHaveAttribute(
    "href",
    "#phase-end",
  );
  expect(start.compareDocumentPosition(end)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(end.compareDocumentPosition(optional)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(end.compareDocumentPosition(independent)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(within(independent).getByRole("link")).toHaveAttribute(
    "href",
    "/student/lessons/1.2/checks/1",
  );
  expect(optional.querySelector("a")).toHaveAttribute("href", "#" + start.id);
});

it.each([
  ["1.8", "Rational zeros self-check"],
  ["3.8", "Tangent self-check"],
])("keeps the optional self-check after the last phase in %s", async (topic, name) => {
  query.mockResolvedValueOnce({
    title: "Lesson",
    phases: [
      {
        _id: "start",
        title: "Practice",
        sections: [],
        responses: [],
        canReviewRationalZeros: true,
      },
      { _id: "end", title: "Reflection", sections: [], responses: [] },
    ],
  });
  render(await LessonPage({ params: Promise.resolve({ topic }) }));
  const end = screen.getByRole("heading", { name: "Reflection" });
  const optional = screen.getByRole("region", { name });
  expect(end.compareDocumentPosition(optional)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  const link = within(optional).getByRole("link");
  expect(document.querySelector(link.getAttribute("href")!)).toHaveAttribute("tabindex", "-1");
});

it("does not carry self-check answers into a replacement written phase", async () => {
  const lesson = async (_id: string) => {
    query.mockResolvedValueOnce({
      title: "Lesson",
      phases: [
        { _id, title: "Practice", sections: [], responses: [], canReviewRationalZeros: true },
      ],
    });
    return LessonPage({ params: Promise.resolve({ topic: "1.8" }) });
  };
  const view = render(await lesson("first"));
  const answer = () => screen.getByRole("radio", { name: "2 only" });
  fireEvent.click(answer());
  view.rerender(await lesson("first"));
  expect(answer()).toBeChecked();
  view.rerender(await lesson("replacement"));
  expect(answer()).not.toBeChecked();
});

it("offers no check if the topic is unavailable", async () => {
  query.mockResolvedValueOnce(null);
  await expect(LessonPage({ params: Promise.resolve({ topic: "1.10" }) })).rejects.toThrow(
    "No lesson",
  );
});

it.each([
  ["1.2", 6],
  ["2.1", 1],
  ["2.6", 2],
  ["1.4", 5],
  ["1.5", 1],
] as const)(
  "opens the linked step for %s and keeps its answer on rerender",
  async (topic, number) => {
    window.history.replaceState(null, "", "#optional-practice-" + number);
    try {
      const lesson = async () => {
        query.mockResolvedValueOnce({
          title: "Lesson",
          phases: [{ _id: "ex", title: "Explore", sections: [], responses: [] }],
        });
        return LessonPage({ params: Promise.resolve({ topic }) });
      };
      const view = render(await lesson());
      const check = lessonChecks[topic][number - 1];
      const panel = screen.getByText(check.title).closest("details")!;
      expect(panel.open).toBe(true);
      expect(document.querySelectorAll("#optional-practice details[open]")).toHaveLength(1);
      expect(document.activeElement?.textContent).toBe(check.step.prompt);
      expect(panel).not.toHaveTextContent("Teacher recommendation");
      expect(panel).not.toHaveTextContent(check.entry.explanation);
      expect(panel).toHaveTextContent(check.earlierLesson);
      const card = within(panel);
      fireEvent.click(card.getByRole("radio", { name: check.step.answer }));
      view.rerender(await lesson());
      expect(card.getByRole("radio", { name: check.step.answer })).toBeChecked();
      fireEvent.click(card.getByRole("button", { name: "Check answer" }));
      fireEvent.click(card.getByRole("button", { name: "Try a new problem" }));
      expect(document.activeElement?.textContent).toBe(check.returnTask.prompt);
      expect(card.getByRole("link")).toHaveAttribute(
        "href",
        "#" + screen.getByRole("navigation", { name: "Lesson phases" }).id,
      );
    } finally {
      window.history.replaceState(null, "", "/");
    }
  },
);

it("opens shared coordinates at their published topic and keeps the polar work separate", async () => {
  query.mockResolvedValueOnce({
    title: "Polar",
    phases: [],
    transferChecks: [{ row: 912, title: "Convert coordinates", sourceTopic: "3.3" }],
  });
  render(await LessonPage({ params: Promise.resolve({ topic: "3.13" }) }));
  const nav = screen.getByRole("navigation", { name: "Independent skill checks" });
  expect(within(nav).getByRole("link", { name: /Topic 3.3.*Convert coordinates/ })).toHaveAttribute(
    "href",
    "/student/lessons/3.3/checks/912?from=3.13",
  );
  expect(nav).toHaveTextContent(/negative radii and complex numbers separately/);
  expect(
    within(screen.getByRole("region", { name: "Optional practice" })).getAllByText(
      "Try the problem",
    ),
  ).toHaveLength(2);
});

const polar = {
  topic: "3.13",
  transferChecks: [{ row: 912, sourceTopic: "3.3" }],
};
const coordinatePath = "/student/lessons/3.3/checks/912";
const polarReturn = { name: "Return to Topic 3.13" };
const coordinates = circleTransfer(912, 0)!;

async function openCoordinates(from?: string | string[], origin: unknown = polar, row = 912) {
  query.mockReset().mockResolvedValueOnce({
    topic: "3.3",
    row,
    nodeId: "coordinates",
    title: "Convert coordinates",
    attempt: 1,
    last: null,
    ...coordinates,
  });
  if (origin instanceof Error) query.mockRejectedValueOnce(origin);
  else query.mockResolvedValueOnce(origin);
  return render(
    await TransferPage({
      params: Promise.resolve({ topic: "3.3", row: String(row) }),
      searchParams: Promise.resolve({ from }),
    }),
  );
}

it("preserves the polar lesson through sign-in and a second coordinate question", async () => {
  const path = coordinatePath + "?from=3.13";
  await openCoordinates("3.13");
  expect(auth).toHaveBeenLastCalledWith(path);
  expect(query).toHaveBeenLastCalledWith("getLesson", { learnerId: "student", unit: 3, topic: 13 });
  const href = "/student/lessons/3.13#optional-practice";
  expect(screen.getByRole("link", polarReturn)).toHaveAttribute("href", href);
  const saved = answerTransfer(coordinates, "direction");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(saved)));
  try {
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
    });
    expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      path,
    );
    expect(screen.getByRole("link", polarReturn)).toHaveAttribute("href", href);
    expect(screen.getByText(/Result · 3\/4/)).toBeVisible();
  } finally {
    vi.unstubAllGlobals();
    query.mockReset();
  }
});

it("keeps coordinate practice available without an active return route", async () => {
  for (const source of [
    null,
    new Error("Unavailable"),
    { ...polar, transferChecks: [] },
    { ...polar, topic: "3.14" },
  ]) {
    const view = await openCoordinates("3.13", source);
    expect(screen.queryByRole("link", polarReturn)).toBeNull();
    expect(screen.getByRole("link", { name: "Return to Topic 3.3" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
    view.unmount();
  }
  query.mockReset();
});

it("checks the origin only for the shared coordinate route", async () => {
  for (const from of [undefined, "3.14", ["3.13"], "3.13"]) {
    const row = from === "3.13" ? 913 : 912;
    const view = await openCoordinates(from, polar, row);
    expect(auth).toHaveBeenLastCalledWith("/student/lessons/3.3/checks/" + row);
    expect(query.mock.calls).toEqual(
      (row === 913 ? [913, 911] : [912]).map((id) => ["check", { learnerId: "student", row: id }]),
    );
    expect(screen.queryByRole("link", polarReturn)).toBeNull();
    view.unmount();
  }
  query.mockReset();
});

async function openExerciseCheck(topic: string, exercise: string | string[]) {
  query.mockResolvedValueOnce({ title: "Practice", phases: [] });
  if (topic === "1.1")
    query
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce(null);
  render(
    await LessonPage({
      params: Promise.resolve({ topic }),
      searchParams: Promise.resolve({ exercise }),
    }),
  );
}

it.each(
  dashboardChecks
    .filter(([, , topic, index]) => !(topic === "1.1" && index === 0))
    .map(([node, , topic, index]) => ({ node, topic, index })),
)(
  "returns from the matching panel to the exact exercise for $node",
  async ({ node, topic, index }) => {
    const anchor = node + "-independent_practice";
    await openExerciseCheck(topic, anchor);
    const panel = document.getElementById("optional-practice-" + (index + 1))!.closest("details")!;
    fireEvent.click(panel.querySelector("summary")!);
    const link = within(panel).getByRole("link", { name: "Return to the exercise" });
    expect(link).toHaveAttribute(
      "href",
      "/student/lessons/" + node.split(".").slice(3, 5).join(".") + "#" + anchor,
    );
    expect(screen.getAllByText("Return to the exercise")).toHaveLength(1);
  },
);

it("returns to Guided practice when it opened the earlier check", async () => {
  const anchor =
    "math.precalc.skill.1.6.determine-polynomial-end-behavior-from-equations-guided_practice";
  await openExerciseCheck("1.4", anchor);
  expect(auth).toHaveBeenLastCalledWith("/student/lessons/1.4?exercise=" + anchor);
  expect(screen.getByText("Return to the exercise")).toHaveAttribute(
    "href",
    "/student/lessons/1.6#" + anchor,
  );
});

it.each([
  ["1.2", "//elsewhere.example"],
  ["1.2", dashboardChecks[4][0] + "-guided_practice"],
  ["1.2", dashboardChecks[0][0] + "-worked_example"],
  ["1.2", [dashboardChecks[0][0] + "-guided_practice", dashboardChecks[1][0] + "-guided_practice"]],
  ["1.1", dashboardChecks[5][0] + "-independent_practice"],
] as const)(
  "keeps the lesson link for an unavailable or invalid exercise in %s",
  async (topic, exercise) => {
    await openExerciseCheck(topic, typeof exercise === "string" ? exercise : [...exercise]);
    expect(screen.queryByText("Return to the exercise")).toBeNull();
    expect(screen.getAllByText("Return to the lesson")[0]).toHaveAttribute(
      "href",
      "#lesson-phases",
    );
  },
);

it("links only to the available Topic 1.1 interval exercise", async () => {
  const nodeId = dashboardChecks[5][0];
  for (const mode of ["independent_practice", "guided_practice"]) {
    query
      .mockResolvedValueOnce({ title: "Intervals", phases: [] })
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce("ready_for_practice")
      .mockResolvedValueOnce([
        { mode: "independent_practice", stableActivityId: nodeId + ".independent_practice" },
      ])
      .mockResolvedValueOnce(null);
    const exercise = nodeId + "-" + mode;
    const view = render(
      await LessonPage({
        params: Promise.resolve({ topic: "1.1" }),
        searchParams: Promise.resolve({ exercise }),
      }),
    );
    if (mode === "independent_practice")
      expect(screen.getByText("Return to the exercise")).toHaveAttribute(
        "href",
        "/student/lessons/1.1#" + exercise,
      );
    else expect(screen.queryByText("Return to the exercise")).toBeNull();
    view.unmount();
  }
});

it.each([
  ["2.6", "L with 2, 1, 2", "4", "A", "L with 1, 0, 0", "−3"],
  ["2.6", "Q with 1, 1, 1", "3", "4", "Q with 0, 2, 1", "7"],
  [
    "2.7",
    "49 − 5√t, 0 ≤ t ≤ 9.8, (49 − 5√8) m",
    "14",
    "22",
    "12/√(40 − 4t), 0 ≤ t ≤ 10, 3",
    "√(2x − 6), x ≥ 3",
  ],
])(
  "checks the operation missed on %s for %s and switches after a different error",
  async (topic, entry, miss, retry, second, correction) => {
    query.mockResolvedValueOnce({ title: "Lesson", phases: [] });
    render(await LessonPage({ params: Promise.resolve({ topic }) }));
    const summary = document.getElementById("optional-practice-1")!;
    fireEvent.click(summary);
    const panel = within(summary.closest("details")!);
    const answer = (name: string, next: string) => {
      fireEvent.click(panel.getByRole("radio", { name }));
      fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
      fireEvent.click(panel.getByRole("button", { name: next }));
    };
    answer(entry, "Check an earlier step");
    answer(miss, "Try the step again");
    answer(retry, "Try a new problem");
    answer(second, "Check an earlier step");
    answer(correction, "Check the method on a fresh problem");
    const confirmation = lessonChecks[topic][0].confirmation!;
    expect(document.activeElement?.textContent).toBe(confirmation.prompt);
    fireEvent.click(panel.getByRole("radio", { name: confirmation.answer }));
    fireEvent.click(panel.getByRole("button", { name: "Check answer" }));
    expect(panel.getByText("Correct.")).toBeVisible();
    expect(panel.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
      "href",
      "#lesson-phases",
    );
  },
);
