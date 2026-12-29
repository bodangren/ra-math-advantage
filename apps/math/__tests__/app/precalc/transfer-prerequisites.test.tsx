import { fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import TransferPage from "@/app/student/[course]/lesson/[lessonSlug]/checks/[row]/page";
import { transferTask } from "@/convex/precalc/transferPractice";
import { links } from "@/curriculum/prerequisite-practice.json";
import type { TransferResult } from "@/lib/precalc/practice/transfer-question";

const read = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async () => ({ courseKey: "precalc", claims: { sub: "student" } }),
}));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: read,
}));
afterEach(() => vi.unstubAllGlobals());

const pairs = links.filter((link) => link.target.startsWith("APPC."));
const path = "/student/precalc/prerequisites?pair=";
function result(row: number, ...missed: string[]): TransferResult {
  const maxScore = transferTask(row, 1).parts.length;
  return {
    attempt: 1,
    score: maxScore - missed.length,
    maxScore,
    missed,
    feedback: "Check the marked steps.",
  };
}
function page(row: number, last: TransferResult | null, from?: string, exercise?: string) {
  const lessonSlug = pairs.find((link) => link.to === row)!.target.slice(5);
  const attempt = (last?.attempt ?? 0) + 1;
  read.mockImplementation(async (_ref, { row: id }) => {
    if (id === row)
      return {
        ...transferTask(row, attempt),
        topic: lessonSlug,
        row,
        attempt,
        last,
        title: "Skill check",
        nodeId: "skill-" + row,
      };
    if (id === 929 && row === 860)
      return { row: id, topic: "4.3", title: "Rates", last: result(id, "horizontal") };
    return null;
  });
  return TransferPage({
    params: Promise.resolve({ course: "precalc", lessonSlug, row: String(row) }),
    searchParams: Promise.resolve({ from, exercise }),
  });
}

it("offers the matching scored check only for the relevant missed fields across all AP pairs", async () => {
  // Match the operation in the teacher report. The distinct-zeros check also
  // practices the difference of squares used for both real roots in row 872.
  const fields: Record<string, string[]> = {
    "70-891": ["difference"],
    "290-963": ["base"],
    "745-860": ["velocity"],
    "859-862": ["least"],
    "853-866": ["sign"],
    "776-870": ["imaginary", "multiplicity"],
    "753-872": ["lower", "upper"],
    "40-873": ["left", "right"],
    "868-878": ["a", "b", "c"],
    "818-883": ["denominator"],
    "141-898": ["linear", "exponential"],
    "780-899": ["forward", "reverse"],
    "157-902": ["reflection", "point", "anchor", "asymptote"],
    "942-919": ["slope", "axes"],
    "860-926": ["rate"],
    "52-929": ["slope", "upright"],
    "860-929": ["horizontal", "vertical"],
    "939-940": ["column", "order"],
    "937-968": ["first", "next"],
  };
  expect(Object.keys(fields).sort()).toEqual(pairs.map(({ from, to }) => from + "-" + to).sort());
  for (const row of new Set(pairs.map((link) => link.to))) {
    const ids = transferTask(row, 1).parts.map((part) => part.id);
    const matches = pairs.filter((link) => link.to === row);
    for (const { from } of matches)
      expect(ids).toEqual(expect.arrayContaining(fields[from + "-" + row]));
    for (const id of ids) {
      const html = renderToStaticMarkup(await page(row, result(row, id)));
      const expected = matches.filter(({ from }) => fields[from + "-" + row].includes(id));
      expect(
        [...html.matchAll(/prerequisites\?pair=(\d+-\d+)/g)].map((match) => match[1]),
        row + "." + id,
      ).toEqual(expected.map((link) => link.from + "-" + row));
      for (const link of expected) expect(html).toContain(link.title);
    }
  }
});

it("checks missed inputs first and keeps unrelated visits and past errors separate", async () => {
  const saved = result(929, "horizontal", "vertical", "slope");
  const view = render(await page(929, saved));
  expect(view.container.querySelectorAll('a[href*="prerequisites?pair="]')).toHaveLength(1);
  expect(view.container.querySelector('a[href*="prerequisites?pair="]')).toHaveAttribute(
    "href",
    path + "860-929",
  );
  view.unmount();
  const current = {
    ...result(929, "first"),
    stepProgress: [
      {
        partId: "horizontal",
        missedAt: 1,
        correct: 1,
        title: "Horizontal rate",
        earlierLesson: "1.2",
      },
    ],
    attempt: 2,
  };
  for (const last of [null, result(929), current])
    expect(renderToStaticMarkup(await page(929, last))).not.toContain(path);
  expect(
    renderToStaticMarkup(await page(860, result(860, "displacement", "velocity"))),
  ).not.toContain(path);
});

it("keeps a valid return after a new scored miss and on reload", async () => {
  const question = transferTask(860, 1);
  const saved = {
    ...result(860, "velocity"),
    submissionId: "saved",
    review: {
      prompt: question.prompt,
      parts: question.parts.map(({ id, label, answer, feedback }) => ({
        id,
        label,
        explanation: feedback,
        rawAnswer: id === "velocity" ? "99" : String(answer),
        isCorrect: id !== "velocity",
      })),
    },
  };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(saved)));
  const view = render(await page(860, null, "929"));
  for (const part of saved.review.parts)
    fireEvent.change(screen.getByLabelText(part.label), { target: { value: part.rawAnswer } });
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
  await screen.findByText("Result · Partly correct");
  const check = () =>
    expect(
      screen.getByRole("link", { name: /Interpret the sign and units of a rate/ }),
    ).toHaveAttribute("href", path + "745-860&from=929");
  check();
  expect(screen.getByRole("region", { name: "Earlier steps to check" })).toBeVisible();
  expect(screen.getByRole("region", { name: "Optional prerequisite practice" })).toHaveTextContent(
    "Your teacher can see the answers",
  );
  expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.2/checks/860?from=929",
  );
  view.unmount();
  const reload = render(await page(860, saved, "929"));
  check();
  reload.unmount();
  render(
    await page(
      860,
      saved,
      "919",
      "math.precalc.skill.1.4.determine-end-behavior-from-leading-term-guided_practice",
    ),
  );
  expect(
    screen.getByRole("link", { name: /Interpret the sign and units of a rate/ }),
  ).toHaveAttribute("href", path + "745-860");
});
