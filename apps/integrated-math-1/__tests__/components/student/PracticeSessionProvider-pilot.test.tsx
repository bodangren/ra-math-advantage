import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import {
  generateIM1VerbalToNumericalOutput,
  projectIM1VerbalToNumerical,
} from "@math-platform/math-content/knowledge-space";
import { describe, expect, it, vi } from "vitest";

import { PracticeSessionProvider } from "@/components/student/PracticeSessionProvider";
import { IM1_TRANSLATION_NODE_ID, submitTranslationPilotHandler } from "@/convex/activities";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const workedReceipt = { kind: "acknowledged", submissionId: "saved-1", evidencePersisted: false };
const modes = ["worked_example", "guided_practice", "independent_practice"] as const;
const seeds = [1101, 1110, 1103] as const;
const approvedPublication = {
  nodes: [
    {
      id: IM1_TRANSLATION_NODE_ID,
      kind: "skill",
      reviewStatus: "approved",
      independentPracticeReady: true,
    },
  ],
  blueprints: [{ nodeId: IM1_TRANSLATION_NODE_ID, reviewStatus: "approved" }],
};

function testRuntime() {
  const answers = modes.map(
    (_, index) =>
      (
        generateIM1VerbalToNumericalOutput({
          nodeId: IM1_TRANSLATION_NODE_ID,
          seed: seeds[index],
          difficulty: 1,
        }).data.acceptedExpressions as string[]
      )[0],
  );
  const activities = modes.map((mode, index) => ({
    _id: `activity-${index + 1}`,
    activityId: `activity-${index + 1}`,
    stableActivityId: `${IM1_TRANSLATION_NODE_ID}.${mode}`,
    masteryNodeId: IM1_TRANSLATION_NODE_ID,
    mode,
    learningEvidenceMode: mode,
    componentKey: "fill-in-the-blank",
    generatorSeed: seeds[index],
    generatorDifficulty: 1,
    srsEligible: mode === "independent_practice",
    approval: { status: "approved" },
    props: projectIM1VerbalToNumerical(
      { nodeId: IM1_TRANSLATION_NODE_ID, seed: seeds[index], difficulty: 1 },
      mode,
      `${IM1_TRANSLATION_NODE_ID}.${mode}`,
    ).props,
  }));
  const tables: Record<string, Array<Record<string, unknown>>> = {
    profiles: [{ _id: "student-1", role: "student" }],
    auth_credentials: [{ _id: "credential", profileId: "student-1", isActive: true }],
    activities,
    activity_submissions: [],
    learning_evidence: [],
    srs_cards: [],
    srs_review_log: [],
  };
  let sequence = 0;
  const db = {
    get: async (id: string) =>
      Object.values(tables)
        .flat()
        .find((row) => row._id === id) ?? null,
    query: (table: string) => {
      let selected = [...tables[table]];
      const chain = {
        eq(field: string, value: unknown) {
          selected = selected.filter((row) => row[field] === value);
          return chain;
        },
      };
      const result = {
        unique: async () => selected[0] ?? null,
        first: async () => selected[0] ?? null,
        collect: async () => selected,
        take: async (count: number) => selected.slice(0, count),
        order(direction: string) {
          if (direction === "desc") selected.reverse();
          return result;
        },
        async *[Symbol.asyncIterator]() {
          yield* selected;
        },
      };
      return {
        withIndex(_name: string, select: (q: typeof chain) => unknown) {
          select(chain);
          return result;
        },
      };
    },
    insert: async (table: string, value: Record<string, unknown>) => {
      const id = `${table}_${++sequence}`;
      tables[table].push({ _id: id, ...value });
      return id;
    },
  };
  return { answers, activities, ctx: { db }, tables };
}

describe("PracticeSessionProvider pilot flow", () => {
  it("prepends the first exposure and preserves the existing queue", async () => {
    const runtime = testRuntime();
    const queue = [
      {
        activityId: "activity-3",
        componentKey: "fill-in-the-blank",
        props: {},
        card: { objectiveId: "duplicate-pilot-objective" },
      },
      {
        activityId: "queue-activity",
        componentKey: "queue-component",
        props: {},
        card: { objectiveId: "queue-objective" },
      },
    ] as never;
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(workedReceipt), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            kind: "graded",
            score: 1,
            maxScore: 1,
            evidencePersisted: true,
            masteryBearing: true,
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            kind: "graded",
            score: 1,
            maxScore: 1,
            evidencePersisted: true,
            masteryBearing: true,
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PracticeSessionProvider
        session={{ sessionId: "session-1" } as never}
        queue={queue}
        studentId="student-1"
        pilotActivities={runtime.activities as never}
      />,
    );
    function checkPrompt() {
      expect(screen.getByRole("heading", { name: "Daily practice" })).toBeVisible();
      expect(screen.queryByRole("heading", { name: "Fill in the Blank" })).toBeNull();
      expect(screen.getByText(/Write a numerical expression for/)).toBeVisible();
      expect(screen.queryByText(/Blank 1/)).toBeNull();
    }
    function checkField() {
      checkPrompt();
      expect(screen.getByText("Your expression")).toBeVisible();
      expect(screen.getByRole("textbox")).toHaveAccessibleName(
        /^Your expression .*Write a numerical expression for/,
      );
      expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
    }
    checkPrompt();
    fireEvent.click(screen.getByRole("button", { name: "Continue to guided practice" }));
    await screen.findByRole("textbox");
    checkField();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: runtime.answers[1] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Finish" }));
    await screen.findByText(/product of 17 and the difference/);
    checkField();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: runtime.answers[2] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText(/activity is unavailable/i)).toBeVisible();
    expect(screen.queryByText("queue-objective")).toBeNull();
    vi.unstubAllGlobals();
  });
  it.each([
    [500, {}],
    [200, { kind: "acknowledged" }],
    [200, { ...workedReceipt, submissionId: " " }],
    [200, { ...workedReceipt, evidencePersisted: true }],
    [200, { ...workedReceipt, score: 1 }],
  ])(
    "keeps Worked visible after a save failure and retries the same acknowledgement (%i, %j)",
    async (status, response) => {
      const runtime = testRuntime();
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify(response), { status }))
        .mockResolvedValueOnce(new Response(JSON.stringify(workedReceipt), { status: 200 }));
      vi.stubGlobal("fetch", fetchMock);
      render(
        <PracticeSessionProvider
          session={{ sessionId: "session-1" } as never}
          queue={[]}
          studentId="student-1"
          pilotActivities={runtime.activities as never}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Continue to guided practice" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Unable to save the practice response",
      );
      expect(screen.getByText(/sum of 16 and 17, divided by 12/)).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Continue to guided practice" }));
      await screen.findByRole("textbox");
      expect(fetchMock.mock.calls[0][1].headers["Idempotency-Key"]).toBe(
        fetchMock.mock.calls[1][1].headers["Idempotency-Key"],
      );
      vi.unstubAllGlobals();
    },
  );

  it.each(modes)(
    "retries a stalled %s save without duplicating the stored result",
    async (mode) => {
      const runtime = testRuntime();
      const index = modes.indexOf(mode);
      const slow = new AbortController();
      const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(slow.signal);
      const send = vi.fn(async (url: string, init: RequestInit) => {
        const result = await submitTranslationPilotHandler(
          runtime.ctx as never,
          {
            userId: "student-1",
            activityId: url.split("/").at(-2),
            idempotencyKey: (init.headers as Record<string, string>)["Idempotency-Key"],
            ...JSON.parse(init.body as string),
          },
          approvedPublication,
        );
        if (send.mock.calls.length > 1) return Response.json(result);
        const waiting = new Promise<never>((_, reject) =>
          init.signal?.addEventListener("abort", () => reject(init.signal?.reason)),
        );
        return mode === "guided_practice" ? { ok: true, json: () => waiting } : waiting;
      });
      vi.stubGlobal("fetch", send);
      try {
        render(
          <PracticeSessionProvider
            session={{ sessionId: "session-1" } as never}
            queue={[]}
            studentId="student-1"
            pilotActivities={runtime.activities.slice(index) as never}
          />,
        );
        const button = (name: string) => screen.getByRole("button", { name });
        const answer = mode === "independent_practice" ? "17*6-2" : runtime.answers[index];
        if (index > 0) fireEvent.change(screen.getByRole("textbox"), { target: { value: answer } });
        if (index === 1) fireEvent.click(button("Check answer"));
        const submit = button(["Continue to guided practice", "Finish", "Check answer"][index]);
        fireEvent.click(submit);
        await waitFor(() => expect(runtime.tables.activity_submissions).toHaveLength(1));
        expect(submit).toBeDisabled();
        expect(timeout).toHaveBeenCalledWith(30_000);
        expect(send.mock.calls[0][1].signal).toBe(slow.signal);
        slow.abort(new DOMException("Timeout", "TimeoutError"));
        expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
        expect(submit).toBeEnabled();
        if (index > 0) expect(screen.getByRole("textbox")).toHaveValue(answer);
        fireEvent.click(submit);
        if (index === 0) await screen.findByRole("textbox");
        if (index === 1) await screen.findByText(/product of 17 and the difference/);
        if (index === 2) await screen.findByText("Check operations and grouping");
        const [first, retry] = send.mock.calls;
        expect(retry[1].signal).not.toBe(slow.signal);
        expect(retry[1].signal?.aborted).toBe(false);
        expect(retry).toEqual([first[0], { ...first[1], signal: retry[1].signal }]);
        expect(runtime.tables.activity_submissions).toHaveLength(1);
        expect(runtime.tables.learning_evidence).toHaveLength(index === 0 ? 0 : 1);
        expect(screen.queryByText(/could not confirm/i)).toBeNull();
      } finally {
        timeout.mockRestore();
        vi.unstubAllGlobals();
      }
    },
  );

  it("uses durable server results through all modes and gives a correction a new key", async () => {
    const runtime = testRuntime();
    let releaseFirst!: () => void;
    const firstRequest = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      if (fetchMock.mock.calls.length === 1) await firstRequest;
      const activityId = url.split("/").at(-2)!;
      const body = JSON.parse(init.body as string) as {
        rawResponse: string;
        hintsUsed: number;
        revealStepsSeen: number;
      };
      const result = await submitTranslationPilotHandler(
        runtime.ctx as never,
        {
          userId: "student-1",
          activityId,
          idempotencyKey: (init.headers as Record<string, string>)["Idempotency-Key"],
          ...body,
        } as never,
        approvedPublication,
      );
      return new Response(JSON.stringify(result), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PracticeSessionProvider
        session={{ sessionId: "session-1" } as never}
        queue={[]}
        studentId="student-1"
        pilotActivities={runtime.activities as never}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Continue to guided practice" }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/sum of 16 and 17, divided by 12/)).toBeInTheDocument();
    releaseFirst();
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Continue to guided practice" }),
      ).not.toBeInTheDocument(),
    );

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "wrong grouping" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    const hint = screen.getByRole("button", { name: "Show Hint" });
    fireEvent.click(hint);
    expect(screen.getByText(/sum.*addition.*divided by.*division/)).toBeVisible();
    fireEvent.click(hint);
    expect(screen.getByText("Which numbers belong in the sum before you divide?")).toBeVisible();
    expect(hint).toBeDisabled();
    expect(screen.queryByText(/9\s*\+\s*11/)).toBeNull();
    expect(screen.getByRole("textbox")).toHaveValue("wrong grouping");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: runtime.answers[1] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Finish" }));
    expect(await screen.findByText(/product of 17 and the difference/)).toBeVisible();

    const independentInput = screen.getByRole("textbox");
    fireEvent.change(independentInput, { target: { value: "wrong grouping" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/saved.*try again/i);
    expect(screen.getByText("Check operations and grouping")).toBeVisible();
    fireEvent.change(independentInput, { target: { value: runtime.answers[2] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));

    const wrongRequest = fetchMock.mock.calls[2][1] as RequestInit;
    const correctedRequest = fetchMock.mock.calls[3][1] as RequestInit;
    expect((wrongRequest.headers as Record<string, string>)["Idempotency-Key"]).not.toBe(
      (correctedRequest.headers as Record<string, string>)["Idempotency-Key"],
    );
    const bodies = fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string));
    expect(bodies[0]).not.toHaveProperty("prompt");
    expect(bodies[1]).not.toHaveProperty("attemptNumber");
    expect(bodies[1]).toMatchObject({ hintsUsed: 2, revealStepsSeen: 0 });
    expect(bodies[2]).toMatchObject({
      attemptNumber: 1,
      prompt: runtime.activities[2].props.template,
    });
    expect(bodies[3]).toMatchObject({
      attemptNumber: 2,
      prompt: runtime.activities[2].props.template,
    });
    expect(runtime.tables.activity_submissions).toHaveLength(4);
    expect(runtime.tables.activity_submissions[0]).not.toHaveProperty("score");
    expect(runtime.tables.activity_submissions.slice(1).map((row) => row.score)).toEqual([1, 0, 1]);
    expect(
      runtime.tables.activity_submissions
        .slice(1)
        .map((row) => (row.submissionData as { rawResponse: string }).rawResponse),
    ).toEqual([runtime.answers[1], "wrong grouping", runtime.answers[2]]);
    expect(await screen.findByText(/corrected this expression/i)).toBeVisible();
    expect(runtime.tables.learning_evidence).toHaveLength(3);
    expect(runtime.tables.learning_evidence.map((row) => row.mode)).toEqual([
      "guided_practice",
      "independent_practice",
      "independent_practice",
    ]);
    expect(
      runtime.tables.learning_evidence.map(
        (row) => (row.gradedEvidence as { score: number }).score,
      ),
    ).toEqual([1, 0, 1]);
    expect(
      runtime.tables.learning_evidence.every(
        (row) =>
          row.learnerId === "student-1" &&
          row.nodeId === IM1_TRANSLATION_NODE_ID &&
          row.masteryBearing === false,
      ),
    ).toBe(true);
    vi.unstubAllGlobals();
  });
});

it("offers lessons and the dashboard in an empty session without showing identifiers", () => {
  render(
    <PracticeSessionProvider
      session={{ sessionId: "session-1" } as never}
      queue={[]}
      studentId="student-1"
    />,
  );
  expect(screen.queryByText("session-1")).toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent(/no practice is due/i);
  expect(screen.getByRole("link", { name: "Choose a lesson" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
  expect(screen.getByRole("link", { name: /dashboard/i })).toHaveAttribute(
    "href",
    "/student/dashboard",
  );
});

function independent() {
  const view = render(
    <PracticeSessionProvider
      session={{ sessionId: "session-1" } as never}
      queue={[testRuntime().activities[2]] as never}
      studentId="student-1"
    />,
  );
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "17*6-2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  return view;
}
it("shuffles both support questions once per visit, never when the student retries", async () => {
  const send = vi.fn(async () =>
    Response.json({ kind: "graded", score: 0, maxScore: 1, evidencePersisted: true }),
  );
  vi.stubGlobal("fetch", send);
  const options = () =>
    Array.from(
      screen.getByRole("region", { name: "Translation review" }).querySelectorAll("button"),
      (button) => button.textContent,
    );
  const visit = async (random: number) => {
    const view = independent();
    const start = await screen.findByRole("button", { name: "Check operations and grouping" });
    const draw = vi.spyOn(Math, "random").mockReturnValue(random);
    try {
      fireEvent.click(start);
    } finally {
      draw.mockRestore();
    }
    const operation = options();
    expect([...operation].sort()).toEqual([
      "Addition",
      "Division",
      "Multiplication",
      "Subtraction",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Division" }));
    expect(options()).toEqual(operation);
    fireEvent.click(screen.getByRole("button", { name: "Multiplication" }));
    const grouping = options();
    expect([...grouping].sort()).toEqual(["3 × 11 − 4", "3 × (11 − 4)", "3 + (11 − 4)"].sort());
    fireEvent.click(screen.getByRole("button", { name: "3 + (11 − 4)" }));
    expect(options()).toEqual(grouping);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "17*6-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("button", { name: "3 × (11 − 4)" });
    expect(options()).toEqual(grouping);
    view.unmount();
    return [operation.indexOf("Multiplication"), grouping.indexOf("3 × (11 − 4)")];
  };
  try {
    const first = await visit(0);
    const second = await visit(0.99);
    expect(first[0]).not.toBe(second[0]);
    expect(first[1]).not.toBe(second[1]);
    expect(send).toHaveBeenCalledTimes(4);
  } finally {
    vi.unstubAllGlobals();
  }
});
it("checks the operation and grouping separately and records a supported retry", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 0, maxScore: 1, evidencePersisted: true }),
    )
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: true }),
    );
  vi.stubGlobal("fetch", send);
  try {
    independent();
    fireEvent.click(await screen.findByRole("button", { name: "Check operations and grouping" }));
    fireEvent.click(screen.getByRole("button", { name: "Addition" }));
    expect(screen.getByText(/product means multiplication/i)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Multiplication" }));
    fireEvent.click(screen.getByRole("button", { name: "3 × 11 − 4" }));
    expect(screen.getByText(/parentheses/i)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "3 × (11 − 4)" }));
    expect(send).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("textbox")).toHaveFocus();
    expect(screen.getByRole("textbox")).toHaveValue("17*6-2");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: testRuntime().answers[2] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText(/correct with help/i)).toBeVisible();
    expect(JSON.parse(send.mock.calls[1][1].body).hintsUsed).toBe(1);
    expect(screen.queryByText("Practice complete.")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  { score: 0, maxScore: 0, evidencePersisted: true },
  { score: 2, maxScore: 1, evidencePersisted: true },
  { score: 1, maxScore: 1, evidencePersisted: false },
])("keeps the question open after an invalid grade %j", async (grade) => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValueOnce(Response.json({ kind: "graded", ...grade })),
  );
  try {
    independent();
    expect(await screen.findByRole("alert")).toHaveTextContent(/not saved/i);
    expect(screen.queryByText("Check operations and grouping")).toBeNull();
    expect(screen.queryByText("Practice complete.")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([401, 503])("keeps the earlier step and correction after a %i response", async (status) => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 0, maxScore: 1, evidencePersisted: true }),
    )
    .mockResolvedValueOnce(new Response(null, { status }))
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: true }),
    );
  vi.stubGlobal("fetch", send);
  try {
    independent();
    fireEvent.click(await screen.findByRole("button", { name: "Check operations and grouping" }));
    fireEvent.click(screen.getByRole("button", { name: "Multiplication" }));
    fireEvent.click(screen.getByRole("button", { name: "3 × 11 − 4" }));
    const answer = testRuntime().answers[2];
    fireEvent.change(screen.getByRole("textbox"), { target: { value: answer } });
    const check = screen.getByRole("button", { name: "Check answer" });
    fireEvent.click(check);
    await screen.findByText(/not saved/i);
    expect(screen.getByRole("textbox")).toHaveValue(answer);
    expect(screen.getByText(/Put the difference in parentheses/i)).toBeVisible();
    expect(screen.queryByText(/answer was saved/i)).toBeNull();
    const link = screen.queryByRole("link", { name: "Sign in again" });
    if (status === 401) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("href", "/auth/login");
    } else expect(link).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "3 × (11 − 4)" }));
    fireEvent.click(check);
    await screen.findByText(/correct with help/i);
    expect(screen.queryByText("Sign in again")).toBeNull();
    expect(screen.queryByRole("region", { name: "Translation review" })).toBeNull();
    const [, first, retry] = send.mock.calls;
    expect(retry[1].signal).not.toBe(first[1].signal);
    expect(retry).toEqual([first[0], { ...first[1], signal: retry[1].signal }]);
    expect(send.mock.calls[2][1].headers["x-lesson-user"]).toBe("student-1");
    expect(JSON.parse(send.mock.calls[2][1].body)).toMatchObject({
      rawResponse: answer,
      hintsUsed: 1,
      attemptNumber: 2,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});

it("retries the same request after a lost reply and gives an edited response a new key", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 0, maxScore: 1, evidencePersisted: true }),
    )
    .mockRejectedValueOnce(new Error("lost reply"))
    .mockRejectedValueOnce(new Error("lost reply"))
    .mockResolvedValueOnce(
      Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: true }),
    );
  vi.stubGlobal("fetch", send);
  try {
    independent();
    await screen.findByText("Check operations and grouping");
    const submit = screen.getByRole("button", { name: "Check answer" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "17*6-3" } });
    fireEvent.click(submit);
    await screen.findByText(/not saved/i);
    expect(screen.queryByText(/answer was saved/i)).toBeNull();
    fireEvent.click(submit);
    await waitFor(() => expect(send).toHaveBeenCalledTimes(3));
    await screen.findByText(/not saved/i);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: testRuntime().answers[2] } });
    fireEvent.click(submit);
    await screen.findByText(/corrected this expression/i);
    const keys = send.mock.calls.map((call) => call[1].headers["Idempotency-Key"]);
    expect(keys[1]).toBe(keys[2]);
    expect(keys[2]).not.toBe(keys[3]);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("resumes Guided after Worked and opens Independent before the remaining queue", async () => {
  const { activities, answers } = testRuntime();
  const send = vi.fn().mockResolvedValueOnce(
    Response.json({
      kind: "graded",
      score: 1,
      maxScore: 1,
      evidencePersisted: true,
      masteryBearing: false,
    }),
  );
  vi.stubGlobal("fetch", send);
  try {
    render(
      <PracticeSessionProvider
        session={{ sessionId: "session-1" } as never}
        queue={[activities[2]] as never}
        studentId="student-1"
        pilotActivities={activities.slice(1)}
      />,
    );
    expect(screen.getByText(/sum of 9 and 11/)).toBeVisible();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: answers[1] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Finish" }));
    expect(await screen.findByText(/product of 17 and the difference/)).toBeVisible();
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("offers only the new Independent attempt after teacher confirmation", async () => {
  const independent = testRuntime().activities[2];
  const send = vi.fn().mockResolvedValueOnce(
    Response.json({
      kind: "graded",
      score: 1,
      maxScore: 1,
      evidencePersisted: true,
      masteryBearing: true,
    }),
  );
  vi.stubGlobal("fetch", send);
  try {
    render(
      <PracticeSessionProvider
        session={{ sessionId: "session-1" } as never}
        queue={[independent] as never}
        studentId="student-1"
        pilotActivities={[independent] as never}
      />,
    );
    expect(screen.queryByRole("link", { name: "Choose a lesson" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Continue to guided practice" })).toBeNull();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: testRuntime().answers[2] } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Practice complete.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Choose a lesson" })).toBeNull();
    expect(send).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([0, 1, 2])(
  "accepts a single pilot activity only in Independent mode (index %i)",
  (index) => {
    render(
      <PracticeSessionProvider
        session={{ sessionId: "session-1" } as never}
        queue={[]}
        studentId="student-1"
        pilotActivities={[testRuntime().activities[index]] as never}
      />,
    );
    if (index === 2) expect(screen.getByRole("textbox")).toBeVisible();
    else expect(screen.getByRole("status")).toHaveTextContent(/no practice is due/i);
  },
);

it("keeps saved work separate from credit and can continue to another due activity", async () => {
  const item = testRuntime().activities[2];
  const send = vi.fn().mockResolvedValueOnce(
    Response.json({
      kind: "graded",
      score: 1,
      maxScore: 1,
      evidencePersisted: true,
    }),
  );
  vi.stubGlobal("fetch", send);
  try {
    render(
      <PracticeSessionProvider
        session={{ sessionId: "s" } as never}
        queue={
          [
            { ...item, attemptNumber: 5 },
            { ...item, activityId: "other", componentKey: "unavailable" },
          ] as never
        }
        studentId="student-1"
      />,
    );
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "expression" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText(/recorded for practice only/i)).toBeVisible();
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
      attemptNumber: 5,
      prompt: item.props.template,
    });
    fireEvent.click(screen.getByRole("button", { name: "Check for due work" }));
    expect(refresh).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Continue to next activity" }));
    expect(screen.getByText(/activity is unavailable/i)).toBeVisible();
    expect(screen.queryByRole("link", { name: "Choose a lesson" })).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps the last expression open for a correction without offering a new question", async () => {
  const item = testRuntime().activities[2];
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          kind: "graded",
          score: 0,
          maxScore: 1,
          evidencePersisted: true,
          masteryBearing: true,
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          kind: "graded",
          score: 1,
          maxScore: 1,
          evidencePersisted: true,
          masteryBearing: true,
        }),
      ),
  );
  try {
    render(
      <PracticeSessionProvider
        session={{ sessionId: "s" } as never}
        queue={[{ ...item, attemptNumber: 96, lastQuestion: true }] as never}
        studentId="student-1"
      />,
    );
    const submit = screen.getByRole("button", { name: "Check answer" });
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "wrong" } });
    fireEvent.click(submit);
    expect(await screen.findByText(/no new translation question/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Check for due work" })).toBeNull();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: testRuntime().answers[2] } });
    fireEvent.click(submit);
    expect(await screen.findByText(/corrected this expression/i)).toBeVisible();
    expect(screen.queryByText("Practice complete.")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("refreshes a stale question and resets the input only when the server returns fresh work", async () => {
  const item = testRuntime().activities[2];
  const fresh = projectIM1VerbalToNumerical(
    { nodeId: IM1_TRANSLATION_NODE_ID, seed: 1121, difficulty: 1 },
    "independent_practice",
    item.stableActivityId,
  );
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 409 }))
    .mockResolvedValueOnce(
      Response.json({
        kind: "graded",
        score: 1,
        maxScore: 1,
        evidencePersisted: true,
        masteryBearing: true,
      }),
    );
  vi.stubGlobal("fetch", send);
  const view = (props: typeof item.props, attemptNumber: number) => (
    <PracticeSessionProvider
      session={{ sessionId: "s" } as never}
      queue={[{ ...item, props, attemptNumber }] as never}
      studentId="student-1"
    />
  );
  try {
    const { rerender } = render(view(item.props, 1));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "old answer" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    fireEvent.click(await screen.findByRole("button", { name: "Refresh current question" }));
    expect(refresh).toHaveBeenCalled();
    rerender(view(item.props, 1));
    expect(screen.getByRole("textbox")).toHaveValue("old answer");
    rerender(view(fresh.props, 2));
    expect(screen.getByRole("textbox")).toHaveValue("");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "2*(11-5)" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Practice complete.")).toBeVisible();
    expect(JSON.parse(send.mock.calls[1][1].body)).toMatchObject({
      prompt: fresh.props.template,
      attemptNumber: 2,
      hintsUsed: 0,
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
