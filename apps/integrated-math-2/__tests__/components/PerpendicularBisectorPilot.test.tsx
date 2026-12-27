import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PerpendicularBisectorPilot } from "@/components/student/PerpendicularBisectorPilot";

const workedReceipt = { kind: "acknowledged", submissionId: "saved-1", evidencePersisted: false };
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

describe("PerpendicularBisectorPilot", () => {
  it("retries a stalled save with the same answer and key after 30 seconds", async () => {
    const first = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(first.signal);
    const send = vi
      .spyOn(global, "fetch")
      .mockImplementationOnce(async (_url, init) => {
        const stalled = new Promise<Response>((_, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(new DOMException("Internal detail", "AbortError")),
          );
        });
        return stalled;
      })
      .mockResolvedValueOnce(
        Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: true }),
      );
    try {
      render(
        <PerpendicularBisectorPilot
          items={[{ activityId: "x", mode: "independent_practice", prompt: "Find x." }]}
        />,
      );
      const input = screen.getByLabelText("Your answer");
      fireEvent.change(input, { target: { value: "4" } });
      const button = screen.getByRole("button", { name: "Check answer" });
      fireEvent.click(button);
      expect(button).toBeDisabled();
      expect(timeout).toHaveBeenCalledWith(30_000);
      const request = send.mock.calls[0][1]!;
      expect(request.signal).toBe(first.signal);
      await act(async () => first.abort());
      expect(screen.getByRole("status")).toHaveTextContent(
        "We could not confirm the save. Select Check answer again.",
      );
      expect(input).toHaveValue("4");
      expect(button).toBeEnabled();
      fireEvent.click(button);
      await screen.findByText("Practice complete.");
      const retry = send.mock.calls[1][1]!;
      expect(retry.signal).not.toBe(first.signal);
      expect(retry.signal?.aborted).toBe(false);
      expect(retry.headers).toEqual(request.headers);
      expect(retry.body).toBe(request.body);
    } finally {
      timeout.mockRestore();
      send.mockRestore();
    }
  });
  it("restores Guided hints after a miss and keeps both examples for review on the first Independent problem", () => {
    const worked = {
      activityId: "w",
      mode: "worked_example",
      prompt: "Worked example",
      answer: 3,
    } as const;
    const guided = {
      activityId: "g",
      mode: "guided_practice" as const,
      prompt: "Guided example",
      hints: ["Hint 1"],
      revealPolicy: "after_attempt" as const,
    };
    const independent = {
      activityId: "i",
      mode: "independent_practice",
      prompt: "First independent problem",
      attemptNumber: 1,
    } as const;
    const page = render(
      <PerpendicularBisectorPilot items={[worked, { ...guided, resume: "retry" }, independent]} />,
    );
    expect(screen.getByText("Guided example")).toBeVisible();
    expect(screen.getByRole("button", { name: "Show next hint" })).toBeEnabled();
    page.unmount();
    render(
      <PerpendicularBisectorPilot items={[worked, guided, { ...independent, resume: "next" }]} />,
    );
    expect(screen.getByText("First independent problem")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Review Worked and Guided examples" }));
    expect(screen.getByText("Worked example")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Return to Independent practice" }));
    expect(screen.getByText("First independent problem")).toBeVisible();
  });

  it("reveals Guided hints only after a checked attempt", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ kind: "graded", score: 0, maxScore: 1, feedback: "Try again." }),
            { status: 200 },
          ),
        ),
    );
    render(
      <PerpendicularBisectorPilot
        items={[
          {
            activityId: "guided",
            mode: "guided_practice",
            prompt: "Guided",
            stepPrompts: ["Step 1", "Step 2", "Step 3"],
            hints: ["Hint 1", "Hint 2", "Hint 3"],
            revealPolicy: "after_attempt",
          },
        ]}
      />,
    );
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Find x from equal distances · Guided practice",
      }),
    ).toBeVisible();
    const input = screen.getByLabelText("Your answer");
    expect(input).toHaveClass("input-field", "min-h-11");
    const check = screen.getByRole("button", { name: "Check answer" });
    expect(check).toHaveClass("btn-primary", "min-h-11");
    expect(check).toHaveAttribute("type", "submit");
    const hint = screen.getByRole("button", { name: "Show next hint" });
    expect(hint).toBeDisabled();
    const instruction = "Check an answer first to get a hint.";
    expect(screen.getByText(instruction)).toBeVisible();
    expect(hint).toHaveAccessibleDescription(instruction);
    expect(hint).toHaveClass("btn-secondary", "min-h-11");
    expect(hint).toHaveAttribute("type", "button");
    const form = input.closest("form")!;
    expect(form).toContainElement(check);
    fireEvent.change(input, { target: { value: " " } });
    fireEvent.submit(form);
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "3" } });
    fireEvent.submit(form);
    await screen.findByText("Try again.");
    expect(screen.queryByText(instruction)).toBeNull();
    expect(hint).toBeEnabled();
    expect(hint).not.toHaveAttribute("aria-describedby");
    fireEvent.click(screen.getByRole("button", { name: "Show next hint" }));
    expect(await screen.findByText("Hint 1")).toBeInTheDocument();
    fireEvent.click(hint);
    fireEvent.click(hint);
    expect(hint).toBeDisabled();
    expect(hint).toHaveAccessibleDescription("All hints are visible.");
    expect(screen.getByText("All hints are visible.")).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Check equal distances")).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it.each([
    [500, {}],
    [200, { kind: "acknowledged" }],
    [200, { ...workedReceipt, submissionId: " " }],
    [200, { ...workedReceipt, evidencePersisted: true }],
    [200, { ...workedReceipt, score: 1 }],
  ])(
    "retries a failed Worked acknowledgement with the same key (%i, %j)",
    async (status, response) => {
      const fetchMock = vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify(response), { status }))
        .mockResolvedValueOnce(new Response(JSON.stringify(workedReceipt), { status: 200 }));
      vi.stubGlobal("fetch", fetchMock);
      render(
        <PerpendicularBisectorPilot
          items={[{ activityId: "worked", mode: "worked_example", prompt: "Worked", answer: 4 }]}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      await screen.findByText(/could not confirm/i);
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      await screen.findByText("Practice complete.");
      expect((fetchMock.mock.calls[0][1] as RequestInit).headers).toEqual(
        (fetchMock.mock.calls[1][1] as RequestInit).headers,
      );
      vi.unstubAllGlobals();
    },
  );

  it("completes three modes and uses a new key after a wrong answer", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(workedReceipt), { status: 200 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ kind: "graded", score: 1, maxScore: 1 }), { status: 200 }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ kind: "graded", score: 0, maxScore: 1, feedback: "Try again." }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ kind: "graded", score: 1, maxScore: 1 }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PerpendicularBisectorPilot
        items={[
          {
            activityId: "worked",
            mode: "worked_example",
            prompt: "Worked",
            answer: 4,
            solutionSteps: [{ description: "Set the distances equal." }],
          },
          {
            activityId: "guided",
            mode: "guided_practice",
            prompt: "Guided",
            hint: "Set the distances equal.",
          },
          { activityId: "independent", mode: "independent_practice", prompt: "Independent" },
        ]}
      />,
    );
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Find x from equal distances · Worked example",
      }),
    ).toBeVisible();
    expect(
      screen
        .getByText("Set the distances equal.")
        .compareDocumentPosition(screen.getByText("Answer: 4")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByText("Guided");
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Independent");
    expect(
      screen.getByRole("heading", { level: 3, name: "Find x from equal distances · On your own" }),
    ).toBeVisible();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "99" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Try again.");
    expect(screen.getByText(/correct this answer for practice/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try a new problem" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/corrected answer does not count/i);
    expect(screen.getByRole("button", { name: "Try a new problem" })).toBeInTheDocument();
    for (const [, request] of fetchMock.mock.calls.slice(0, 2)) {
      expect(JSON.parse(request.body)).not.toHaveProperty("attemptNumber");
      expect(JSON.parse(request.body)).not.toHaveProperty("prompt");
    }
    const firstIndependent = fetchMock.mock.calls[2][1] as RequestInit;
    const corrected = fetchMock.mock.calls[3][1] as RequestInit;
    expect(JSON.parse(firstIndependent.body as string)).toEqual({
      rawResponse: "99",
      hintsUsed: 0,
      revealStepsSeen: 0,
      attemptNumber: 1,
      prompt: "Independent",
    });
    expect(JSON.parse(corrected.body as string)).toEqual({
      rawResponse: "4",
      hintsUsed: 0,
      revealStepsSeen: 0,
      attemptNumber: 2,
      prompt: "Independent",
    });
    expect((firstIndependent.headers as Record<string, string>)["Idempotency-Key"]).not.toBe(
      (corrected.headers as Record<string, string>)["Idempotency-Key"],
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    vi.unstubAllGlobals();
  });
  it("does not skip Guided practice after repeated pending Worked clicks", async () => {
    let finish!: (response: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PerpendicularBisectorPilot
        items={[
          { activityId: "worked", mode: "worked_example", prompt: "Worked", answer: 4 },
          { activityId: "guided", mode: "guided_practice", prompt: "Guided" },
          { activityId: "independent", mode: "independent_practice", prompt: "Independent" },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Continue" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    await act(async () => finish(new Response(JSON.stringify(workedReceipt), { status: 200 })));
    expect(await screen.findByText("Guided")).toBeInTheDocument();
    expect(screen.queryByText("Independent")).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("uses a new request key when the student edits an answer after a failed save", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("failure", { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ kind: "graded", score: 1, maxScore: 1 }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PerpendicularBisectorPilot
        items={[{ activityId: "independent", mode: "independent_practice", prompt: "Independent" }]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "99" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/could not confirm/i);
    expect(screen.queryByText("Check equal distances")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/does not count/i);
    expect(screen.getByRole("button", { name: "Try a new problem" })).toBeInTheDocument();
    const first = fetchMock.mock.calls[0][1] as RequestInit;
    const second = fetchMock.mock.calls[1][1] as RequestInit;
    expect((first.headers as Record<string, string>)["Idempotency-Key"]).not.toBe(
      (second.headers as Record<string, string>)["Idempotency-Key"],
    );
    expect(JSON.parse(second.body as string).rawResponse).toBe("4");
    vi.unstubAllGlobals();
  });

  it("checks geometry and equation steps separately and keeps retries assisted", async () => {
    const grade = (score: number) =>
      new Response(
        JSON.stringify({ kind: "graded", score, maxScore: 1, evidencePersisted: false }),
      );
    const send = vi
      .fn()
      .mockResolvedValueOnce(grade(0))
      .mockResolvedValueOnce(new Response("", { status: 503 }))
      .mockResolvedValueOnce(grade(0))
      .mockResolvedValueOnce(grade(1));
    vi.stubGlobal("fetch", send);
    render(
      <PerpendicularBisectorPilot
        items={[
          { activityId: "independent", mode: "independent_practice", prompt: "Original problem" },
        ]}
      />,
    );
    const attempt = (value: string) => {
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    };
    expect(screen.queryByText("Check equal distances")).not.toBeInTheDocument();
    attempt("99");
    fireEvent.click(await screen.findByRole("button", { name: "Check equal distances" }));
    fireEvent.click(screen.getByRole("button", { name: "PA = AB" }));
    expect(screen.getByText(/Measure from P to each endpoint/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Coefficient of x")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "PA = PB" }));
    const check = (name: string, value: string) => {
      fireEvent.change(screen.getByLabelText(name), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Check this step" }));
    };
    check("Coefficient of x", "7");
    expect(screen.getByText(/Subtract 2x from both sides/)).toBeInTheDocument();
    check("Coefficient of x", "3");
    check("Value of x", "15");
    expect(screen.getByText(/Divide both sides by 3/)).toBeInTheDocument();
    check("Value of x", "10/2");
    expect(screen.getByText(/Return to the original problem/)).toBeInTheDocument();
    expect(send).toHaveBeenCalledTimes(1);
    attempt("12");
    await screen.findByText(/could not confirm/i);
    attempt("12");
    await screen.findByText(/Check your answer and try again/);
    attempt("7");
    await screen.findByText(/Correct with help/);
    expect(screen.getByRole("button", { name: "Try a new problem" })).toBeInTheDocument();
    expect(send.mock.calls.map(([, request]) => JSON.parse(request.body).attemptNumber)).toEqual([
      1, 2, 2, 3,
    ]);
    expect(screen.queryByText("Practice complete.")).not.toBeInTheDocument();
    expect(send.mock.calls.map(([, request]) => JSON.parse(request.body).hintsUsed)).toEqual([
      0, 1, 1, 1,
    ]);
    expect(send.mock.calls[2][1]).toEqual({
      ...send.mock.calls[1][1],
      signal: expect.any(AbortSignal),
    });
    vi.unstubAllGlobals();
  });

  it("resumes at the server's Independent problem and offers a fresh problem after uncredited work", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: false }),
        ),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <PerpendicularBisectorPilot
        items={[
          { activityId: "worked", mode: "worked_example", prompt: "Worked" },
          { activityId: "guided", mode: "guided_practice", prompt: "Guided" },
          {
            activityId: "independent",
            mode: "independent_practice",
            prompt: "Fresh question",
            attemptNumber: 4,
          },
        ]}
      />,
    );
    expect(screen.getByText("Fresh question")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("button", { name: "Try a new problem" });
    expect(screen.getByRole("status")).toHaveTextContent(/does not count/i);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      rawResponse: "5",
      hintsUsed: 0,
      revealStepsSeen: 0,
      attemptNumber: 4,
      prompt: "Fresh question",
    });
    vi.unstubAllGlobals();
  });

  it("refreshes a conflicting Independent submission and can retry an unchanged projection", async () => {
    const send = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 409 }))
      .mockResolvedValueOnce(
        Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: true }),
      );
    vi.stubGlobal("fetch", send);
    render(
      <PerpendicularBisectorPilot
        items={[{ activityId: "independent", mode: "independent_practice", prompt: "Original" }]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/refresh your practice/i);
    const button = screen.getByRole("button", { name: "Refresh current problem" });
    refresh.mockClear();
    fireEvent.click(button);
    expect(refresh).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Practice complete.");
    expect(send.mock.calls[1][1].body).toEqual(send.mock.calls[0][1].body);
    expect(send.mock.calls[1][1].headers["Idempotency-Key"]).not.toEqual(
      send.mock.calls[0][1].headers["Idempotency-Key"],
    );
    vi.unstubAllGlobals();
  });

  it("can review Worked and Guided again without resetting the Independent attempt", async () => {
    const send = vi.fn().mockImplementation(async (_url, request) => {
      const args = JSON.parse(request.body);
      return Response.json(
        args.rawResponse === ""
          ? workedReceipt
          : {
              kind: "graded",
              score: args.rawResponse === "99" ? 0 : 1,
              maxScore: 1,
              evidencePersisted: false,
            },
      );
    });
    vi.stubGlobal("fetch", send);
    render(
      <PerpendicularBisectorPilot
        items={[
          { activityId: "w", mode: "worked_example", prompt: "Worked example", answer: 3 },
          { activityId: "g", mode: "guided_practice", prompt: "Guided example" },
          {
            activityId: "i",
            mode: "independent_practice",
            prompt: "Independent example",
            attemptNumber: 5,
          },
        ]}
      />,
    );
    const check = (value: string) => {
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    };
    fireEvent.click(screen.getByRole("button", { name: "Review Worked and Guided examples" }));
    await screen.findByText("Worked example");
    fireEvent.click(screen.getByRole("button", { name: "Return to Independent practice" }));
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "9" } });
    const reviewButton = screen.getByRole("button", { name: "Review Worked and Guided examples" });
    expect(reviewButton).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "" } });
    expect(reviewButton).toBeDisabled();
    expect(screen.getByText(/check your answer before you review/i)).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
    check("99");
    await screen.findByText(/correct this answer for practice/i);
    fireEvent.click(screen.getByRole("button", { name: "Review Worked and Guided examples" }));
    await screen.findByText("Worked example");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByText("Guided example");
    check("3");
    await screen.findByText("Independent example");
    expect(screen.getByText(/correct this answer for practice/i)).toBeInTheDocument();
    check("4");
    await screen.findByText(/correct with help/i);
    expect(
      send.mock.calls.map(([, request]) => {
        const d = JSON.parse(request.body);
        return [d.attemptNumber, d.hintsUsed];
      }),
    ).toEqual([
      [5, 0],
      [undefined, 0],
      [undefined, 0],
      [6, 1],
    ]);
    vi.unstubAllGlobals();
  });

  it("offers help on the missed problem after reload and submits that prompt only as a correction", async () => {
    const send = vi.fn().mockResolvedValueOnce(
      Response.json({
        kind: "graded",
        score: 1,
        maxScore: 1,
        evidencePersisted: false,
      }),
    );
    vi.stubGlobal("fetch", send);
    try {
      const items = [
        {
          activityId: "i",
          mode: "independent_practice",
          prompt: "Fresh equation",
          correctionPrompt: "Missed equation",
          attemptNumber: 3,
          lastQuestion: true,
        },
      ] as const;
      render(<PerpendicularBisectorPilot items={[...items]} />);
      expect(screen.getByText("Fresh equation")).toBeVisible();
      const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
      click("Correct the previous problem");
      expect(screen.getByText("Missed equation")).toBeVisible();
      click("Check equal distances");
      click("PA = PB");
      expect(screen.getByLabelText("Coefficient of x")).toBeVisible();
      click("Try a new problem");
      expect(screen.getByText("Fresh equation")).toBeVisible();
      expect(screen.queryByLabelText("Coefficient of x")).toBeNull();
      expect(send).not.toHaveBeenCalled();
      click("Correct the previous problem");
      click("Check equal distances");
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "7" } });
      click("Check answer");
      await screen.findByText(/correct with help/i);
      expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
        prompt: "Missed equation",
        attemptNumber: 3,
        hintsUsed: 1,
      });
      expect(screen.getByRole("button", { name: "Try a new problem" })).toBeVisible();
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it("does not carry a correction answer or its help into a fresh problem", async () => {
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
        <PerpendicularBisectorPilot
          items={[
            {
              activityId: "i",
              mode: "independent_practice",
              prompt: "Fresh equation",
              correctionPrompt: "Previous miss",
              attemptNumber: 4,
            },
          ]}
        />,
      );
      const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
      click("Correct the previous problem");
      click("Check equal distances");
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "8" } });
      click("Try a new problem");
      expect(screen.getByLabelText("Your answer")).toHaveValue("");
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
      click("Check answer");
      await screen.findByText("Practice complete.");
      expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
        prompt: "Fresh equation",
        attemptNumber: 4,
        hintsUsed: 0,
        rawResponse: "4",
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("can still correct an exhausted final equation after reload", () => {
    render(
      <PerpendicularBisectorPilot
        items={[
          {
            activityId: "i",
            mode: "independent_practice",
            prompt: "Last missed",
            attemptNumber: 5,
            resume: "retry",
            lastQuestion: true,
          },
        ]}
      />,
    );
    expect(screen.getByText("Last missed")).toBeVisible();
    expect(screen.getByRole("button", { name: "Check equal distances" })).toBeEnabled();
    expect(screen.getByText(/no new problem/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Try a new problem" })).toBeNull();
  });

  it("keeps corrections available on the last question without offering another question", async () => {
    const send = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ kind: "graded", score: 0, maxScore: 1, evidencePersisted: false }),
      )
      .mockResolvedValueOnce(
        Response.json({ kind: "graded", score: 1, maxScore: 1, evidencePersisted: false }),
      );
    vi.stubGlobal("fetch", send);
    render(
      <PerpendicularBisectorPilot
        items={[
          {
            activityId: "i",
            mode: "independent_practice",
            prompt: "Last",
            attemptNumber: 10,
            lastQuestion: true,
          },
        ]}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "99" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/no new problem/i);
    expect(screen.queryByRole("button", { name: "Try a new problem" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText(/corrected answer/i);
    expect(screen.getByText(/no new problem/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try a new problem" })).toBeNull();
    vi.unstubAllGlobals();
  });

  it.each([
    [0, 0],
    [-1, 1],
    [0.5, 1],
    [2, 1],
    [1, 2],
  ])(
    "rejects an invalid grade of %s out of %s before offering help or advancing",
    async (score, maxScore) => {
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValue(new Response(JSON.stringify({ kind: "graded", score, maxScore }))),
      );
      render(
        <PerpendicularBisectorPilot
          items={[
            { activityId: "independent", mode: "independent_practice", prompt: "Original problem" },
          ]}
        />,
      );
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      await screen.findByText("The server response is invalid.");
      expect(screen.queryByText("Check equal distances")).not.toBeInTheDocument();
      expect(screen.getByText("Original problem")).toBeInTheDocument();
      vi.unstubAllGlobals();
    },
  );
});
