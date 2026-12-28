import { expect, it, vi, afterEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { GLOSSARY } from "@/lib/study/glossary";
import { FlashcardsPageClient } from "@/app/student/[course]/study/flashcards/FlashcardsPageClient";
import { ReviewPageClient } from "@/app/student/[course]/study/review/ReviewPageClient";
import { MatchingPageClient } from "@/app/student/[course]/study/matching/MatchingPageClient";
import { SpeedRoundPageClient } from "@/app/student/[course]/study/speed-round/SpeedRoundPageClient";
import FlashcardsPage from "@/app/student/[course]/study/flashcards/page";
import MatchingPage from "@/app/student/[course]/study/matching/page";
import ReviewPage from "@/app/student/[course]/study/review/page";
import SpeedRoundPage from "@/app/student/[course]/study/speed-round/page";

const access = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(location.search) }));
afterEach(() => vi.unstubAllGlobals());
const term = GLOSSARY[0];
const userId = "profiles:first";
const props = { userId, allTerms: [term], moduleNumbers: [] };
const click = (name: RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const ok = () => Response.json({ success: true });
function expectStudyUser(send: ReturnType<typeof vi.fn>) {
  for (const [, init] of send.mock.calls) {
    expect(new Headers(init.headers).get("x-lesson-user")).toBe(userId);
  }
}
function expectFailedSaveOptions() {
  expect(screen.queryByRole("link", { name: /Back to Study Hub/ })).toBeNull();
  expect(screen.getByRole("link", { name: "Leave without saving" })).toHaveAttribute(
    "href",
    "/student/im3/study",
  );
}
it.each([
  ["flashcards", FlashcardsPage],
  ["matching", MatchingPage],
  ["review", ReviewPage],
  ["speed round", SpeedRoundPage],
] as const)("starts a separate %s session for each signed-in student", async (_, Page) => {
  for (const sub of [userId, "profiles:second"]) {
    access.mockResolvedValueOnce({ claims: { sub } });
    const game = await Page({ params: Promise.resolve({ course: "im3" }) });
    expect(game.key).toBe(sub);
    expect(game.props.userId).toBe(sub);
  }
});

it("clears a failed review save when another student opens the same page", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json([term.slug]))
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(Response.json([]));
  vi.stubGlobal("fetch", send);
  const open = (sub: string) => {
    access.mockResolvedValueOnce({ claims: { sub } });
    return ReviewPage({ params: Promise.resolve({ course: "im3" }) });
  };
  const { rerender } = render(await open(userId));
  fireEvent.click(await screen.findByRole("button", { name: /Start.*Review/i }));
  fireEvent.click(screen.getByTestId("term-prompt"));
  click(/^Good$/);
  expect(await screen.findByRole("button", { name: "Retry" })).toBeVisible();
  rerender(await open("profiles:second"));
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  expect(await screen.findByText("No terms are due for review now.")).toBeVisible();
  expect(send.mock.calls.map(([, init]) => new Headers(init.headers).get("x-lesson-user"))).toEqual(
    [userId, userId, "profiles:second"],
  );
});

it("starts all 76 flashcards from the default selection", () => {
  render(<FlashcardsPageClient userId={userId} allTerms={GLOSSARY} moduleNumbers={[1]} />);
  click(/Start Flashcard Session \(76 cards\)/);
  expect(screen.getByTestId("term-prompt")).toBeVisible();
  expect(screen.getByRole("progressbar")).toHaveAttribute("max", "76");
});
it("shows the pending rating, failure and recovery before the next card", async () => {
  const requests: ((response: Response) => void)[] = [];
  vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => requests.push(resolve)));
  render(
    <FlashcardsPageClient userId={userId} allTerms={GLOSSARY.slice(0, 2)} moduleNumbers={[]} />,
  );
  click(/Start Flashcard/);
  expect(screen.queryByText("Saving...")).toBeNull();
  fireEvent.click(screen.getByTestId("term-prompt"));
  click(/^Good$/);
  expect(screen.getByRole("status")).toHaveTextContent("Saving...");
  expect(screen.getByTestId("rate-good")).toBeDisabled();
  requests[0](new Response(null, { status: 503 }));
  const retry = await screen.findByRole("button", { name: "Retry" });
  expect(screen.queryByText("Saving...")).toBeNull();
  expect(screen.queryByText("Progress saved")).toBeNull();
  fireEvent.click(retry);
  expect(screen.getByRole("status")).toHaveTextContent("Saving...");
  expect(screen.queryByText(/Not saved/)).toBeNull();
  requests[1](ok());
  expect(await screen.findByText("Progress saved")).toBeVisible();
  expect(screen.getByTestId("term-prompt")).toHaveTextContent(GLOSSARY[1].term);
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "1");
  expect(requests).toHaveLength(2);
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
  const retryRating = await screen.findByRole("button", { name: /Retry/i });
  expectFailedSaveOptions();
  fireEvent.click(retryRating);
  expect(await screen.findByText("Review Complete")).toBeVisible();
  const retrySession = await screen.findByRole("button", { name: /Retry/i });
  expect(screen.queryByRole("button", { name: "Study again" })).toBeNull();
  expectFailedSaveOptions();
  fireEvent.click(retrySession);
  expect(await screen.findByText("Progress saved")).toBeVisible();
  const payloads = send.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(payloads).toHaveLength(4);
  expectStudyUser(send);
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
  expect(screen.getByRole("link", { name: /Back to Study Hub/ })).toHaveAttribute(
    "href",
    "/student/im3/study",
  );
  send.mockImplementation(async () => ok());
  click(/Study again/);
  expect(screen.queryByText("Progress saved")).toBeNull();
  fireEvent.click(screen.getByTestId("term-prompt"));
  click(/^Good$/);
  expect(await screen.findByText("Progress saved")).toBeVisible();
  const replay = send.mock.calls.slice(4).map(([, init]) => JSON.parse(init.body));
  expect(replay).toHaveLength(2);
  expect(replay[0].attemptId).not.toEqual(payloads[0].attemptId);
  expect(replay[1]).toMatchObject({
    attemptId: replay[0].attemptId,
    results: { itemsSeen: 1, itemsCorrect: 1 },
  });
});
it("shows a retry instead of an empty queue on a failed load and saves reviews by term slug", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(Response.json([term.slug]))
    .mockResolvedValueOnce(ok())
    .mockResolvedValueOnce(ok());
  vi.stubGlobal("fetch", send);
  render(<ReviewPageClient userId={userId} />);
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
  expect(screen.getByRole("link", { name: /Back to Study Hub/ })).toHaveAttribute(
    "href",
    "/student/im3/study",
  );
  click(/Study again/);
  expect(screen.getByText(/Practice only/)).toBeVisible();
  fireEvent.click(screen.getByTestId("term-prompt"));
  click(/^Easy$/);
  expect(await screen.findByText("Review Complete")).toBeVisible();
  expect(screen.queryByText("Progress saved")).toBeNull();
  expect(screen.getByRole("button", { name: "Study again" })).toBeVisible();
  expect(send).toHaveBeenCalledTimes(4);
  expectStudyUser(send);
});
it("lets a student leave a failed review rating or retry the same rating", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json([term.slug]))
    .mockRejectedValueOnce(new Error("offline"))
    .mockImplementation(async () => ok());
  vi.stubGlobal("fetch", send);
  render(<ReviewPageClient userId={userId} />);
  fireEvent.click(await screen.findByRole("button", { name: /Start.*Review/i }));
  fireEvent.click(screen.getByTestId("term-prompt"));
  click(/^Good$/);
  const retry = await screen.findByRole("button", { name: "Retry" });
  expectFailedSaveOptions();
  fireEvent.click(retry);
  expect(await screen.findByText("Progress saved")).toBeVisible();
  expect(send.mock.calls[1][1].body).toBe(send.mock.calls[2][1].body);
  expectStudyUser(send);
  expect(screen.queryByText("Leave without saving")).toBeNull();
});
it("offers flashcards on an empty queue", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([])));
  render(<ReviewPageClient userId={userId} />);
  expect(await screen.findByRole("link", { name: /Flashcards/i })).toHaveAttribute(
    "href",
    "/student/im3/study/flashcards",
  );
  expect(screen.queryByText(/Great job/i)).toBeNull();
});
it("protects a pending matching result and lets a student retry or leave after failure", async () => {
  const send = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(ok());
  vi.stubGlobal("fetch", send);
  const terms = GLOSSARY.slice(0, 6);
  render(<MatchingPageClient userId={userId} allTerms={terms} moduleNumbers={[]} />);
  click(/Start Matching Game/);
  for (const item of terms) {
    fireEvent.click(screen.getByText(item.term));
    fireEvent.click(screen.getByText(item.definition));
  }
  expect(screen.getByRole("status")).toHaveTextContent("Saving progress");
  expect(screen.queryByRole("link")).toBeNull();
  const retry = await screen.findByRole("button", { name: "Retry" });
  expectFailedSaveOptions();
  expect(screen.queryByRole("button", { name: "Play again" })).toBeNull();
  fireEvent.click(retry);
  expect(screen.queryByRole("link")).toBeNull();
  expect(await screen.findByText("Progress saved")).toBeVisible();
  expect(send.mock.calls[0][1].body).toBe(send.mock.calls[1][1].body);
  expectStudyUser(send);
  expect(screen.queryByText("Leave without saving")).toBeNull();
  expect(screen.getByRole("link", { name: "Back to Study Hub" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Play again" })).toBeVisible();
});
it.each([
  [86401, 86400],
  [-30, 0],
  [45, 45],
])("keeps matching retryable after a clock change of %i seconds", async (elapsed, recorded) => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: "false" }))
    .mockResolvedValueOnce(ok());
  vi.stubGlobal("fetch", send);
  const clock = vi.spyOn(Date, "now").mockReturnValue(100000);
  try {
    render(<MatchingPageClient {...props} />);
    click(/Start Matching Game/);
    clock.mockReturnValue(100000 + elapsed * 1000);
    fireEvent.click(screen.getByText(term.term));
    fireEvent.click(screen.getByText(term.definition));
    expect(JSON.parse(send.mock.calls[0][1].body).results).toEqual({
      itemsCorrect: 1,
      itemsIncorrect: 0,
      itemsSeen: 1,
      durationSeconds: recorded,
    });
    fireEvent.click(await screen.findByRole("button", { name: "Retry" }));
    expect(await screen.findByText("Progress saved")).toBeVisible();
    expect(send.mock.calls[1][1].body).toEqual(send.mock.calls[0][1].body);
  } finally {
    clock.mockRestore();
  }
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
      "/student/im3/study",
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
  render(<FlashcardsPageClient userId={userId} allTerms={GLOSSARY} moduleNumbers={[3]} />);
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
] as const)("enables %s controls only when they can accept a click", (_, Page) => {
  const page = <Page userId={userId} allTerms={GLOSSARY} moduleNumbers={[1]} />;
  const preview = document.createElement("div");
  preview.innerHTML = renderToString(page);
  const buttons = preview.querySelectorAll("button");
  expect(buttons.length).toBeGreaterThanOrEqual(3);
  buttons.forEach((button) => expect(button).toBeDisabled());
  render(page);
  expect(screen.getByRole("button", { name: /Start / })).toBeEnabled();
  expect(screen.getByRole("button", { name: /All Modules/ })).toBeEnabled();
});

it.each([
  ["flashcards", FlashcardsPageClient],
  ["matching", MatchingPageClient],
  ["speed round", SpeedRoundPageClient],
] as const)("keeps study choices inside the phone margins on %s", (_, Page) => {
  const { container } = render(<Page {...props} />);
  expect(container.firstElementChild).toHaveClass("px-4");
});

it.each([
  ["matching", MatchingPageClient],
  ["speed round", SpeedRoundPageClient],
] as const)("opens the linked deck and lets students change modules before %s", (_, Page) => {
  const url = location.href;
  try {
    history.replaceState(null, "", "?module=3");
    render(<Page userId={userId} allTerms={GLOSSARY} moduleNumbers={[1, 3]} />);
    expect(screen.getByRole("heading", { name: "Module 3 Terms Preview" })).toBeVisible();
    expect(screen.getByText(/and 1 more/)).toBeVisible();
    click(/All Modules \(76 terms\)/);
    expect(screen.queryByText(/Terms Preview/)).toBeNull();
    click(/Module 1 \(/);
    expect(screen.getByRole("heading", { name: "Module 1 Terms Preview" })).toBeVisible();
  } finally {
    history.replaceState(null, "", url);
  }
});

it("describes the speed round limit and protects a failed save before a fresh game", async () => {
  const send = vi
    .fn()
    .mockRejectedValueOnce(new Error())
    .mockImplementation(async () => ok());
  vi.stubGlobal("fetch", send);
  render(<SpeedRoundPageClient {...props} />);
  expect(
    screen.getByText("Answer up to 20 questions in 90 seconds. Three wrong answers end the round."),
  ).toBeVisible();
  expect(screen.queryByText(/bonus points|as many questions/i)).toBeNull();
  click(/Start Speed Round/);
  fireEvent.click(screen.getByText(term.definition));
  const retry = await screen.findByRole("button", { name: "Retry" });
  expect(screen.queryByRole("button", { name: "Play again" })).toBeNull();
  expectFailedSaveOptions();
  fireEvent.click(retry);
  expect(await screen.findByText("Progress saved")).toBeVisible();
  expect(screen.getByRole("link", { name: /Back to Study Hub/ })).toHaveAttribute(
    "href",
    "/student/im3/study",
  );
  click(/Play again/);
  expect(screen.getByText("90s")).toBeVisible();
  expect(screen.queryByText("Progress saved")).toBeNull();
  fireEvent.click(screen.getByText(term.definition));
  expect(await screen.findByText("Progress saved")).toBeVisible();
  const records = send.mock.calls.map(([, init]) => JSON.parse(init.body));
  expect(records).toHaveLength(3);
  expectStudyUser(send);
  expect(records[0]).toEqual(records[1]);
  expect(records[2].attemptId).not.toBe(records[1].attemptId);
});
