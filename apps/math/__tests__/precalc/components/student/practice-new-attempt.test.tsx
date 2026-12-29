import { outcomeText } from "@/lib/practice/outcome";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { dashboardChecks as routes } from "@/lib/precalc/practice/dashboard-checks";
import { lessonChecks } from "@/lib/precalc/lesson-checks";

function SubmitFixture({ onSubmit }: { onSubmit: (body: { parts: never[] }) => void }) {
  return <button onClick={() => onSubmit({ parts: [] })}>Submit fixture</button>;
}

const mocks = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@math-platform/activity-components", () => ({
  IntervalClassificationActivity: ({
    activityId,
    mode,
    onSubmit,
  }: {
    activityId: string;
    mode: string;
    onSubmit: (value: unknown) => void;
  }) => (
    <button
      onClick={() =>
        onSubmit({
          activityId,
          mode: mode === "guided" ? "guided_practice" : "independent_practice",
          parts: [],
        })
      }
    >
      Submit fixture
    </button>
  ),
  PhysicalContextGraphChoiceActivity: SubmitFixture,
  PointwiseLeastRateChoiceActivity: SubmitFixture,
  PointwiseRateOrderingActivity: SubmitFixture,
  QuadraticNegativeRateIntervalChoiceActivity: SubmitFixture,
  NegativeRateContextChoiceActivity: SubmitFixture,
  RatePatternClassificationActivity: SubmitFixture,
  ConcavityFromRateChangeActivity: SubmitFixture,
  PolynomialDegreeLeadingCoefficientActivity: SubmitFixture,
  PolynomialEndBehaviorActivity: SubmitFixture,
  PolynomialExtremaFromGraphActivity: SubmitFixture,
  RateSignAndTrendFromGraphActivity: SubmitFixture,
  PolynomialInequalitySignChartActivity: SubmitFixture,
  TableAverageRateChoiceActivity: SubmitFixture,
  GraphAverageRateChoiceActivity: SubmitFixture,
  RealZerosAndMultiplicitiesActivity: SubmitFixture,
  LeastPolynomialDegreeActivity: SubmitFixture,
  PolynomialEquationEndBehaviorActivity: SubmitFixture,
}));
import { PrecalculusTopic12PracticePilot } from "@/components/precalc/student/PrecalculusTopic12PracticePilot";
import { PrecalculusTopic12GraphPracticePilot } from "@/components/precalc/student/PrecalculusTopic12GraphPracticePilot";
import { PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot } from "@/components/precalc/student/PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot";
import { PrecalculusTopic15LeastPolynomialDegreePracticePilot } from "@/components/precalc/student/PrecalculusTopic15LeastPolynomialDegreePracticePilot";
import { PrecalculusTopic16EquationEndBehaviorPracticePilot } from "@/components/precalc/student/PrecalculusTopic16EquationEndBehaviorPracticePilot";

import { PrecalculusMasteryAdvantagePilot } from "@/components/precalc/student/PrecalculusMasteryAdvantagePilot";
import { PrecalculusPhysicalContextPracticePilot } from "@/components/precalc/student/PrecalculusPhysicalContextPracticePilot";
import { PrecalculusTopic12PointwisePracticePilot } from "@/components/precalc/student/PrecalculusTopic12PointwisePracticePilot";
import { PrecalculusTopic12PointwiseOrderingPracticePilot } from "@/components/precalc/student/PrecalculusTopic12PointwiseOrderingPracticePilot";
import { PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot } from "@/components/precalc/student/PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot";
import { PrecalculusTopic12NegativeRateContextPracticePilot } from "@/components/precalc/student/PrecalculusTopic12NegativeRateContextPracticePilot";
import { PrecalculusTopic13RatePatternClassificationPracticePilot } from "@/components/precalc/student/PrecalculusTopic13RatePatternClassificationPracticePilot";
import { PrecalculusTopic13ConcavityPracticePilot } from "@/components/precalc/student/PrecalculusTopic13ConcavityPracticePilot";
import { PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot";
import { PrecalculusTopic14PolynomialEndBehaviorPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialEndBehaviorPracticePilot";
import { PrecalculusTopic14PolynomialExtremaPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialExtremaPracticePilot";
import { PrecalculusTopic14RateSignAndTrendPracticePilot } from "@/components/precalc/student/PrecalculusTopic14RateSignAndTrendPracticePilot";
import { PrecalculusTopic15PolynomialInequalityPracticePilot } from "@/components/precalc/student/PrecalculusTopic15PolynomialInequalityPracticePilot";
afterEach(() => {
  vi.unstubAllGlobals();
  mocks.refresh.mockClear();
});

it("creates a fresh submission after an explicit new attempt and refreshes progress", async () => {
  const requests: RequestInit[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      requests.push(init);
      const create = url.includes("/submissions");
      return new Response(
        JSON.stringify(
          create
            ? {
                submissionId: "submission-" + requests.length,
                score: 0,
                maxScore: 12,
                attemptOrdinal: requests.length,
                feedback: "Review your answers.",
              }
            : {
                persisted: true,
                masteryApplied: true,
                kstApplied: false,
                delivery: "new",
                decision: {
                  idempotency: "new",
                  exposureState: "introduced",
                  eligible: true,
                  reason: "eligible",
                  masteryBearing: true,
                },
              },
        ),
        { status: 200 },
      );
    }),
  );
  render(<PrecalculusTopic16EquationEndBehaviorPracticePilot />);
  fireEvent.click(screen.getByText("Submit fixture"));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Start new attempt" })).toBeInTheDocument(),
  );
  fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }));
  fireEvent.click(screen.getByText("Submit fixture"));
  await waitFor(() => expect(requests).toHaveLength(4));
  expect(new Headers(requests[0].headers).get("Idempotency-Key")).not.toBe(
    new Headers(requests[2].headers).get("Idempotency-Key"),
  );
  expect(mocks.refresh).toHaveBeenCalledTimes(2);
});

const checks = [
  ["table", PrecalculusTopic12PracticePilot, "1.2", 0, 1],
  ["graph", PrecalculusTopic12GraphPracticePilot, "1.2", 0, 1],
  ["zeros", PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot, "1.5", 0, 2],
  ["degree", PrecalculusTopic15LeastPolynomialDegreePracticePilot, "1.5", 1, 1],
  ["end behavior", PrecalculusTopic16EquationEndBehaviorPracticePilot, "1.4", 1, 12],
  ["MasteryAdvantage", PrecalculusMasteryAdvantagePilot, "1.1", 0, 3],
  ["PhysicalContextPractice", PrecalculusPhysicalContextPracticePilot, "1.1", 1, 1],
  ["Topic12PointwisePractice", PrecalculusTopic12PointwisePracticePilot, "1.2", 5, 1],
  [
    "Topic12PointwiseOrderingPractice",
    PrecalculusTopic12PointwiseOrderingPracticePilot,
    "1.2",
    2,
    1,
  ],
  [
    "Topic12QuadraticNegativeRateIntervalPractice",
    PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot,
    "1.2",
    3,
    1,
  ],
  [
    "Topic12NegativeRateContextPractice",
    PrecalculusTopic12NegativeRateContextPracticePilot,
    "1.2",
    4,
    1,
  ],
  [
    "Topic13RatePatternClassificationPractice",
    PrecalculusTopic13RatePatternClassificationPracticePilot,
    "1.3",
    0,
    3,
  ],
  ["Topic13ConcavityPractice", PrecalculusTopic13ConcavityPracticePilot, "1.3", 1, 1],
  [
    "Topic14PolynomialDegreeLeadingCoefficientPractice",
    PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot,
    "1.4",
    0,
    6,
  ],
  [
    "Topic14PolynomialEndBehaviorPractice",
    PrecalculusTopic14PolynomialEndBehaviorPracticePilot,
    "1.4",
    1,
    2,
  ],
  [
    "Topic14PolynomialExtremaPractice",
    PrecalculusTopic14PolynomialExtremaPracticePilot,
    "1.4",
    2,
    3,
  ],
  ["Topic14RateSignAndTrendPractice", PrecalculusTopic14RateSignAndTrendPracticePilot, "1.4", 4, 2],
  [
    "Topic15PolynomialInequalityPractice",
    PrecalculusTopic15PolynomialInequalityPracticePilot,
    "1.5",
    2,
    3,
  ],
] as const;

const saved = {
  persisted: true,
  masteryApplied: false,
  kstApplied: false,
  delivery: "new",
  decision: {
    idempotency: "new",
    exposureState: "introduced",
    eligible: false,
    reason: "ungraded_evidence",
    masteryBearing: false,
  },
};

function respond(score: number, maxScore: number, receipt: unknown = saved) {
  const create = {
    submissionId: "opaque-fixture",
    score,
    maxScore,
    attemptOrdinal: 1,
    feedback: "Checked.",
  };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json(create))
    .mockResolvedValueOnce(Response.json(receipt));
  vi.stubGlobal("fetch", request);
  return request;
}

function expectPracticeLink(topic: string, index: number) {
  const link = screen.getByRole("link", { name: /Optional practice/ });
  expect(link).toHaveTextContent(/optional practice/i);
  expect(link).toHaveTextContent(lessonChecks[topic][index].title);
  expect(link).toHaveTextContent(/opens in a new tab/i);
  expect(link).toHaveAttribute(
    "href",
    "/student/precalc/lesson/" + topic + "#optional-practice-" + (index + 1),
  );
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
}

const blocked = {
  nodeId: "private-state",
  title: "Skill",
  status: "in_progress",
  readiness: "blocked",
} as const;

it("distinguishes a degree attempt from a separate written review of conjugate zeros", async () => {
  const { rerender } = render(
    <PrecalculusTopic15LeastPolynomialDegreePracticePilot
      knowledgeState={{ ...blocked, readiness: "awaiting_teacher_exposure" }}
    />,
  );
  expect(screen.getByText(/Complete the classroom introduction/)).toBeVisible();
  expect(screen.queryByText(/try this problem now/i)).toBeNull();
  rerender(<PrecalculusTopic15LeastPolynomialDegreePracticePilot knowledgeState={blocked} />);
  expect(screen.getByText(/try this problem now/i)).toBeVisible();
  expect(screen.getByText(/Independent Practice in Topic 1.5/)).toBeVisible();
  respond(1, 1);
  fireEvent.click(screen.getByText("Submit fixture"));
  await screen.findByRole("button", { name: "Start new attempt" });
  expect(screen.getByText(/degree result does not give credit for conjugate zeros/i)).toBeVisible();
  expect(screen.getByText(/^Correct\./)).toBeVisible();
  expect(screen.queryByRole("link")).toBeNull();
  rerender(
    <PrecalculusTopic15LeastPolynomialDegreePracticePilot
      knowledgeState={{ ...blocked, readiness: "ready" }}
    />,
  );
  expect(screen.queryByText(/Independent Practice in Topic 1.5/)).toBeNull();
});

it.each(checks)(
  "offers %s help from blocked readiness only before submission",
  async (_, Pilot, topic, index, maxScore) => {
    const state = { nodeId: "private-state", title: "Skill", status: "in_progress" as const };
    const { rerender } = render(<Pilot />);
    expect(screen.queryByRole("link")).toBeNull();
    for (const readiness of ["ready", "awaiting_teacher_exposure"] as const) {
      rerender(<Pilot knowledgeState={{ ...state, readiness }} />);
      expect(screen.queryByRole("link")).toBeNull();
    }
    rerender(<Pilot knowledgeState={blocked} />);
    expect(screen.queryByRole("link", { name: /Independent check/ })).toBeNull();
    rerender(<Pilot knowledgeState={blocked} earlierCheckRows={[776, 859, 868]} />);
    expect(screen.getByText(/you can try this problem/i)).toBeVisible();
    expect(screen.queryByText(/Review prerequisite skills/i)).toBeNull();
    if (Pilot !== PrecalculusTopic15LeastPolynomialDegreePracticePilot) {
      expect(screen.getByText(/the app cannot confirm the earlier skill/i)).toBeVisible();
    }
    const earlierRow =
      Pilot === PrecalculusTopic12PointwisePracticePilot
        ? 859
        : Pilot === PrecalculusTopic14PolynomialEndBehaviorPracticePilot
          ? 868
          : Pilot === PrecalculusTopic15LeastPolynomialDegreePracticePilot
            ? 776
            : undefined;
    function expectEarlierCheck() {
      expectPracticeLink(topic, index);
      const check = screen.queryByRole("link", { name: /Independent check/ });
      if (!earlierRow) {
        expect(check).toBeNull();
        return;
      }
      expect(check).toHaveAttribute(
        "href",
        "/student/precalc/lesson/" + topic + "/checks/" + earlierRow,
      );
      expect(check).toHaveAttribute("target", "_blank");
      expect(check).toHaveAttribute("rel", "noopener noreferrer");
      expect(screen.getByText(/your teacher can see this result/i)).toHaveTextContent(
        /evidence for your objectives/i,
      );
    }
    expectEarlierCheck();
    respond(maxScore - 1, maxScore);
    fireEvent.click(screen.getByText("Submit fixture"));
    expect(screen.queryByRole("link")).toBeNull();
    await screen.findByRole("button", { name: "Start new attempt" });
    expectEarlierCheck();
  },
);

it.each(checks)(
  "keeps a saved %s miss visible and clears the link on a fresh attempt",
  async (_, Pilot, topic, index, maxScore) => {
    const interval = Pilot === PrecalculusMasteryAdvantagePilot;
    const request = respond(
      maxScore - 1,
      maxScore,
      interval
        ? {
            ...saved,
            masteryApplied: true,
            decision: {
              ...saved.decision,
              reason: "eligible",
              masteryBearing: true,
              eligible: true,
            },
          }
        : saved,
    );
    render(<Pilot mode="independent_practice" />);
    fireEvent.click(screen.getByText("Submit fixture"));
    const fresh = await screen.findByRole("button", { name: "Start new attempt" });
    expectPracticeLink(topic, index);
    expect(screen.getByText(interval ? /We updated your progress/ : /\bSaved\.$/)).toBeVisible();
    expect(
      screen.getByText(new RegExp("^" + outcomeText(maxScore - 1, maxScore) + "\\.")),
    ).toBeVisible();
    expect(request).toHaveBeenCalledTimes(2);
    fireEvent.click(fresh);
    expect(screen.queryByRole("link")).toBeNull();
    expect(request).toHaveBeenCalledTimes(2);
  },
);

const waiting = {
  persisted: false,
  masteryApplied: false,
  kstApplied: false,
  delivery: "new",
  decision: {
    idempotency: "new",
    exposureState: "awaiting_teacher_exposure",
    eligible: false,
    reason: "awaiting_teacher_exposure",
    masteryBearing: false,
  },
};

const dashboardChecks = checks.filter(([, Pilot]) => Pilot !== PrecalculusMasteryAdvantagePilot);

it.each(dashboardChecks)(
  "keeps %s practice only after a previous introduction and preserves prerequisite help",
  (_, Pilot, topic, index) => {
    const { rerender } = render(
      <Pilot knowledgeState={{ ...blocked, readiness: "ready", practiceOnly: true }} />,
    );
    expect(screen.getByText("Practice only")).toBeVisible();
    rerender(<Pilot knowledgeState={{ ...blocked, practiceOnly: true }} />);
    expect(screen.getByText(/Practice only\. /)).toBeVisible();
    expectPracticeLink(topic, index);
  },
);

it.each(dashboardChecks)(
  "shows %s as practice only while a draft is awaiting teacher exposure",
  async (_, Pilot, topic, index, maxScore) => {
    for (const mode of ["guided_practice", "independent_practice"] as const) {
      respond(maxScore - 1, maxScore, waiting);
      const { unmount } = render(
        <Pilot
          mode={mode}
          knowledgeState={{
            ...blocked,
            readiness: "awaiting_teacher_exposure",
            practiceOnly: true,
          }}
        />,
      );
      expect(screen.getByText("Practice only")).toBeVisible();
      expect(screen.queryByText(/Complete the classroom introduction/)).toBeNull();
      fireEvent.click(screen.getByText("Submit fixture"));
      const again = await screen.findByRole("button", { name: "Start new attempt" });
      expect(
        screen.getByText(/Practice only\. This work does not count toward mastery\./),
      ).toBeVisible();
      expect(
        screen.queryByText(/Complete this skill with your teacher|We updated your progress/),
      ).toBeNull();
      expect(
        screen.getByText(new RegExp("^" + outcomeText(maxScore - 1, maxScore) + "\\.")),
      ).toBeVisible();
      expectPracticeLink(topic, index);
      fireEvent.click(again);
      expect(screen.queryByRole("link")).toBeNull();
      unmount();
    }
  },
);

it.each(dashboardChecks)(
  "rejects a mastery receipt for a draft %s in either practice mode",
  async (_, Pilot, topic, index, maxScore) => {
    for (const mode of ["guided_practice", "independent_practice"] as const) {
      const request = respond(maxScore - 1, maxScore, {
        ...saved,
        masteryApplied: true,
        decision: { ...saved.decision, eligible: true, reason: "eligible", masteryBearing: true },
      });
      const { unmount } = render(
        <Pilot mode={mode} knowledgeState={{ ...blocked, practiceOnly: true }} />,
      );
      expect(
        screen.getByText(
          Pilot === PrecalculusTopic15LeastPolynomialDegreePracticePilot
            ? /degree result does not give credit for conjugate zeros/
            : /the app cannot confirm the earlier skill/i,
        ),
      ).toBeVisible();
      expectPracticeLink(topic, index);
      fireEvent.click(screen.getByText("Submit fixture"));
      await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
      expect(screen.queryByText(/We updated your progress/)).toBeNull();
      const retry = await screen.findByRole("button", { name: "Retry progress update" });
      request.mockResolvedValueOnce(Response.json(saved));
      fireEvent.click(retry);
      await screen.findByRole("button", { name: "Start new attempt" });
      expect(screen.getByText(/\bSaved\.$/)).toBeVisible();
      expectPracticeLink(topic, index);
      expect(request).toHaveBeenCalledTimes(3);
      unmount();
    }
  },
);

it.each(dashboardChecks)(
  "keeps %s help after a saved error while teacher introduction is pending",
  async (_, Pilot, topic, index, maxScore) => {
    for (const mode of ["guided_practice", "independent_practice"] as const) {
      const request = respond(maxScore - 1, maxScore, waiting);
      const { unmount } = render(
        <Pilot
          mode={mode}
          knowledgeState={{ ...blocked, readiness: "awaiting_teacher_exposure" }}
        />,
      );
      expect(screen.queryByRole("link")).toBeNull();
      fireEvent.click(screen.getByText("Submit fixture"));
      const again = await screen.findByRole("button", { name: "Start new attempt" });
      expectPracticeLink(topic, index);
      expect(screen.getByText(/Complete this skill with your teacher/)).toBeVisible();
      expect(
        screen.getByText(new RegExp("^" + outcomeText(maxScore - 1, maxScore) + "\\.")),
      ).toBeVisible();
      expect(screen.queryByText(/We updated your progress|\bSaved\.$/)).toBeNull();
      fireEvent.click(again);
      expect(screen.queryByRole("link")).toBeNull();
      expect(request).toHaveBeenCalledTimes(2);
      unmount();
    }
  },
);

it("keeps the selected interval activity separate while introduction is pending", async () => {
  respond(0, 3, waiting);
  render(<PrecalculusMasteryAdvantagePilot />);
  fireEvent.click(screen.getByText("Submit fixture"));
  await screen.findByRole("button", { name: "Start new attempt" });
  expect(screen.queryByRole("link")).toBeNull();
});

it("withholds score links for inconsistent evidence flags", async () => {
  for (const receipt of [
    { ...waiting, persisted: true },
    { ...waiting, masteryApplied: true },
    { ...waiting, kstApplied: true },
    { ...waiting, delivery: "replay" },
    ...[
      { idempotency: "replay" },
      { eligible: true },
      { masteryBearing: true },
      { exposureState: "introduced" },
      { reason: "ungraded_evidence" },
    ].map((change) => ({ ...waiting, decision: { ...waiting.decision, ...change } })),
    { ...saved, decision: { ...saved.decision, reason: "awaiting_teacher_exposure" } },
  ]) {
    respond(0, 1, receipt);
    const { unmount } = render(<PrecalculusTopic15LeastPolynomialDegreePracticePilot />);
    fireEvent.click(screen.getByText("Submit fixture"));
    await screen.findByRole("button", { name: "Start new attempt" });
    expect(screen.queryByRole("link")).toBeNull();
    unmount();
  }
});

it.each(checks)(
  "omits %s help for full credit, bad scores and missing evidence",
  async (_, Pilot, _topic, _index, maxScore) => {
    for (const [score, receipt, success] of [
      [maxScore, saved, true],
      [maxScore + 1, saved, false],
      [maxScore, waiting, true],
      [0, {}, false],
    ] as const) {
      respond(score, maxScore, receipt);
      const { unmount } = render(<Pilot knowledgeState={blocked} />);
      fireEvent.click(screen.getByText("Submit fixture"));
      if (success) await screen.findByRole("button", { name: "Start new attempt" });
      else await screen.findByRole("alert");
      expect(screen.queryByRole("link")).toBeNull();
      unmount();
    }
  },
);

it.each(checks.slice(0, 2))(
  "rejects incomplete %s evidence and resends the original submission ID",
  async (_, Pilot, topic, index) => {
    const request = respond(0, 1, { persisted: true, decision: { reason: "eligible" } });
    request.mockResolvedValueOnce(Response.json({ ...saved, delivery: "replay" }));
    render(<Pilot mode="independent_practice" />);
    fireEvent.click(screen.getByText("Submit fixture"));
    const retry = await screen.findByRole("button", { name: "Retry progress update" });
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText(/\bSaved\.$/i)).toBeNull();
    expect(mocks.refresh).not.toHaveBeenCalled();
    fireEvent.click(retry);
    await screen.findByRole("button", { name: "Start new attempt" });
    expectPracticeLink(topic, index);
    expect(request).toHaveBeenCalledTimes(3);
    for (const [url, init] of request.mock.calls.slice(1)) {
      expect(url).toBe("/api/precalc/learning-evidence/precalculus-pilot");
      expect(JSON.parse(init.body)).toEqual({ submissionId: "opaque-fixture" });
    }
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  },
);

it("offers interval help on a delivered miss but not on pending or unavailable work", () => {
  const result = {
    mode: "guided_practice",
    score: 2,
    maxScore: 3,
    feedback: "Check your interval.",
    attemptOrdinal: 1,
    submissionId: "one",
    submittedAt: 1,
  } as const;
  for (const deliveryState of [
    "needs_delivery",
    "delivery_unavailable",
    "invalid_receipt",
    "delivered",
  ] as const) {
    const { unmount } = render(
      <PrecalculusMasteryAdvantagePilot savedResult={{ ...result, deliveryState }} />,
    );
    if (deliveryState === "delivered") {
      expectPracticeLink("1.1", 0);
      fireEvent.click(screen.getByText("Start new attempt"));
    }
    expect(screen.queryByRole("link")).toBeNull();
    unmount();
  }
});

it.each(checks)(
  "keeps the same %s form on a lost reply and changes only Independent questions on a new attempt",
  async (_, Pilot, _topic, _index, maxScore) => {
    for (const mode of ["independent_practice", "guided_practice"] as const) {
      const requests: RequestInit[] = [];
      vi.stubGlobal(
        "fetch",
        vi.fn(async (url: string, init: RequestInit) => {
          requests.push(init);
          if (requests.length === 3) throw new Error("Lost reply");
          const approved =
            Pilot === PrecalculusMasteryAdvantagePilot &&
            mode === "independent_practice" &&
            requests.length !== 5;
          const receipt = approved
            ? {
                ...saved,
                masteryApplied: true,
                decision: {
                  ...saved.decision,
                  reason: "eligible",
                  masteryBearing: true,
                  eligible: true,
                },
              }
            : saved;
          return Response.json(
            url.includes("/submissions")
              ? {
                  submissionId: "submission-" + requests.length,
                  score: 0,
                  maxScore,
                  attemptOrdinal: requests.length,
                  feedback: "Checked.",
                }
              : receipt,
          );
        }),
      );
      const { unmount } = render(<Pilot mode={mode} />);
      const cylinder = /Every horizontal cross section has the same area/;
      expect(screen.queryByText(cylinder)).toBeNull();
      const submit = () => fireEvent.click(screen.getByText("Submit fixture"));
      const next = async () =>
        fireEvent.click(await screen.findByRole("button", { name: "Start new attempt" }));
      submit();
      await next();
      if (Pilot === PrecalculusPhysicalContextPracticePilot && mode === "independent_practice")
        expect(screen.getByText(cylinder)).toBeVisible();
      else expect(screen.queryByText(cylinder)).toBeNull();
      if (mode === "independent_practice")
        expect(screen.getByText("Form B · Practice only")).toBeVisible();
      else expect(screen.queryByText("Form B · Practice only")).toBeNull();
      submit();
      fireEvent.click(await screen.findByRole("button", { name: "Retry save" }));
      await next();
      expect(screen.queryByText(cylinder)).toBeNull();
      expect(screen.queryByText("Form B · Practice only")).toBeNull();
      submit();
      await screen.findByRole("button", { name: "Start new attempt" });
      const alternate = mode === "independent_practice" ? "B" : null;
      expect(requests.map((r) => new Headers(r.headers).get("X-Practice-Form"))).toEqual([
        null,
        null,
        alternate,
        alternate,
        null,
        null,
        null,
      ]);
      expect(requests[2].body).toBe(requests[3].body);
      const key = (i: number) => new Headers(requests[i].headers).get("Idempotency-Key");
      expect(key(2)).toBeTruthy();
      expect(key(2)).toBe(key(3));
      expect(new Set([key(0), key(2), key(5)]).size).toBe(3);
      unmount();
    }
  },
);

it.each(dashboardChecks)(
  "rejects a claim of mastery for the unapproved %s alternate",
  async (_, Pilot, _topic, _index, maxScore) => {
    const request = respond(0, maxScore);
    render(<Pilot mode="independent_practice" />);
    fireEvent.click(screen.getByText("Submit fixture"));
    fireEvent.click(await screen.findByRole("button", { name: "Start new attempt" }));
    request
      .mockResolvedValueOnce(
        Response.json({
          submissionId: "second",
          score: maxScore,
          maxScore,
          attemptOrdinal: 2,
          feedback: "Checked.",
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          ...saved,
          masteryApplied: true,
          decision: { ...saved.decision, eligible: true, reason: "eligible", masteryBearing: true },
        }),
      );
    fireEvent.click(screen.getByText("Submit fixture"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(4));
    expect(screen.queryByText(/We updated your progress/)).toBeNull();
    expect(await screen.findByRole("button", { name: "Retry progress update" })).toBeVisible();
  },
);

it.each(dashboardChecks)(
  "opens the other %s form after a saved miss and keeps a draft through refresh",
  async (_, Pilot, _topic, _index, maxScore) => {
    const request = respond(0, maxScore);
    const { rerender } = render(<Pilot mode="independent_practice" startOnFormB />);
    expect(screen.getByText("Form B · Practice only")).toBeVisible();
    const draft = screen.getByText("Submit fixture");
    rerender(<Pilot mode="independent_practice" startOnFormB={false} />);
    expect(screen.getByText("Submit fixture")).toBe(draft);
    expect(screen.getByText("Form B · Practice only")).toBeVisible();
    fireEvent.click(draft);
    fireEvent.click(await screen.findByRole("button", { name: "Start new attempt" }));
    expect(new Headers(request.mock.calls[0][1].headers).get("X-Practice-Form")).toBe("B");
    expect(screen.queryByText("Form B · Practice only")).toBeNull();
    expect(screen.getByText("Submit fixture")).not.toBe(draft);
  },
);

it.each(
  checks.map(([, Pilot], position) => {
    const [nodeId, , topic, index] = routes[position];
    return { Pilot, nodeId, topic, index };
  }),
)("identifies the source exercise for $nodeId in both modes", ({ Pilot, nodeId, topic, index }) => {
  for (const mode of ["guided_practice", "independent_practice"] as const) {
    const { unmount } = render(<Pilot mode={mode} knowledgeState={{ ...blocked, nodeId }} />);
    const anchor = nodeId + "-" + mode;
    const link = screen.getByRole("link", { name: /Optional practice/ });
    expect(link.closest("section")).toHaveAttribute("id", anchor);
    expect(link).toHaveAttribute(
      "href",
      "/student/precalc/lesson/" +
        topic +
        "?exercise=" +
        anchor +
        "#optional-practice-" +
        (index + 1),
    );
    unmount();
  }
});

it("preserves the Guided exercise on a separate check after a scored end behavior miss", async () => {
  const nodeId = "math.precalc.skill.1.4.determine-end-behavior-from-leading-term";
  respond(1, 2);
  render(
    <PrecalculusTopic14PolynomialEndBehaviorPracticePilot
      mode="guided_practice"
      knowledgeState={{ ...blocked, nodeId, readiness: "ready" }}
      earlierCheckRows={[868]}
    />,
  );
  fireEvent.click(screen.getByText("Submit fixture"));
  const link = await screen.findByRole("link", { name: /Independent check/ });
  expect(link).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.4/checks/868?exercise=" + nodeId + "-guided_practice",
  );
  expect(screen.getByText(/^Partly correct\./)).toBeVisible();
});

it("sends a scored equation miss to the leading term check and keeps its independent return", async () => {
  const nodeId = "math.precalc.skill.1.6.determine-polynomial-end-behavior-from-equations";
  respond(11, 12);
  render(
    <PrecalculusTopic16EquationEndBehaviorPracticePilot
      mode="independent_practice"
      knowledgeState={{ ...blocked, nodeId, readiness: "ready" }}
    />,
  );
  fireEvent.click(screen.getByText("Submit fixture"));
  const link = await screen.findByRole("link", { name: /Optional practice/ });
  expect(link).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.4?exercise=" + nodeId + "-independent_practice#optional-practice-2",
  );
});

it("keeps the return to the lesson when the source belongs to another panel", () => {
  render(<PrecalculusTopic12PracticePilot knowledgeState={{ ...blocked, nodeId: routes[7][0] }} />);
  expectPracticeLink("1.2", 0);
});
