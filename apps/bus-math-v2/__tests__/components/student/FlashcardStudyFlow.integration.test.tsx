import { render, screen, fireEvent } from "@testing-library/react";
import { it, expect, vi, afterEach } from "vitest";
import Flashcards from "@/app/student/study/flashcards/page";
import Review from "@/app/student/study/review/page";
import { getGlossaryTermsByUnit } from "@/lib/study/glossary";
const auth = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: auth }));
afterEach(() => vi.unstubAllGlobals());
it.each([
  [Flashcards, "flashcards"],
  [Review, "review"],
] as const)(
  "loads a new term for the selected unit and records one rating",
  async (Page, route) => {
    const term = getGlossaryTermsByUnit(4)[0];
    const fetch = vi.fn(async (url: string, options: RequestInit) => {
      if (options.method === "POST") return Response.json({ success: true });
      const { operation, args } = JSON.parse(
        new URL(url, "http://localhost").searchParams.get("request")!,
      );
      if (operation === "getStudyPreferences") return Response.json({ languageMode: "en_to_en" });
      expect(args).toEqual({ unitNumber: 4, includeNew: true });
      return Response.json([{ termSlug: term.slug, scheduledFor: null }]);
    });
    vi.stubGlobal("fetch", fetch);
    render(await Page({ searchParams: Promise.resolve({ unit: "4" }) }));
    expect(auth).toHaveBeenCalledWith("/student/study/" + route + "?unit=4");
    expect(await screen.findByText(term.term_en)).toBeVisible();
    expect(screen.getByText(/New term/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /Show answer/ }));
    fireEvent.click(screen.getByRole("button", { name: "Good" }));
    expect(await screen.findByText("Session complete")).toBeVisible();
    expect(fetch.mock.calls.filter(([, o]) => o.method === "POST")).toHaveLength(1);
  },
);
