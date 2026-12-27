import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { completePhaseRequest, skipPhaseRequest } from "@/lib/phase-completion/client";

const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

describe("phase saves", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const phase = {
    lessonId: "module-3-lesson-2",
    phaseNumber: 4,
    idempotencyKey: "client-phase-key",
  };

  describe.each([
    {
      name: "complete",
      save: () => completePhaseRequest({ ...phase, timeSpent: 75 }),
      saved: { success: true, alreadyCompleted: true },
      error: "PhaseCompletionError",
    },
    {
      name: "skip",
      save: () => skipPhaseRequest(phase),
      saved: { success: true, alreadySkipped: true },
      error: "PhaseSkipError",
    },
  ])("$name", ({ save, saved, error }) => {
    it.each(["<html>", "", "null", "{}", '{"success":false}', '{"success":"true"}'])(
      "rejects an unconfirmed HTTP 200 reply (%s)",
      async (body) => {
        fetchMock.mockResolvedValueOnce(new Response(body));
        await expect(save()).rejects.toMatchObject({
          name: error,
          message: "We could not confirm the save. Try again.",
        });
      },
    );

    it("accepts the saved result when the first reply was lost", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Connection lost"));
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(saved)));
      await expect(save()).rejects.toThrow("Connection lost");
      await expect(save()).resolves.toStrictEqual(saved);
      expect(fetchMock.mock.calls[1]).toEqual(fetchMock.mock.calls[0]);
    });

    it("preserves an HTTP conflict even if the body says success", async () => {
      fetchMock.mockResolvedValueOnce(
        new Response('{"success":true,"error":"Phase changed"}', { status: 409 }),
      );
      await expect(save()).rejects.toMatchObject({
        name: error,
        status: 409,
        message: "Phase changed",
        transient: false,
      });
    });
  });

  it("sends the opaque completion key in the established JSON body", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, nextPhaseUnlocked: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    await expect(
      completePhaseRequest({
        lessonId: "module-3-lesson-2",
        phaseNumber: 4,
        timeSpent: 75,
        idempotencyKey: "client-completion-key",
      }),
    ).resolves.toStrictEqual({ success: true, nextPhaseUnlocked: true });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const requestCall = fetchMock.mock.calls[0];
    if (!requestCall) throw new Error("Expected one completion request");
    const [url, init] = requestCall;
    if (!init) throw new Error("Expected completion request options");

    expect(url).toBe("/api/phases/complete");
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).has("Idempotency-Key")).toBe(false);
    expect(JSON.parse(String(init.body))).toStrictEqual({
      lessonId: "module-3-lesson-2",
      phaseNumber: 4,
      timeSpent: 75,
      idempotencyKey: "client-completion-key",
    });
  });
});
