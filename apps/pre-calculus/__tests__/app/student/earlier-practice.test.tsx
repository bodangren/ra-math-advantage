import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import TransferPage from "@/app/student/lessons/[topic]/checks/[row]/page";
import type { TransferTask } from "@/lib/practice/transfer-question";
import { circleTransfer } from "@/lib/practice/circle-transfer";
import { unmatchedZero, zerosTransfer } from "@/lib/practice/zeros-transfer";
import { polynomialsTransfer } from "@/lib/practice/polynomials-transfer";
import { answerTransfer } from "./answerTransfer";

const { auth, query } = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { getTransferPractice: "read" } },
  fetchInternalQuery: query,
}));

beforeEach(() => {
  auth.mockResolvedValue({ sub: "student" });
  query.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

function check(row: number, topic: string, ...missed: string[]) {
  return {
    row,
    topic,
    title: "Question " + row,
    nodeId: "skill-" + row,
    prompt: "Show your work.",
    parts: [],
    attempt: missed.length ? 2 : 1,
    last: missed.length
      ? { attempt: 1, score: 5 - missed.length, maxScore: 5, missed, feedback: "Check this step." }
      : null,
  };
}

async function open(task: TransferTask, other: TransferTask | null, from?: string) {
  query.mockReset().mockResolvedValueOnce(task).mockResolvedValueOnce(other);
  return render(
    await TransferPage({
      params: Promise.resolve({ topic: task.topic, row: String(task.row) }),
      searchParams: Promise.resolve({ from }),
    }),
  );
}

const source = "math.precalc.skill.1.4.determine-end-behavior-from-leading-term";
const path = "/student/lessons/1.4/checks/868";
function openDegreeCheck(exercise: string | string[], from?: string) {
  return TransferPage({
    params: Promise.resolve({ topic: "1.4", row: "868" }),
    searchParams: Promise.resolve({ exercise, from }),
  });
}

it.each(["guided", "independent"])(
  "keeps the %s origin before a score, on retry and on reload",
  async (mode) => {
    const exercise = source + "-" + mode + "_practice";
    const expectedPath = path + "?exercise=" + exercise;
    const question = polynomialsTransfer(868, 0)!;
    const task = { ...check(868, "1.4"), ...question };
    query.mockResolvedValueOnce(task);
    const view = render(await openDegreeCheck(exercise));
    const verify = () => {
      expect(screen.getByRole("link", { name: "Return to " + mode + " practice" })).toHaveAttribute(
        "href",
        "/student/lessons/1.4#" + exercise,
      );
      expect(auth).toHaveBeenLastCalledWith(expectedPath);
    };
    verify();
    const last = answerTransfer(question);
    const post = vi.fn().mockResolvedValue(Response.json(last));
    vi.stubGlobal("fetch", post);
    fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
    expect(await screen.findByRole("link", { name: "Try another question" })).toHaveAttribute(
      "href",
      expectedPath,
    );
    expect(screen.getByText(/Result · 2\/2/)).toBeVisible();
    verify();
    view.unmount();
    query.mockResolvedValueOnce({ ...task, ...polynomialsTransfer(868, 1), last, attempt: 2 });
    render(await openDegreeCheck(exercise));
    verify();
    expect(post).toHaveBeenCalledTimes(1);
  },
);

it("rejects unrelated or ambiguous exercise links and keeps a valid return to a skill check", async () => {
  const guided = source + "-guided_practice";
  for (const exercise of [
    "math.precalc.skill.1.6.determine-polynomial-end-behavior-from-equations-guided_practice",
    source + "-worked_example",
    [guided, guided],
  ]) {
    query.mockResolvedValueOnce(check(868, "1.4"));
    const view = render(await openDegreeCheck(exercise));
    expect(auth).toHaveBeenLastCalledWith(path);
    expect(screen.queryByText(/Return to (guided|independent) practice/)).toBeNull();
    view.unmount();
  }
  query.mockResolvedValueOnce(check(868, "1.4")).mockResolvedValueOnce(check(878, "1.7", "a"));
  render(await openDegreeCheck(guided, "878"));
  expect(auth).toHaveBeenLastCalledWith(path + "?from=878");
  expect(screen.getByRole("link", { name: /Return to Topic 1.7/ })).toHaveAttribute(
    "href",
    "/student/lessons/1.7/checks/878#skill-check",
  );
  expect(screen.queryByText("Return to guided practice")).toBeNull();
});

it.each([
  [862, "1.2", "least", 859, "1.2"],
  [866, "1.4", "sign", 853, "1.1"],
  [867, "1.4", "coefficient", 868, "1.4"],
  [870, "1.5", "multiplicity", 776, "1.5"],
  [872, "1.5", "upper", 753, "1.5"],
  [878, "1.7", "b", 868, "1.4"],
  [880, "1.8", "middle", 879, "1.8"],
  [883, "1.10", "denominator", 818, "1.10"],
  [911, "3.2", "tangent", 942, "3.2"],
  [911, "3.2", "axis", 942, "3.2"],
  [913, "3.3", "sine", 911, "3.2"],
  [926, "3.15", "rate", 860, "1.2"],
  [929, "4.3", "vertical", 860, "1.2"],
  [940, "4.13", "image", 939, "4.12"],
  [968, "4.14", "next", 937, "4.10"],
] as const)(
  "returns to the saved question for row %i after optional practice",
  async (row, topic, part, id, lesson) => {
    const target = check(row, topic, part);
    const earlier = check(id, lesson);
    const view = await open(target, earlier);
    const href = `/student/lessons/${lesson}/checks/${id}?from=${row}`;
    expect(screen.getByRole("link", { name: /optional/i })).toHaveAttribute("href", href);
    expect(query).toHaveBeenLastCalledWith("read", { learnerId: "student", row: id });
    view.unmount();
    const back = await open(earlier, target, String(row));
    expect(auth).toHaveBeenLastCalledWith(href);
    expect(back.container.querySelector('a[href$="#skill-check"]')?.getAttribute("href")).toBe(
      `/student/lessons/${topic}/checks/${row}#skill-check`,
    );
    back.unmount();
    const stale = await open(earlier, check(row, topic), String(row));
    expect(stale.container.querySelector('a[href$="#skill-check"]')).toBeNull();
    stale.unmount();
  },
);

it.each([
  [866, "1.4", "speed", 853, "1.1"],
  [867, "1.4", "left", 868, "1.4"],
  [870, "1.5", "constant", 776, "1.5"],
  [872, "1.5", "crossings", 753, "1.5"],
  [880, "1.8", "signs", 879, "1.8"],
  [883, "1.10", "numerator", 818, "1.10"],
  [911, "3.2", "radius", 942, "3.2"],
  [911, "3.2", "radians", 942, "3.2"],
  [913, "3.3", "leg", 911, "3.2"],
  [926, "3.15", "distance", 860, "1.2"],
  [929, "4.3", "slope", 860, "1.2"],
  [940, "4.13", "area", 939, "4.12"],
  [968, "4.14", "unique", 937, "4.10"],
] as const)("keeps an unrelated error on row %i separate", async (row, topic, part, id, lesson) => {
  await open(check(row, topic, part), check(id, lesson));
  expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
});

it("checks the inputs to tangent first and keeps the return to Topic 3.3", async () => {
  for (const input of ["sine", "cosine"]) {
    const view = await open(check(911, "3.2", input, "tangent"), check(942, "3.2"));
    expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
    view.unmount();
  }
  await open(check(911, "3.2", "tangent"), check(913, "3.3", "sine"), "913");
  expect(screen.getByRole("link", { name: /Return to Topic 3.3/ })).toHaveAttribute(
    "href",
    "/student/lessons/3.3/checks/913#skill-check",
  );
  expect(auth).toHaveBeenLastCalledWith("/student/lessons/3.2/checks/911?from=913");
});

it("returns to the saved unit circle score after a new ray question", async () => {
  const question = circleTransfer(911, 0)!;
  const rays = circleTransfer(942, 0)!;
  const target = { ...check(911, "3.2"), ...question };
  const earlier = { ...check(942, "3.2"), ...rays };
  const view = await open(target, earlier);
  const practice = { name: /Practice tangent in Topic 3.2/ };
  expect(screen.queryByRole("link", practice)).toBeNull();
  const last = answerTransfer(question, "axis");
  const post = vi.fn().mockResolvedValueOnce(Response.json(last));
  vi.stubGlobal("fetch", post);
  fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
  const path = "/student/lessons/3.2/checks/942?from=911";
  expect(await screen.findByRole("link", practice)).toHaveAttribute("href", path);
  expect(screen.getByText(/Result · 5\/6/)).toBeVisible();
  view.unmount();
  const saved = { ...target, ...circleTransfer(911, 1)!, last, attempt: 2 };
  const practiceView = await open(earlier, saved, "911");
  const back = { name: /Return to Topic 3.2 · Question 911/ };
  const href = "/student/lessons/3.2/checks/911#skill-check";
  expect(screen.getByRole("link", back)).toHaveAttribute("href", href);
  post.mockResolvedValueOnce(Response.json(answerTransfer(rays)));
  fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
  expect(await screen.findByText(/vertical ray.*horizontal ray/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute("href", path);
  expect(screen.getByRole("link", back)).toHaveAttribute("href", href);
  practiceView.unmount();
  await open(saved, earlier);
  expect(screen.getByText(/Previous result · 5\/6/)).toBeVisible();
  expect(screen.getByRole("link", practice)).toHaveAttribute("href", path);
  expect(post).toHaveBeenCalledTimes(2);
});

it("offers only a conjugate question that checks the missed step in Topic 1.5", async () => {
  const question = polynomialsTransfer(870, 0)!;
  const target = { ...check(870, "1.5"), ...question };
  const list = { ...check(776, "1.5"), ...unmatchedZero(0), attempt: 2 };
  const view = await open(target, list);
  const last = answerTransfer(question, "multiplicity");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(last)));
  fireEvent.click(screen.getByRole("button", { name: "Check my work" }));
  fireEvent.click(await screen.findByText("Count copies of the conjugate zero"));
  expect(screen.getByText(/Integrated Math 3, Lesson 3.5/)).toBeVisible();
  fireEvent.click(screen.getByLabelText("3"));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  fireEvent.click(screen.getByRole("button", { name: "Try a new problem" }));
  fireEvent.click(screen.getByLabelText("4"));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(screen.getByRole("link", { name: "Return to the skill check" })).toHaveAttribute(
    "href",
    "#skill-check",
  );
  expect(document.getElementById("skill-check")).toHaveTextContent("Try another question");
  expect(screen.getByText("Result · 4/5")).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("link", { name: "Try another question" })).toHaveAttribute(
    "href",
    "/student/lessons/1.5/checks/870",
  );
  expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
  view.unmount();

  const single = { ...check(776, "1.5"), ...zerosTransfer(776, 1)!, attempt: 3 };
  for (const [part, earlier] of [
    ["multiplicity", single],
    ["imaginary", list],
  ] as const) {
    const retry = await open(check(870, "1.5", part), earlier);
    expect(screen.getByRole("link", { name: /optional/i })).toHaveAttribute(
      "href",
      "/student/lessons/1.5/checks/776?from=870",
    );
    retry.unmount();
  }
});

it("keeps direct entry when the earlier check is missing or the reference angle caused the ratio errors", async () => {
  const view = await open(check(913, "3.3", "sine"), null);
  expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
  expect(screen.getByRole("button", { name: "Check my work" })).toBeEnabled();
  view.unmount();
  await open(check(913, "3.3", "reference", "sine", "tangent"), check(911, "3.2"));
  expect(screen.queryByRole("link", { name: /optional/i })).toBeNull();
});
