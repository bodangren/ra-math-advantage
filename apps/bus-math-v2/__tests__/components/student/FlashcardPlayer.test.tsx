import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi, afterEach } from "vitest";
import { FlashcardPlayer } from "@/components/student/FlashcardPlayer";
import { getGlossaryTermBySlug } from "@/lib/study/glossary";

afterEach(() => vi.unstubAllGlobals());
function requests(cards: { termSlug: string; scheduledFor: number | null }[], mode = "en_to_en") {
  const post = vi.fn(async (_data: unknown) => Response.json({ success: true }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, options: RequestInit) => {
      if (options.method === "POST") return post(JSON.parse(String(options.body)));
      return Response.json(url.includes("getDueTerms") ? cards : { languageMode: mode });
    }),
  );
  return post;
}
it("offers an accessible title, a unit return link and keyboard review", async () => {
  const user = userEvent.setup();
  const post = requests([
    { termSlug: "assets", scheduledFor: null },
    { termSlug: "equity", scheduledFor: null },
  ]);
  render(<FlashcardPlayer unit={1} />);
  expect(screen.getByRole("heading", { name: "Flashcards" })).toBeVisible();
  expect(screen.getByRole("link", { name: /Study Hub/ })).toHaveAttribute(
    "href",
    "/student/study?unit=1",
  );
  const reveal = await screen.findByRole("button", { name: /Show answer/ });
  expect(reveal).toHaveTextContent("Assets");
  reveal.focus();
  await user.keyboard("{Enter}");
  expect(screen.getByText(getGlossaryTermBySlug("assets")!.def_en)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Again" }));
  expect(await screen.findByText("Equity")).toBeVisible();
  expect(screen.getByRole("button", { name: /Show answer/ })).toHaveFocus();
  await user.keyboard(" ");
  await user.click(screen.getByRole("button", { name: "Good" }));
  expect(await screen.findByText("Session complete")).toBeVisible();
  expect(post).toHaveBeenCalledTimes(2);
  expect(post).toHaveBeenLastCalledWith({
    operation: "processReview",
    args: {
      termSlug: "equity",
      rating: "good",
      expectedDue: null,
      finalSession: {
        activityType: "flashcards",
        unitNumber: 1,
        itemsSeen: 2,
        itemsCorrect: 1,
        durationSeconds: expect.any(Number),
      },
    },
  });
});
it("uses the chosen language and preserves a failed rating for retry", async () => {
  const post = requests([{ termSlug: "assets", scheduledFor: 123 }], "zh_to_en");
  post.mockResolvedValueOnce(new Response(null, { status: 503 }));
  render(<FlashcardPlayer />);
  fireEvent.click(await screen.findByText(getGlossaryTermBySlug("assets")!.term_zh));
  fireEvent.click(screen.getByRole("button", { name: "Easy" }));
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByText("Assets")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Easy" }));
  expect(await screen.findByText("Session complete")).toBeVisible();
  expect(post).toHaveBeenCalledTimes(2);
});
