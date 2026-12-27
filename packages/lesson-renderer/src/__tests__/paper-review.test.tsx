import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, it, vi, expect } from "vitest";
import { PaperReview } from "../components/PaperReview";
import { paperColumns, recordPaperResult } from "../components/paper-result";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const ids = { classId: "room", submissionId: "attempt" };
const paper = { outcome: "assisted", reviewedAt: 1000 } as const;
const draft = { ...ids, expectedAt: 1000, outcome: "independent" };
it("requires a teacher choice and sends only the attempt, class and previous review time", async () => {
  const post = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(new Response(null, { status: 409 }));
  vi.stubGlobal("fetch", post);
  render(<PaperReview {...ids} paper={paper} />);
  fireEvent.click(screen.getByText("Independent paper result"));
  const save = screen.getByRole("button", { name: "Save paper result" });
  expect((save as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(/Paper result · Correct with help/)).toBeTruthy();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "independent" } });
  fireEvent.click(save);
  await screen.findByRole("alert");
  expect(post.mock.calls[0][0]).toBe("/api/teacher/checkpoint-paper");
  expect(JSON.parse(post.mock.calls[0][1].body)).toEqual(draft);
  fireEvent.click(save);
  await waitFor(() => expect(screen.getByRole("alert").textContent).toMatch(/reload/i));
  expect((save as HTMLButtonElement).disabled).toBe(true);
});
it("keeps the choice and allows a retry when the save stalls", async () => {
  const controller = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
  const reload = vi.fn();
  vi.stubGlobal("location", { reload });
  const post = vi.fn(
    (_url, { signal }) =>
      new Promise((_resolve, reject) => {
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  vi.stubGlobal("fetch", post);
  render(<PaperReview {...ids} paper={paper} />);
  fireEvent.click(screen.getByText("Independent paper result"));
  const select = screen.getByRole("combobox") as HTMLSelectElement;
  const save = screen.getByRole("button", { name: "Save paper result" }) as HTMLButtonElement;
  fireEvent.change(select, { target: { value: "independent" } });
  fireEvent.click(save);
  expect(save.disabled).toBe(true);
  expect(timeout).toHaveBeenCalledWith(30_000);
  controller.abort(new DOMException("Timeout", "TimeoutError"));
  expect((await screen.findByRole("alert")).textContent).toMatch(/reload/i);
  expect(select.value).toBe("independent");
  expect(save.disabled).toBe(false);
  expect(JSON.parse(post.mock.calls[0][1].body)).toEqual(draft);
  expect(reload).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Reload saved answers" }));
  expect(reload).toHaveBeenCalledOnce();
});
it("starts blank with no withdrawal, then refreshes the export after a save", async () => {
  const post = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  const reload = vi.fn();
  vi.stubGlobal("location", { reload });
  vi.stubGlobal("fetch", post);
  render(<PaperReview {...ids} />);
  fireEvent.click(screen.getByText("Independent paper result"));
  expect(screen.queryByRole("option", { name: /withdraw/i })).toBeNull();
  const select = screen.getByRole("combobox");
  expect((select as HTMLSelectElement).value).toBe("");
  fireEvent.change(select, { target: { value: "retry" } });
  fireEvent.click(screen.getByRole("button", { name: "Save paper result" }));
  await waitFor(() => expect(reload).toHaveBeenCalledOnce());
  expect(JSON.parse(post.mock.calls[0][1].body)).toEqual({
    ...ids,
    expectedAt: null,
    outcome: "retry",
  });
});
it("keeps paper judgments out of the old row format until one is recorded", () => {
  expect(paperColumns()).toEqual([]);
  expect(paperColumns(paper)).toEqual(["paper.v1", "1970-01-01T00:00:01.000Z", "assisted"]);
  expect(paperColumns({ ...paper, outcome: "withdrawn" })).toEqual([
    "paper.v1",
    "1970-01-01T00:00:01.000Z",
    "withdrawn",
  ]);
});
it("accepts only a known outcome, complete IDs and a prior version", async () => {
  const record = vi
    .fn()
    .mockResolvedValueOnce(true)
    .mockResolvedValueOnce(false)
    .mockRejectedValueOnce(new Error("private"));
  const send = (value: unknown) =>
    recordPaperResult(
      new Request("http://localhost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      }),
      record,
    );
  for (const value of [
    null,
    {},
    { ...draft, classId: " " },
    { ...draft, submissionId: 42 },
    { ...draft, teacherId: "fake" },
    { ...draft, outcome: "mastery" },
    { ...draft, expectedAt: 0.1 },
    { ...draft, expectedAt: null, outcome: "withdrawn" },
  ]) {
    expect((await send(value)).status).toBe(400);
  }
  const plain = new Request("http://localhost", { method: "POST", body: JSON.stringify(draft) });
  expect((await recordPaperResult(plain, record)).status).toBe(415);
  expect(record).not.toHaveBeenCalled();
  expect((await send(draft)).status).toBe(204);
  expect(record).toHaveBeenCalledWith(draft);
  expect((await send(draft)).status).toBe(409);
  const failure = await send(draft);
  expect(failure.status).toBe(500);
  expect(await failure.text()).not.toContain("private");
});
