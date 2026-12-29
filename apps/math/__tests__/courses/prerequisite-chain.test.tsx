import { outcomeText } from "@/lib/practice/outcome";
import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import Page from "@/app/student/[course]/prerequisites/page";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links } from "@/curriculum/prerequisite-practice.json";
import { publicFields, type Stage } from "@/lib/practice/prerequisite-fields";

const { history, access } = vi.hoisted(() => ({ history: vi.fn(), access: vi.fn() }));
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async (_role: string, params: Promise<{ course: string }>) => ({
    courseKey: (await params).course,
    claims: { sub: "student" },
    completed: false,
  }),
}));
vi.mock("@/lib/courses/catalog", () => ({ enrolledCourses: access }));
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { getPrerequisiteAnswers: "answers" }, integrated: { getLesson: "lesson" } },
  fetchInternalQuery: async (ref: string) =>
    ref === "answers" ? history() : { unassigned: false },
}));

afterEach(() => vi.unstubAllGlobals());
type Link = (typeof links)[number];
const target = (row: Link) => lessons.find((l) => l.code === row.target)!.course;
const key = (row: Link) => row.from + ">" + row.to;
const open = async (row: Link) =>
  render(
    await Page({
      params: Promise.resolve({ course: target(row) }),
      searchParams: Promise.resolve({ pair: row.from + "-" + row.to }),
    }),
  );
const answer = (row: Link, stage: Stage, correct = false) => ({
  pair: key(row),
  stage,
  answers: publicFields(key(row), stage).map(() => "0"),
  correct: publicFields(key(row), stage).map(() => correct),
  submittedAt: 1700000000000,
});
const bridges = links.flatMap((row) =>
  links.filter((prior) => prior.to === row.from).map((prior) => ({ row, prior })),
);

it("offers all 15 earlier links on the marked step, without transferring the error or changing the task", async () => {
  expect(bridges).toHaveLength(15);
  for (const { row, prior } of bridges) {
    access.mockResolvedValue([{ courseKey: target(prior) }]);
    history.mockReturnValue({
      canSubmit: true,
      results: [answer(row, "check"), answer(row, "practice"), answer(row, "retry")],
    });
    const view = await open(row);
    const id = prior.from + "-" + prior.to;
    for (const stage of ["check", "practice"]) {
      const part = document.getElementById(stage + "-" + row.from + "-" + row.to)!;
      const details = within(part)
        .getByText("More help · " + prior.title)
        .closest("details")!;
      expect(details.open).toBe(false);
      fireEvent.click(details.querySelector("summary")!);
      expect(details).toHaveTextContent(prior.example);
      const link = within(details).getByRole("link", { name: /in a new tab/ });
      expect(link).toHaveAttribute(
        "href",
        "/student/" + target(prior) + "/prerequisites?pair=" + id + "#check-" + id,
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(part.querySelector('[aria-invalid="true"]')).toBeTruthy();
    }
    const retry = document.getElementById("retry-" + row.from + "-" + row.to)!;
    expect(retry).not.toHaveTextContent("More help");
    expect(view.container.querySelectorAll("form")).toHaveLength(3);
    view.unmount();
  }
});

it("keeps the earlier example available without access to the earlier course", async () => {
  access.mockResolvedValue([]);
  const cross = bridges.filter(({ row, prior }) => target(row) !== target(prior));
  expect(cross).toHaveLength(4);
  for (const { row, prior } of cross) {
    history.mockReturnValue({ canSubmit: true, results: [answer(row, "check")] });
    const view = await open(row);
    const help = screen.getByText("More help · " + prior.title).closest("details")!;
    fireEvent.click(help.querySelector("summary")!);
    expect(help).toHaveTextContent(prior.steps.at(-1)!);
    expect(view.container.querySelector('a[href^="/student/' + target(prior) + '/"]')).toBeNull();
    view.unmount();
  }
});

it("shows optional help only after a miss and removes the suggestion on correction", async () => {
  const row = links.find((p) => p.from === 681 && p.to === 786)!;
  access.mockResolvedValue([{ courseKey: "im2", completed: true }]);
  history.mockReturnValue({ canSubmit: true, results: [] });
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ correct: [true, false, true], submittedAt: 10 }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true], submittedAt: 11 }));
  vi.stubGlobal("fetch", send);
  await open(row);
  const form = within(document.querySelector("#check-681-786 form")! as HTMLElement);
  const enter = (n: number, value: string) =>
    fireEvent.change(form.getAllByRole("textbox")[n], { target: { value } });
  const check = () => fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  expect(form.queryByText(/More help/)).toBeNull();
  ["25", "0", "6"].forEach((v, i) => enter(i, v));
  check();
  const help = (await form.findByText(/More help · Find the common radical/)).closest("details")!;
  expect(help.querySelector("a")).toBeNull();
  enter(1, "4");
  check();
  await form.findByText("Correct.");
  const saved = form.getByRole("status").querySelector("time");
  expect(saved).toHaveAttribute("datetime", new Date(11).toISOString());
  expect(saved).toHaveTextContent(
    new Date(11).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
  );
  expect(form.queryByText(/More help/)).toBeNull();
  expect(send).toHaveBeenCalledTimes(2);
  for (const [, request] of send.mock.calls)
    expect(JSON.parse(request.body)).toMatchObject({
      pair: "681>786",
      courseKey: "im3",
      stage: "check",
    });
});

it.each([
  ["230>655", "230>237", "im1", "Integrated Math 1"],
  ["708>755", "708>709", "im2", "Integrated Math 2"],
  ["780>899", "780>782", "im3", "Integrated Math 3"],
  ["780>782", "780>899", "precalc", "AP Precalculus"],
])(
  "shows the saved result from another course separately on %s",
  async (pair, otherPair, courseKey, title) => {
    const row = links.find((item) => key(item) === pair)!;
    const correct = publicFields(pair, "check").map((_, i) => i !== 0);
    const submittedAt = Date.UTC(2026, 11, 15, 9, 20);
    access.mockResolvedValue([]);
    history.mockReturnValue({
      canSubmit: true,
      results: [],
      relatedChecks: [
        { pair: "999>888", otherPair: "999>889", courseKey, submittedAt, correct: [true] },
        { pair, otherPair, courseKey, submittedAt, correct },
      ],
    });
    await open(row);
    const notice = screen.getByRole("complementary", { name: "Practice in another course" });
    expect(notice).toHaveTextContent(title);
    expect(notice.querySelector("time")).toHaveAttribute(
      "datetime",
      new Date(submittedAt).toISOString(),
    );
    expect(notice).toHaveTextContent(
      new Date(submittedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
    );
    expect(notice).toHaveTextContent("Result · " + outcomeText(correct.length - 1, correct.length));
    const link = within(notice).getByRole("link", { name: /in a new tab/ });
    const id = otherPair.replace(">", "-");
    expect(link).toHaveAttribute(
      "href",
      "/student/" + courseKey + "/prerequisites?pair=" + id + "#check-" + id,
    );
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const form = document.querySelector(
      "#check-" + pair.replace(">", "-") + " form",
    )! as HTMLElement;
    expect(within(form).getByRole("status")).toBeEmptyDOMElement();
    expect(form.querySelector('[aria-invalid="true"]')).toBeNull();
    expect(
      Array.from(form.querySelectorAll("input,select")).map(
        (element) => (element as HTMLInputElement).value,
      ),
    ).toEqual(correct.map(() => ""));
  },
);

it("keeps results for another pair out of this check", async () => {
  const row = links.find((item) => key(item) === "708>709")!;
  access.mockResolvedValue([]);
  history.mockReturnValue({
    canSubmit: true,
    results: [],
    relatedChecks: [
      {
        pair: "708>710",
        otherPair: "708>755",
        courseKey: "im3",
        submittedAt: 1700000000000,
        correct: [true],
      },
    ],
  });
  await open(row);
  expect(screen.queryByRole("complementary", { name: "Practice in another course" })).toBeNull();
});
