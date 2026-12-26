import { render, screen, fireEvent } from "@testing-library/react";
import { afterEach, it, vi, expect } from "vitest";
import { ReviewSession } from "@/components/student/ReviewSession";
afterEach(() => vi.unstubAllGlobals());
it("lets a student retry a load failure without an empty success state", async () => {
  const read = vi
    .fn()
    .mockRejectedValueOnce(new Error("Unavailable"))
    .mockImplementation(async (url) =>
      Response.json(url.includes("getDueTerms") ? [] : { languageMode: "en_to_en" }),
    );
  vi.stubGlobal("fetch", read);
  render(<ReviewSession unit={1} />);
  expect(screen.getByRole("heading", { name: "Due review" })).toBeVisible();
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.queryByText(/caught up/i)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByText(/No terms are due/)).toBeVisible();
  expect(screen.getByRole("link", { name: /Study Hub/ })).toBeVisible();
});
it("keeps the current queue stable after a rating and a study update", async () => {
  const post = vi.fn(async () => Response.json({ success: true }));
  const read = vi.fn(async (url: string, options: RequestInit) =>
    options.method === "POST"
      ? post()
      : Response.json(
          url.includes("getDueTerms")
            ? [
                { termSlug: "assets", scheduledFor: 24 },
                { termSlug: "equity", scheduledFor: 30 },
              ]
            : { languageMode: "en_to_en" },
        ),
  );
  vi.stubGlobal("fetch", read);
  render(<ReviewSession unit={1} />);
  fireEvent.click(await screen.findByText("Assets"));
  const good = screen.getByRole("button", { name: "Good" });
  fireEvent.click(good);
  fireEvent.click(good);
  expect(await screen.findByText("Equity")).toBeVisible();
  expect(post).toHaveBeenCalledTimes(1);
  expect(read.mock.calls.filter(([url]) => url.includes("getDueTerms"))).toHaveLength(1);
  fireEvent.click(screen.getByText("Equity"));
  fireEvent.click(screen.getByRole("button", { name: "Again" }));
  expect(await screen.findByText("Session complete")).toBeVisible();
  expect(JSON.parse(String(read.mock.calls.at(-1)![1].body)).args).toMatchObject({
    expectedDue: 30,
    finalSession: { itemsSeen: 2, itemsCorrect: 1, activityType: "srs_review" },
  });
});
it("distinguishes an unavailable unit from no work due", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json([])),
  );
  render(<ReviewSession unit={9} />);
  expect(await screen.findByText(/No glossary terms/)).toBeVisible();
  expect(screen.queryByText(/No terms are due/)).toBeNull();
});
