import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  PrecalculusTopic12PointwisePracticePilot,
  type PrecalculusTopic12PointwiseKnowledgeState,
  type PrecalculusTopic12PointwisePracticeMode,
} from "@/components/precalc/student/PrecalculusTopic12PointwisePracticePilot";
import {
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_GUIDED_ACTIVITY_ID,
  PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_INDEPENDENT_ACTIVITY_ID,
} from "@/lib/precalc/learning-evidence/precalc-pilot";
import { generateTopic12PointwiseLeastRateChoice } from "@math-platform/math-content/knowledge-space";

const guidedVariant = generateTopic12PointwiseLeastRateChoice(1);
const independentVariant = generateTopic12PointwiseLeastRateChoice(2);
const pointwiseKnowledgeState: PrecalculusTopic12PointwiseKnowledgeState = {
  nodeId: "math.precalc.skill.1.2.identify-least-pointwise-rate-of-change-from-graphs",
  title: "Identify the least pointwise rate of change from graphs",
  status: "in_progress",
  readiness: "ready",
};

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function chooseOption(variant: typeof guidedVariant, optionId = variant.correctOptionId) {
  const radio = screen
    .getAllByRole("radio")
    .find((candidate) => (candidate as HTMLInputElement).value === optionId);
  if (!radio) throw new Error(`Missing option ${optionId}`);
  fireEvent.click(radio);
}

function requestBody(call: unknown[]): Record<string, unknown> {
  return JSON.parse(String((call[1] as RequestInit).body)) as Record<string, unknown>;
}

function activityIdFor(mode: PrecalculusTopic12PointwisePracticeMode): string {
  return mode === "guided_practice"
    ? PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_GUIDED_ACTIVITY_ID
    : PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_INDEPENDENT_ACTIVITY_ID;
}

describe("PrecalculusTopic12PointwisePracticePilot", () => {
  it.each([
    ["guided_practice", guidedVariant, "Guided", false],
    ["independent_practice", independentVariant, "Independent", false],
    ["independent_practice", independentVariant, "Independent", true],
  ] as const)(
    "case %# renders the generated %s graph and sends only a raw selected option",
    async (mode, variant, label, historical) => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(
          response({
            submissionId: `${mode}-submission`,
            score: 1,
            maxScore: 1,
            attemptOrdinal: 1,
            feedback: "1/1 pointwise selections matched the server rubric.",
          }),
        )
        .mockResolvedValueOnce(
          response({
            persisted: true,
            masteryApplied: historical,
            kstApplied: false,
            delivery: historical ? "replay" : "new",
            decision: {
              idempotency: "new",
              exposureState: "introduced",
              eligible: historical,
              reason: historical ? "eligible" : "ungraded_evidence",
              masteryBearing: historical,
            },
          }),
        );
      vi.stubGlobal("fetch", fetchMock);
      const { container } = render(
        <PrecalculusTopic12PointwisePracticePilot
          knowledgeState={pointwiseKnowledgeState}
          mode={mode}
        />,
      );

      expect(screen.getByText(variant.prompt)).toBeTruthy();
      const directions = screen.queryByRole("list", { name: "Tangent directions" });
      if (mode === "independent_practice") {
        expect(directions).toBeVisible();
        expect(screen.getByText(/Each tangent is parallel.*three decimal places/)).toBeVisible();
        const rows = Array.from(directions!.querySelectorAll("li"));
        expect(rows).toHaveLength(variant.labeledPoints.length);
        const rates = rows.map((row, i) => {
          expect(row.textContent).toMatch(new RegExp("^" + variant.labeledPoints[i]!.label + " "));
          const [x1, y1, x2, y2] = row.textContent!.match(/-?\d+\.\d{3}/g)!.map(Number);
          return (y2! - y1!) / (x2! - x1!);
        });
        [-0.7212, 0.6585, 0.8552, -3.1356].forEach((rate, i) =>
          expect(rates[i]).toBeCloseTo(rate, 2),
        );
      } else {
        expect(directions).toBeNull();
      }
      const graphDescription = variant.labeledPoints
        .map((point) => `${point.label}\\(${point.x}, ${point.y}\\)`)
        .join(".*");
      expect(
        screen.getByRole("img", {
          name: new RegExp(`${graphDescription}.*least instantaneous rate of change`, "i"),
        }),
      ).toBeTruthy();
      expect(screen.getByText("x")).toBeTruthy();
      expect(screen.getByText("y")).toBeTruthy();
      expect(screen.getAllByRole("radio")).toHaveLength(4);
      for (const option of variant.options) {
        const point = variant.labeledPoints.find((candidate) => candidate.id === option.id)!;
        expect(
          screen.getByRole("radio", { name: new RegExp(`^${option.label}.*${point.x}`) }),
        ).toBeTruthy();
      }
      expect(screen.getByText(pointwiseKnowledgeState.title)).toBeTruthy();
      expect(screen.getByText("In progress")).toBeTruthy();
      expect(screen.getByText("You can try this problem.")).toBeTruthy();
      expect(screen.getByRole("button", { name: "Submit answer" })).toBeDisabled();
      expect(container.textContent).not.toMatch(
        /correctOptionId|correctAnswer|answerKey|expectedAnswer|score|grading|solution|finalAnswer|slope|derivative/i,
      );
      expect(container.textContent).not.toContain(variant.solutionSteps[0]!);

      if (mode === "guided_practice") {
        expect(
          screen.getByText("Compare whether the graph is rising or falling at each labeled point."),
        ).toBeTruthy();
        expect(
          screen.getByText(
            "Among the falling points, compare steepness and select the most negative rate.",
          ),
        ).toBeTruthy();
        expect(
          screen.getByText("A steeper downward graph has a smaller rate of change."),
        ).toBeTruthy();
      } else {
        expect(screen.queryByText(/Compare whether the graph is rising/i)).toBeNull();
        expect(screen.queryByText(/steeper downward graph/i)).toBeNull();
      }

      chooseOption(variant);
      fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

      await waitFor(() => expect(screen.getByText("Score: 1 of 1")).toBeTruthy());
      expect(screen.getByRole("status")).toHaveTextContent("Correct.");
      expect(screen.getByRole("status")).toHaveTextContent(
        historical ? /updated your progress/i : /\bSaved\.$/i,
      );
      expect(fetchMock).toHaveBeenCalledTimes(2);

      const createCall = fetchMock.mock.calls[0] as unknown[];
      expect(createCall[0]).toBe(
        "/api/precalc/activities/precalculus-topic-1-2-pointwise/submissions",
      );
      const envelope = requestBody(createCall);
      expect(envelope).toMatchObject({
        contractVersion: "practice.v1",
        activityId: activityIdFor(mode),
        mode,
        status: "submitted",
        answers: { selectedOptionId: variant.correctOptionId },
        parts: [{ partId: "selectedOptionId", rawAnswer: variant.correctOptionId }],
      });
      expect(Object.keys((envelope.parts as Array<Record<string, unknown>>)[0]!)).toEqual([
        "partId",
        "rawAnswer",
      ]);
      expect(envelope).not.toHaveProperty("correctOptionId");
      expect(envelope).not.toHaveProperty("correctAnswer");
      expect(envelope).not.toHaveProperty("expectedAnswer");
      expect(envelope).not.toHaveProperty("score");
      expect(envelope).not.toHaveProperty("gradingMetadata");
      expect(envelope).not.toHaveProperty("solutionSteps");
      expect(new Headers((createCall[1] as RequestInit).headers).get("content-type")).toBe(
        "application/json",
      );
      expect(new Headers((createCall[1] as RequestInit).headers).get("Idempotency-Key")).toEqual(
        expect.any(String),
      );

      const evidenceCall = fetchMock.mock.calls[1] as unknown[];
      expect(evidenceCall[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
      expect(requestBody(evidenceCall)).toEqual({ submissionId: `${mode}-submission` });
      expect(Object.keys(requestBody(evidenceCall))).toEqual(["submissionId"]);
      expect(label).toBe(mode === "guided_practice" ? "Guided" : "Independent");
      if (mode === "independent_practice") {
        const curve = screen.getByTestId("pointwise-graph-curve");
        const path = curve.getAttribute("d");
        fireEvent.click(screen.getByRole("button", { name: "Start new attempt" }));
        expect(screen.getByTestId("pointwise-graph-curve").getAttribute("d")).not.toBe(path);
        expect(
          screen.getByRole("img", {
            name: /A\(1.5, 1\).*B\(-3, 1\).*C\(-1.5, -2\).*D\(3.5, 1.75\)/,
          }),
        ).toBeInTheDocument();
        expect(screen.getByText(generateTopic12PointwiseLeastRateChoice(4).prompt)).toBeVisible();
        expect(screen.queryByRole("list", { name: "Tangent directions" })).toBeNull();
        expect(screen.getByRole("button", { name: "Submit answer" })).toBeDisabled();
        expect(screen.queryByText("Score: 1 of 1")).not.toBeInTheDocument();
      }
    },
  );

  it.each([
    ["not_started", null],
    ["in_progress", "In progress"],
    ["mastered", "In progress"],
    ["decaying", "In progress"],
  ] as const)("renders the bounded %s knowledge state", (status, expectedStatus) => {
    const { container } = render(
      <PrecalculusTopic12PointwisePracticePilot
        knowledgeState={{ ...pointwiseKnowledgeState, status }}
      />,
    );

    expect(screen.getByText(pointwiseKnowledgeState.title)).toBeTruthy();
    expect(
      screen.queryByText(/^(Not started|In progress|Mastered|Review due)$/)?.textContent ?? null,
    ).toBe(expectedStatus);
    expect(screen.getByText("You can try this problem.")).toBeTruthy();
    expect(container.textContent).not.toMatch(
      /stability|difficulty|dueDate|probability|evidence|SRS/i,
    );
  });

  it("does not render a knowledge-state block without the optional prop", () => {
    render(<PrecalculusTopic12PointwisePracticePilot mode="independent_practice" />);

    expect(screen.queryByText(/Mastery state:/)).toBeNull();
    expect(screen.queryByText("You can try this problem.")).toBeNull();
    expect(screen.getByText(independentVariant.prompt)).toBeTruthy();
  });

  it.each([
    ["an HTTP error", 500, { error: "evidence failed" }],
    ["an empty receipt", 200, {}],
    ["a partial mastery receipt", 200, { masteryApplied: true, decision: { reason: "eligible" } }],
  ] as const)(
    "reuses the create key and retries only evidence after %s",
    async (_case, status, rejected) => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(response({ error: "create failed" }, 500))
        .mockResolvedValueOnce(
          response({
            submissionId: "pointwise-guided-submission",
            score: 1,
            maxScore: 1,
            attemptOrdinal: 1,
            feedback: "1/1 pointwise selections matched the server rubric.",
          }),
        )
        .mockResolvedValueOnce(response(rejected, status))
        .mockResolvedValueOnce(
          response({
            persisted: true,
            masteryApplied: false,
            kstApplied: false,
            delivery: "replay",
            decision: {
              idempotency: "new",
              exposureState: "introduced",
              eligible: false,
              reason: "ungraded_evidence",
              masteryBearing: false,
            },
          }),
        );
      vi.stubGlobal("fetch", fetchMock);
      render(<PrecalculusTopic12PointwisePracticePilot />);

      chooseOption(guidedVariant);
      fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));
      expect(await screen.findByRole("alert")).not.toHaveTextContent(/your work is saved/i);
      const retryCreate = screen.getByRole("button", { name: "Retry save" });
      const firstCall = fetchMock.mock.calls[0] as unknown[];
      const firstKey = new Headers((firstCall[1] as RequestInit).headers).get("Idempotency-Key");

      fireEvent.click(retryCreate);
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Your work is saved. We could not confirm your progress.",
      );
      expect(document.body).not.toHaveTextContent(
        /evidence|receipt|unable to save|server score|mastery state|readiness:|server rubric/i,
      );
      expect(fetchMock).toHaveBeenCalledTimes(3);
      const secondCall = fetchMock.mock.calls[1] as unknown[];
      expect(requestBody(secondCall)).toEqual(requestBody(firstCall));
      expect(new Headers((secondCall[1] as RequestInit).headers).get("Idempotency-Key")).toBe(
        firstKey,
      );
      expect(screen.getByRole("button", { name: "Retry progress update" })).toBeEnabled();
      expect(screen.getByText("Score: 1 of 1")).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Start new attempt" })).toBeNull();
      expect(screen.queryByText(/\bSaved\.$|updated your progress/i)).toBeNull();

      fireEvent.click(screen.getByRole("button", { name: "Retry progress update" }));
      await screen.findByRole("button", { name: "Start new attempt" });
      expect(screen.getByText("Score: 1 of 1")).toBeTruthy();
      expect(fetchMock).toHaveBeenCalledTimes(4);
      for (const call of fetchMock.mock.calls.slice(2)) {
        expect(call[0]).toBe("/api/precalc/learning-evidence/precalculus-pilot");
        expect(requestBody(call)).toEqual({ submissionId: "pointwise-guided-submission" });
      }
      expect(screen.getByRole("status")).toHaveTextContent(/\bSaved\.$/i);
    },
  );

  it("shows the teacher-exposure message when evidence is awaiting exposure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        response({
          submissionId: "pointwise-independent-submission",
          score: 0,
          maxScore: 1,
          attemptOrdinal: 1,
          feedback: "0/1 pointwise selections matched the server rubric.",
        }),
      )
      .mockResolvedValueOnce(
        response({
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
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<PrecalculusTopic12PointwisePracticePilot mode="independent_practice" />);
    chooseOption(independentVariant, "A");
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

    await waitFor(() => expect(screen.getByText("Score: 0 of 1")).toBeTruthy());
    expect(screen.getByRole("status")).toHaveTextContent(/complete this skill with your teacher/i);
  });

  it("does not deliver evidence after a malformed create result", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      response({
        submissionId: "pointwise-guided-submission",
        score: 2,
        maxScore: 1,
        attemptOrdinal: 1,
        feedback: "invalid",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<PrecalculusTopic12PointwisePracticePilot />);
    chooseOption(guidedVariant);
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not confirm the save. Try again.",
    );
    expect(screen.getByRole("button", { name: "Retry save" })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("disables duplicate clicks while the create request is saving", async () => {
    let resolveCreate!: (value: Response) => void;
    const createResponse = new Promise<Response>((resolve) => {
      resolveCreate = resolve;
    });
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(createResponse)
      .mockResolvedValueOnce(
        response({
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
        }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<PrecalculusTopic12PointwisePracticePilot />);
    chooseOption(guidedVariant);

    const submit = screen.getByRole("button", { name: "Submit answer" });
    fireEvent.click(submit);
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));
    expect(fetchMock).toHaveBeenCalledOnce();

    resolveCreate(
      response({
        submissionId: "pointwise-guided-submission",
        score: 1,
        maxScore: 1,
        attemptOrdinal: 1,
        feedback: "1/1 pointwise selections matched the server rubric.",
      }),
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("shows a safe retry for malformed JSON and HTTP errors", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response("{", { status: 500, headers: { "content-type": "application/json" } }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<PrecalculusTopic12PointwisePracticePilot />);
    chooseOption(guidedVariant);
    fireEvent.click(screen.getByRole("button", { name: "Submit answer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not confirm the save. Try again.",
    );
    expect(screen.getByRole("button", { name: "Retry save" })).toBeEnabled();
  });
});
