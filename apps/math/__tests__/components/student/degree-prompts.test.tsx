import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MatchingGame } from "@/components/student/MatchingGame";
import { SpeedRoundGame } from "@/components/student/SpeedRoundGame";
import { GLOSSARY, getGlossaryTermBySlug, getGlossaryTermsByModule } from "@/lib/study/glossary";

const names = {
  degree: "Degree of a polynomial",
  "degree-angle": "Degree (angle measure)",
};
const cards = GLOSSARY.filter((entry) => Object.hasOwn(names, entry.slug));

it("uses distinct degree prompts for the same two cards in every study mode", () => {
  expect(cards).toHaveLength(2);
  for (const [slug, term] of Object.entries(names)) {
    const card = getGlossaryTermBySlug(slug)!;
    expect(card).toMatchObject({ slug, term, zhHans: slug === "degree" ? "次数" : "度" });
    expect(getGlossaryTermsByModule(card.modules![0])).toContainEqual(card);
  }
});

it("lets students match both meanings of degree without guessing", () => {
  const finish = vi.fn();
  render(<MatchingGame terms={cards} onComplete={finish} />);
  for (const [slug, term] of Object.entries(names)) {
    fireEvent.click(screen.getByRole("button", { name: term }));
    fireEvent.click(screen.getByRole("button", { name: getGlossaryTermBySlug(slug)!.definition }));
  }
  expect(finish).toHaveBeenCalledWith(
    expect.objectContaining({ itemsCorrect: 2, itemsIncorrect: 0 }),
  );
});

afterEach(() => vi.useRealTimers());
it("identifies the intended definition in either speed round order", () => {
  vi.useFakeTimers();
  const finish = vi.fn();
  render(<SpeedRoundGame terms={cards} onComplete={finish} />);
  const remaining = new Map(
    Object.entries(names).map(([slug, term]) => [term, getGlossaryTermBySlug(slug)!.definition]),
  );
  for (let i = 0; i < 2; i++) {
    const prompt = screen.getByRole("heading", { level: 3 }).textContent!;
    expect(remaining.has(prompt)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: remaining.get(prompt)! }));
    remaining.delete(prompt);
    act(() => vi.advanceTimersByTime(800));
  }
  expect(finish).toHaveBeenCalledWith(
    expect.objectContaining({ itemsCorrect: 2, itemsIncorrect: 0 }),
  );
});
