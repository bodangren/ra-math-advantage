import { act, renderHook, waitFor } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import { usePhaseProgress } from "@/hooks/usePhaseProgress";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("reads fresh progress for the next student who opens the same lesson", async () => {
  const response = (status: string) => Response.json({ phases: [{ phaseId: "p1", status }] });
  const fetchData = vi
    .fn()
    .mockResolvedValueOnce(response("completed"))
    .mockResolvedValueOnce(response("available"));
  vi.stubGlobal("fetch", fetchData);
  const first = renderHook(() => usePhaseProgress("same-lesson"));
  await waitFor(() => expect(first.result.current.data?.phases[0].status).toBe("completed"));
  first.unmount();
  const second = renderHook(() => usePhaseProgress("same-lesson"));
  await waitFor(() => expect(second.result.current.data?.phases[0].status).toBe("available"));
  expect(fetchData).toHaveBeenCalledTimes(2);
});

it("retains the current lesson slug when retrying an older identifier", async () => {
  const savedPath = location.pathname;
  history.replaceState({}, "", "/student/lesson/unit-3-lesson-6");
  try {
    const fetchData = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: "Lesson not found" }, { status: 404 }))
      .mockResolvedValueOnce(Response.json({ phases: [{ phaseId: "p2", status: "available" }] }));
    vi.stubGlobal("fetch", fetchData);
    const view = renderHook(() => usePhaseProgress("older-identifier"));
    await waitFor(() => expect(view.result.current.data?.phases[0].phaseId).toBe("p2"));
    expect(fetchData).toHaveBeenLastCalledWith("/api/lessons/unit-3-lesson-6/progress", {
      cache: "no-store",
    });
  } finally {
    history.replaceState({}, "", savedPath);
  }
});

it("lets the student retry a failed progress request after a save", async () => {
  const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const fetchData = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: "Unavailable" }, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ phases: [{ phaseId: "p1", status: "completed" }] }));
    vi.stubGlobal("fetch", fetchData);
    const view = renderHook(() => usePhaseProgress("lesson"));
    await waitFor(() => expect(view.result.current.isError).toBe(true));
    await act(async () => view.result.current.refetch());
    expect(view.result.current.isError).toBe(false);
    expect(view.result.current.data?.phases[0].status).toBe("completed");
    expect(fetchData).toHaveBeenCalledTimes(2);
  } finally {
    quiet.mockRestore();
  }
});
