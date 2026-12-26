import { expect, it, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { GLOSSARY } from "@/lib/study/glossary";
import { FlashcardsPageClient } from "@/app/student/study/flashcards/FlashcardsPageClient";
import { ReviewPageClient } from "@/app/student/study/review/ReviewPageClient";
import { MatchingPageClient } from "@/app/student/study/matching/MatchingPageClient";
import { SpeedRoundPageClient } from "@/app/student/study/speed-round/SpeedRoundPageClient";
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams() }));
afterEach(() => vi.unstubAllGlobals());
const term = GLOSSARY[0];
const props = { allTerms: [term], moduleNumbers: [] };
const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const ok = () => Response.json({ success: true });
it("starts all 76 flashcards from the default selection", () => {
  render(<FlashcardsPageClient allTerms={GLOSSARY} moduleNumbers={[1]} />);
  click(/Start Flashcard Session \(76 cards\)/);
  expect(screen.getByTestId("term-prompt")).toBeVisible();
});
it("retries a failed rating before advancing and a failed session without repeating the rating", async () => {
  const send = vi
    .fn()
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce(ok())
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(ok());
  vi.stubGlobal("fetch", send);
  render(<FlashcardsPageClient {...props} />);
  click(/Start Flashcard/);
  fireEvent.click(screen.getByTestId("term-prompt"));
  fireEvent.click(screen.getByTestId("rate-again"));
  fireEvent.click(await screen.findByRole("button", { name: /Retry/i }));
  expect(await screen.findByText("Review Complete")).toBeVisible();
  fireEvent.click(await screen.findByRole("button", { name: /Retry/i }));
  expect(await screen.findByText("Progress saved")).toBeVisible();
  const payloads = send.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(payloads).toHaveLength(4);
  expect(payloads[0]).toMatchObject({
    termSlug: term.slug,
    rating: "again",
    attemptId: expect.any(String),
  });
  expect(payloads[2]).toMatchObject({
    activityType: "flashcards",
    results: { itemsSeen: 1, itemsIncorrect: 1 },
  });
  expect(payloads[0]).toEqual(payloads[1]);
  expect(payloads[2]).toEqual(payloads[3]);
});
it("shows a retry instead of an empty queue on a failed load and saves reviews by term slug", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(Response.json([term.slug]))
    .mockResolvedValueOnce(ok())
    .mockResolvedValueOnce(ok());
  vi.stubGlobal("fetch", send);
  render(<ReviewPageClient />);
  expect(await screen.findByText(/could not load your reviews/i)).toBeVisible();
  expect(screen.queryByText(/All Caught Up/)).toBeNull();
  click(/Retry/i);
  fireEvent.click(await screen.findByRole("button", { name: /Start.*Review/i }));
  fireEvent.click(screen.getByTestId("term-prompt"));
  fireEvent.click(screen.getByTestId("rate-good"));
  expect(await screen.findByText("Progress saved")).toBeVisible();
  expect(JSON.parse(send.mock.calls[2][1].body)).toMatchObject({
    termSlug: term.slug,
    rating: "good",
  });
  expect(JSON.parse(send.mock.calls[3][1].body)).toMatchObject({ activityType: "srs_review" });
});
it("offers flashcards on an empty queue", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([])));
  render(<ReviewPageClient />);
  expect(await screen.findByRole("link", { name: /Flashcards/i })).toHaveAttribute(
    "href",
    "/student/study/flashcards",
  );
  expect(screen.queryByText(/Great job/i)).toBeNull();
});
it("reports matching once per game including a replay", async () => {
  const send = vi.fn().mockImplementation(async () => ok());
  vi.stubGlobal("fetch", send);
  render(<MatchingPageClient {...props} />);
  click(/Start Matching Game/);
  for (const count of [1, 2]) {
    fireEvent.click(screen.getByText(term.term));
    fireEvent.click(screen.getByText(term.definition));
    expect(await screen.findByText("Progress saved")).toBeVisible();
    expect(send).toHaveBeenCalledTimes(count);
    expect(screen.getByRole("link", { name: /Back to Study Hub/i })).toHaveAttribute(
      "href",
      "/student/study",
    );
    if (count === 1) click(/Play again/i);
  }
  const requests = send.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(requests[0].activityType).toBe("matching");
  expect(requests[0].attemptId).not.toBe(requests[1].attemptId);
});
it("saves a speed round before timeout", async () => {
  const send = vi.fn().mockResolvedValue(ok());
  vi.stubGlobal("fetch", send);
  render(<SpeedRoundPageClient {...props} />);
  click(/Start Speed Round/);
  fireEvent.click(screen.getByText(term.definition));
  await waitFor(() => expect(screen.getByText("Progress saved")).toBeVisible(), { timeout: 2500 });
  expect(send).toHaveBeenCalledTimes(1);
  const payload = JSON.parse(send.mock.calls[0][1].body);
  expect(payload.results.durationSeconds).toBeGreaterThan(0);
  expect(
    screen.getByText(`You saw 1 question in ${payload.results.durationSeconds}s`),
  ).toBeVisible();
  expect(payload).toMatchObject({
    activityType: "speed_round",
    results: { itemsSeen: 1, itemsCorrect: 1 },
  });
});
it("saves each Module 3 term once and then sends the six-card summary", async () => {
  const terms = GLOSSARY.filter((t) => t.modules?.includes(3));
  const send = vi.fn().mockImplementation(async () => ok());
  vi.stubGlobal("fetch", send);
  render(<FlashcardsPageClient allTerms={GLOSSARY} moduleNumbers={[3]} />);
  click(/Module 3 \(6 terms\)/);
  click(/Start Flashcard Session \(6 cards\)/);
  for (const [index, item] of terms.entries()) {
    const card = await screen.findByTestId("term-prompt");
    expect(card).toHaveTextContent(item.term);
    fireEvent.click(card);
    fireEvent.click(screen.getByTestId(index === 0 ? "rate-again" : "rate-good"));
  }
  expect(await screen.findByText("Progress saved")).toBeVisible();
  const payloads = send.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(payloads.slice(0, -1).map((p) => p.termSlug)).toEqual(terms.map((t) => t.slug));
  expect(payloads.at(-1)).toMatchObject({
    activityType: "flashcards",
    moduleNumber: 3,
    results: { itemsSeen: 6, itemsCorrect: 5, itemsIncorrect: 1 },
  });
});

it.each([
  ["flashcards", FlashcardsPageClient],
  ["matching", MatchingPageClient],
  ["speed round", SpeedRoundPageClient],
] as const)("keeps study choices inside the phone margins on %s", (_, Page) => {
  const { container } = render(<Page {...props} />);
  expect(container.firstElementChild).toHaveClass("px-4");
});
