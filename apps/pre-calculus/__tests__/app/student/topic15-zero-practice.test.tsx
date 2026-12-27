import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import TransferPage from "@/app/student/lessons/[topic]/checks/[row]/page";
import type { TransferResult } from "@/lib/practice/transfer-question";
import { zerosTransfer } from "@/lib/practice/zeros-transfer";
import { polynomialsTransfer } from "@/lib/practice/polynomials-transfer";
import { answerTransfer } from "./answerTransfer";

const { auth, query } = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { getTransferPractice: "read" } },
  fetchInternalQuery: query,
}));

const practice = { name: "Practice finding real zeros (optional)" };
const back = { name: "Return to the polynomial inequality in Topic 1.5" };
const earlier = "/student/lessons/1.5/checks/753?from=760";
const target = "/student/lessons/1.5/checks/760#skill-check";
const miss = (part: string): TransferResult => ({
  attempt: 1,
  score: 3,
  maxScore: 4,
  missed: [part],
  feedback: "Check this step.",
});
const task = (row: number, last: TransferResult | null = null) => ({
  topic: "1.5",
  row,
  nodeId: "skill-" + row,
  title: "Polynomial practice",
  last,
  attempt: (last?.attempt ?? 0) + 1,
  prompt: "Make a sign chart.",
  parts: [],
});
async function open(row: number, from?: string | string[]) {
  return render(
    await TransferPage({
      params: Promise.resolve({ topic: "1.5", row: String(row) }),
      searchParams: Promise.resolve({ from }),
    }),
  );
}
beforeEach(() => {
  auth.mockResolvedValue({ sub: "student" });
  query.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

it.each(["lower", "upper"])(
  "offers the real zero check after a saved %s miss and on reload",
  async (part) => {
    const question = polynomialsTransfer(760, 0)!;
    query.mockResolvedValueOnce({ ...task(760), ...question }).mockResolvedValueOnce(task(753));
    const view = await open(760);
    const post = vi.fn().mockResolvedValue(Response.json(answerTransfer(question, part)));
    vi.stubGlobal("fetch", post);
    expect(screen.queryByRole("link", practice)).toBeNull();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
    });
    expect(screen.getByRole("link", practice)).toHaveAttribute("href", earlier);
    expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      "/student/lessons/1.5/checks/760",
    );
    view.unmount();
    query.mockResolvedValueOnce(task(760, miss(part))).mockResolvedValueOnce(task(753));
    await open(760);
    expect(screen.getByRole("link", practice)).toHaveAttribute("href", earlier);
    expect(screen.getByText(/Previous result · 3\/4/)).toBeVisible();
    expect(post).toHaveBeenCalledTimes(1);
  },
);

it.each([2, 3])("checks an earlier root miss after %i correct answers", async (correct) => {
  const last = {
    attempt: correct + 1,
    score: 4,
    maxScore: 4,
    missed: [],
    feedback: "Correct.",
    stepProgress: [
      {
        title: "Polynomial inequalities with a sign chart",
        earlierLesson: "Integrated Math 3, Lesson 1.4",
        partId: "upper",
        missedAt: 1,
        correct,
      },
    ],
  };
  query.mockResolvedValueOnce(task(760, last)).mockResolvedValueOnce(task(753));
  await open(760);
  expect(screen.queryAllByRole("link", practice)).toHaveLength(correct === 2 ? 1 : 0);
});

it("lets the student return before solving the quadratic and after another zeros question", async () => {
  const zeros = zerosTransfer(753, 0)!;
  query
    .mockResolvedValueOnce({ ...task(753), ...zeros })
    .mockResolvedValueOnce(task(760, miss("upper")));
  const view = await open(753, "760");
  expect(auth).toHaveBeenLastCalledWith(earlier);
  expect(query).toHaveBeenLastCalledWith("read", { learnerId: "student", row: 760 });
  expect(screen.getByText(/two linear factors.*without solving the quadratic/i)).toBeVisible();
  expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
  const saved = answerTransfer(zeros, "quadratic");
  const post = vi.fn().mockResolvedValue(Response.json(saved));
  vi.stubGlobal("fetch", post);
  fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
  expect(await screen.findByRole("link", { name: "Try another question" })).toHaveAttribute(
    "href",
    earlier,
  );
  expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
  view.unmount();
  query.mockResolvedValueOnce(task(753, saved)).mockResolvedValueOnce(task(760, miss("upper")));
  await open(753, "760");
  expect(screen.getByRole("link", back)).toHaveAttribute("href", target);
  expect(screen.getByText(/Previous result · 3\/4/)).toBeVisible();
  expect(post).toHaveBeenCalledTimes(1);
});

it("keeps direct entry for missing, repeated and unrelated sources", async () => {
  for (const from of [undefined, "919", ["760", "760"], "0760", "https://example.org"]) {
    query.mockReset().mockResolvedValueOnce(task(753));
    const view = await open(753, from);
    expect(query).toHaveBeenCalledTimes(1);
    expect(auth).toHaveBeenLastCalledWith("/student/lessons/1.5/checks/753");
    expect(screen.queryByRole("link", back)).toBeNull();
    expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
    view.unmount();
  }
});

it("does not refer a sign or endpoint error or honor a stale return", async () => {
  for (const last of [null, miss("signs"), miss("solution")]) {
    query.mockResolvedValueOnce(task(760, last)).mockResolvedValueOnce(task(753));
    const targetView = await open(760);
    expect(screen.queryByRole("link", practice)).toBeNull();
    targetView.unmount();
    query.mockReset().mockResolvedValueOnce(task(753)).mockResolvedValueOnce(task(760, last));
    const earlierView = await open(753, "760");
    expect(screen.queryByRole("link", back)).toBeNull();
    earlierView.unmount();
  }
});

it.each([753, 760])(
  "keeps row %i available when the other check is unavailable or mismatched",
  async (row) => {
    const other = row === 753 ? 760 : 753;
    for (const unavailable of [
      null,
      task(919, miss("lower")),
      { ...task(other, miss("lower")), topic: "1.6" },
      Error("offline"),
    ]) {
      query.mockReset().mockResolvedValueOnce(task(row, row === 760 ? miss("lower") : null));
      if (unavailable instanceof Error) query.mockRejectedValueOnce(unavailable);
      else query.mockResolvedValueOnce(unavailable);
      const view = await open(row, row === 753 ? "760" : undefined);
      expect(screen.queryByRole("link", practice)).toBeNull();
      expect(screen.queryByRole("link", back)).toBeNull();
      expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
      view.unmount();
    }
  },
);
