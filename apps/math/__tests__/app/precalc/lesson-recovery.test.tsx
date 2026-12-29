import { fireEvent, render, screen, within } from "@testing-library/react";
import { getFunctionName } from "convex/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import StudentLessonPage from "@/app/student/[course]/lesson/[lessonSlug]/page";
import { seedLesson1_4 } from "@/convex/seed/precalc/seed_lesson_1_4";
import Lessons from "@/app/student/[course]/lesson/page";
import Lesson from "@/components/precalc/Lesson";
import TransferPage from "@/app/student/[course]/lesson/[lessonSlug]/checks/[row]/page";
import { seedLesson1_5 } from "@/convex/seed/precalc/seed_lesson_1_5";
import { seedLesson3_3 } from "@/convex/seed/precalc/seed_lesson_3_3";
import { seedLesson3_13 } from "@/convex/seed/precalc/seed_lesson_3_13";
import { seedTransferPractice } from "@/convex/seed/precalc/index";
import { transferTask } from "@/convex/precalc/transferPractice";
import { getLesson, getTransferPractice, submitTransferPractice } from "@/convex/precalc/course";
import { seedLesson1_2 } from "@/convex/seed/precalc/seed_lesson_1_2";
import { seedLesson1_8 } from "@/convex/seed/precalc/seed_lesson_1_8";
import { seedLesson3_8 } from "@/convex/seed/precalc/seed_lesson_3_8";
import { createHarness } from "../../convex/precalc/lesson-seed-harness";

const { query, access } = vi.hoisted(() => ({ query: vi.fn(), access: vi.fn() }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
}));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
  notFound: () => {
    throw Error("Unknown lesson");
  },
}));

beforeEach(() => {
  query.mockReset();
  access.mockResolvedValue({ claims: { sub: "signed" }, courseKey: "precalc" });
});

afterEach(() => vi.unstubAllGlobals());

async function published(seed: object) {
  const { db, rows } = createHarness();
  const profile = { username: "student", organizationId: "school", role: "student" };
  const learnerId = await db.insert("profiles", profile);
  await db.insert("auth_credentials", { ...profile, profileId: learnerId, isActive: true });
  await Reflect.get(seed, "_handler")({ db }, {});
  query.mockImplementation(async (ref, args) =>
    getFunctionName(ref) === "precalc/course:getLesson"
      ? Reflect.get(getLesson, "_handler")({ db }, args)
      : getFunctionName(ref) === "precalc/course:getTransferPractice"
        ? Reflect.get(getTransferPractice, "_handler")({ db }, args)
        : {},
  );
  return {
    db,
    rows,
    learnerId,
    open: (id = learnerId) => Lesson({ learnerId: id, lessonSlug: String(rows.lessons[0].slug) }),
  };
}

function selfCheck(name: string) {
  const region = screen.getByRole("region", { name });
  const check = within(region);
  const reflection = screen.getByRole("heading", { name: "Reflection" });
  expect(reflection.compareDocumentPosition(region)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  const link = check.getByRole<HTMLAnchorElement>("link");
  expect(document.getElementById(link.hash.slice(1))).toHaveAttribute("tabindex", "-1");
  return {
    click: (name = "Check answers") => fireEvent.click(check.getByRole("button", { name })),
    answer(group: string, name: string) {
      const field = check.getByRole("group", { name: group });
      fireEvent.click(within(field).getByRole("radio", { name }));
    },
    status: check.getByRole("status"),
    question: (name: string) => check.getByRole("group", { name }),
  };
}

const guided =
  "math.precalc.skill.1.6.determine-polynomial-end-behavior-from-equations-guided_practice";
it("returns from the earlier AP lesson to the original Guided practice after sign-in", async () => {
  const { learnerId } = await published(seedLesson1_4);
  access.mockResolvedValueOnce({ claims: { sub: learnerId }, courseKey: "precalc" });
  const params = Promise.resolve({ course: "precalc", lessonSlug: "1.4" });
  const page = await StudentLessonPage({
    params,
    searchParams: Promise.resolve({ exercise: guided }),
  });
  expect(access).toHaveBeenLastCalledWith(
    "student",
    params,
    "/student/precalc/lesson/1.4?exercise=" + guided,
  );
  render(await Lesson(page.props.children.props));
  expect(screen.getByRole("link", { name: "Return to the exercise" })).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.6#" + guided,
  );
});

it("omits unrelated and ambiguous exercise selections before reading lesson data", async () => {
  const params = Promise.resolve({ course: "precalc", lessonSlug: "1.4" });
  for (const exercise of [[guided, guided], "//elsewhere.example", "unrelated"]) {
    access.mockRejectedValueOnce(Error("sign in"));
    await expect(
      StudentLessonPage({ params, searchParams: Promise.resolve({ exercise }) }),
    ).rejects.toThrow("sign in");
    expect(access).toHaveBeenLastCalledWith("student", params, "/student/precalc/lesson/1.4");
  }
  expect(query).not.toHaveBeenCalled();
});

it.each([
  ["Rational zeros self-check", seedLesson1_8, "Original restrictions", "2 only"],
  ["Tangent self-check", seedLesson3_8, "Signed coordinates", "(-4, 3)"],
] as const)(
  "clears %s answers and feedback when the learner changes",
  async (name, seed, group, choice) => {
    const { db, open } = await published(seed);
    const profile = { username: "second", organizationId: "school", role: "student" };
    const second = await db.insert("profiles", profile);
    await db.insert("auth_credentials", { ...profile, profileId: second, isActive: true });
    const view = render(await open());
    const { answer, click, status } = selfCheck(name);
    answer(group, choice);
    click();
    expect(status).toHaveTextContent("Select an answer for each question");
    expect(screen.getByLabelText(choice)).toBeChecked();
    const draft = () => screen.getAllByLabelText("Your work and explanation")[0];
    fireEvent.change(draft(), { target: { value: "Private draft" } });
    view.rerender(await open());
    expect(draft()).toHaveValue("Private draft");
    view.rerender(await open(second));
    expect(draft()).toHaveValue("");
    expect(screen.getByLabelText(choice)).not.toBeChecked();
    expect(within(screen.getByRole("region", { name })).getByRole("status")).toBeEmptyDOMElement();
  },
  15000,
);

it("keeps written work and feedback available for review after AP enrollment ends", async () => {
  const { db, rows, learnerId } = await published(seedLesson1_8);
  const phaseId = rows.phase_versions.find((p) => p.phaseNumber === 6)!._id;
  await db.insert("lesson_responses", {
    learnerId,
    phaseId,
    response: "Only 2",
    feedback: "Check the denominator.",
  });
  access.mockResolvedValueOnce({
    claims: { sub: learnerId },
    courseKey: "precalc",
    completed: true,
  });
  const page = await StudentLessonPage({
    params: Promise.resolve({ course: "precalc", lessonSlug: "1.8" }),
    searchParams: Promise.resolve({}),
  });
  render(await Lesson(page.props.children.props));
  expect(screen.queryByLabelText("Your work and explanation")).toBeNull();
  expect(screen.queryByRole("button", { name: "Submit response" })).toBeNull();
  expect(screen.getByText(/you completed this course/i)).toBeVisible();
  fireEvent.click(screen.getByText("Your submitted work (1)"));
  expect(screen.getByText("Only 2")).toBeVisible();
  expect(screen.getByText("Check the denominator.")).toBeVisible();
  selfCheck("Rational zeros self-check");
});

it("practices the recommended restriction and returns to rational zeros without writing a grade", async () => {
  const { db, rows, learnerId, open } = await published(seedLesson1_8);
  const phaseId = rows.phase_versions.find((p) => p.phaseNumber === 6)!._id;
  await db.insert("lesson_responses", {
    learnerId,
    phaseId,
    response: "Only 2",
    score: 1,
    maxScore: 4,
    rationalReview: "restrictions",
  });
  const view = render(await open());
  const { answer, click, status, question } = selfCheck("Rational zeros self-check");
  answer("Original restrictions", "2 only");
  click();
  expect(status).toHaveTextContent("Not correct yet");
  expect(question("Original restrictions")).toHaveTextContent(/Not correct.*original denominator/i);
  expect(question("Original restrictions")).toHaveFocus();
  click("Try a new question");
  answer("Original restrictions", "−7 and 4");
  click();
  click("Try the return problem");
  answer("Original restrictions", "−3 and 4");
  answer("Cancel common factors", "(x + 4)/(x + 3)");
  answer("Find valid zeros", "4");
  click();
  expect(status).toHaveTextContent("Partly correct");
  expect(question("Original restrictions")).not.toHaveTextContent("Not correct");
  expect(question("Find valid zeros")).toHaveTextContent(
    /Not correct.*a zero must be in the original domain/i,
  );
  expect(question("Find valid zeros")).toHaveFocus();
  click("Try another return problem");
  expect(screen.getByRole("group", { name: "Original restrictions" })).toHaveFocus();
  answer("Original restrictions", "−1 and 3");
  answer("Cancel common factors", "(x + 3)/(x + 1)");
  answer("Find valid zeros", "−3");
  click();
  expect(status).toHaveTextContent("Your return answers are correct");
  expect(status).toHaveFocus();
  expect(rows.lesson_responses).toMatchObject([{ score: 1 }]);
  await db.insert("lesson_responses", { learnerId, phaseId, response: "Revised" });
  view.rerender(await open());
  expect(screen.queryByRole("complementary", { name: "Teacher recommendation" })).toBeNull();
  expect(screen.getByRole("radio", { name: "2 only" })).not.toBeChecked();
  expect(
    within(screen.getByRole("region", { name: "Rational zeros self-check" })).getByRole("status"),
  ).toBeEmptyDOMElement();
});

it("checks signed coordinates and both axes before a fresh tangent graph retry", async () => {
  const { open } = await published(seedLesson3_8);
  render(await open());
  const { answer, click, status, question } = selfCheck("Tangent self-check");
  const region = screen.getByRole("region", { name: "Tangent self-check" });
  const choices = within(region).getAllByRole("radio");
  for (const choice of choices) expect(choice.closest("label")).toHaveClass("min-h-11");
  const selected = within(question("Signed coordinates")).getByRole("radio", { name: "(-4, 3)" });
  fireEvent.click(selected.closest("label")!);
  expect(choices.filter((choice) => (choice as HTMLInputElement).checked)).toEqual([selected]);
  click();
  expect(status).toHaveTextContent("Select an answer for each question");
  answer("Terminal slope", "-3/4");
  answer("Tangent ratio", "-5/12");
  answer("Horizontal ray", "Undefined");
  answer("Vertical ray", "0");
  click();
  expect(status).toHaveTextContent("Partly correct");
  expect(question("Vertical ray")).toHaveTextContent(/Not correct.*division by zero is undefined/i);
  expect(question("Horizontal ray")).toHaveFocus();
  click("Try new questions");
  expect(
    within(screen.getByRole("region", { name: "Tangent self-check" })).getAllByRole("group"),
  ).toHaveLength(2);
  answer("Horizontal ray", "0");
  answer("Vertical ray", "Undefined");
  click();
  click("Apply to the graph");
  answer("Tangent graph", "A vertical asymptote at π and a zero at π/2.");
  click();
  expect(question("Tangent graph")).toHaveTextContent(/vertical ray gives a vertical asymptote/i);
  click("Try a new question");
  answer("Tangent graph", "A vertical asymptote at 3π/2 and a zero at 2π.");
  click();
  expect(status).toHaveTextContent("Your graph answer is correct");
});

it("opens each rates example in its own tab and returns to the same worked phase", async () => {
  const { open } = await published(seedLesson1_2);
  render(await open());
  const nav = screen.getByRole("navigation", { name: "Optional worked examples" });
  expect(nav.closest("section")).toHaveTextContent("Worked Example");
  const links = within(nav).getAllByRole<HTMLAnchorElement>("link");
  expect(links).toHaveLength(6);
  for (const link of links) {
    expect(link.pathname).toBe("/student/precalc/lesson/1.2");
    expect(link.target).toBe("_blank");
    expect(link.rel).toContain("noopener");
    const example = document.getElementById(link.hash.slice(1))!;
    expect(example).toHaveAttribute("tabindex", "-1");
    expect(within(example).getByRole("link", { name: "Return to Topic 1.2" })).toHaveAttribute(
      "href",
      link.pathname + "#" + nav.id,
    );
  }
});

const history = () =>
  Lessons({
    params: Promise.resolve({ course: "precalc" }),
    searchParams: Promise.resolve({ view: "history", cursor: "older", learnerId: "other" }),
  });

it("keeps old grades and pending work separate in the signed student's read-only history", async () => {
  const row = {
    topic: "1.6",
    lessonTitle: "End behavior",
    phaseTitle: "Independent Practice",
    createdAt: Date.UTC(2026, 11, 1),
  };
  query.mockResolvedValueOnce({
    page: [
      {
        ...row,
        _id: "old",
        version: 3,
        current: false,
        prompts: ["Old question."],
        response: "My work",
        score: 0,
        maxScore: 2,
        feedback: "Check the left end.",
      },
      {
        ...row,
        _id: "new",
        version: 4,
        current: true,
        prompts: ["New question."],
        response: "Revised",
      },
    ],
    isDone: false,
    continueCursor: "a+b&c",
  });
  render(await history());
  const [ref, args] = query.mock.calls[0];
  expect(getFunctionName(ref)).toBe("precalc/course:getStudentResponses");
  expect(args).toEqual({ learnerId: "signed", paginationOpts: { cursor: "older", numItems: 10 } });
  const [old, current] = screen.getAllByRole("article");
  expect(old).toHaveTextContent(
    /Version 3.*Earlier.*Old question.*My work.*Not correct yet.*Check the left end/,
  );
  expect(current).toHaveTextContent(/Version 4.*Current.*Revised.*Awaiting teacher review/);
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("link", { name: "Older submissions" })).toHaveAttribute(
    "href",
    "/student/precalc/lesson?view=history&cursor=a%2Bb%26c",
  );
});

it("checks AP access before reading history and protects query errors", async () => {
  access.mockResolvedValueOnce({ courseKey: "im3", claims: { sub: "other" } });
  await expect(history()).rejects.toThrow("Unknown lesson");
  expect(query).not.toHaveBeenCalled();
  query.mockRejectedValueOnce(Error("Internal details"));
  render(await history());
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open");
  expect(screen.queryByText(/Internal details/)).toBeNull();
});

function checkPage(lessonSlug: string, row: number, from?: string) {
  return TransferPage({
    params: Promise.resolve({ course: "precalc", lessonSlug, row: String(row) }),
    searchParams: Promise.resolve({ from }),
  });
}

it.each([
  ["3.3", 912, "3.13", "direction", "3.13#optional-practice"],
  ["1.5", 753, "760", "quadratic", "1.5/checks/760#skill-check"],
] as const)(
  "keeps the return link for Topic %s through a second question",
  async (topic, row, from, miss, target) => {
    const { db, learnerId } = await published(row === 912 ? seedLesson3_3 : seedLesson1_5);
    await Reflect.get(seedTransferPractice, "_handler")({ db }, {});
    access.mockResolvedValue({ claims: { sub: learnerId }, courseKey: "precalc" });
    const submit = (args: object) =>
      Reflect.get(submitTransferPractice, "_handler")({ db }, { learnerId, ...args });
    if (row === 912) await Reflect.get(seedLesson3_13, "_handler")({ db }, {});
    else {
      const answers = Object.fromEntries(
        transferTask(760, 1).parts.map(({ id, answer }) => [
          id,
          id === "upper" ? "0" : String(answer),
        ]),
      );
      await submit({ row: 760, attempt: 1, version: 1, answers });
    }
    const post = vi.fn(async (_url: string, init: RequestInit) =>
      Response.json(await submit(JSON.parse(String(init.body)))),
    );
    vi.stubGlobal("fetch", post);
    const root = "/student/precalc/lesson/";
    const path = root + topic + "/checks/" + row + "?from=" + from;
    const back = () =>
      expect(
        screen.getByRole("link", {
          name: row === 912 ? "Return to Topic 3.13" : /Return to the polynomial inequality/,
        }),
      ).toHaveAttribute("href", root + target);
    for (const attempt of [1, 2]) {
      const view = render(await checkPage(topic, row, from));
      expect(access).toHaveBeenLastCalledWith("student", expect.anything(), path);
      back();
      if (attempt === 2) expect(screen.getByText(/Previous result · Partly correct/)).toBeVisible();
      const submitButton = screen.getByRole("button", { name: "Check answers" });
      const form = within(submitButton.closest("form")!);
      for (const { id, label, answer, choices } of transferTask(row, attempt).parts) {
        const wrong = attempt === 1 && id === miss;
        if (choices) {
          const value = wrong ? choices.find((c) => c !== answer)! : String(answer);
          fireEvent.click(
            within(form.getByRole("group", { name: label })).getByRole("radio", { name: value }),
          );
        } else
          fireEvent.change(form.getByLabelText(label), {
            target: { value: wrong ? "99" : String(answer) },
          });
      }
      fireEvent.click(submitButton);
      expect(await screen.findByRole("link", { name: "Try another question" })).toHaveAttribute(
        "href",
        path,
      );
      back();
      view.unmount();
    }
    expect(post).toHaveBeenCalledTimes(2);
  },
);

it.each([753, 760])(
  "keeps Topic 1.5 check %i usable when its companion is unavailable",
  async (row) => {
    const other = row === 753 ? 760 : 753;
    const missed = {
      attempt: 1,
      score: 3,
      maxScore: 4,
      missed: ["upper"],
      feedback: "Check the root.",
    };
    for (const companion of [
      null,
      Error("offline"),
      { row: 919, topic: "1.5", last: missed },
      { row: other, topic: "1.6", last: missed },
    ]) {
      query.mockResolvedValueOnce({
        ...transferTask(row, 2),
        topic: "1.5",
        row,
        attempt: 2,
        last: row === 760 ? missed : null,
      });
      if (companion instanceof Error) query.mockRejectedValueOnce(companion);
      else query.mockResolvedValueOnce(companion);
      const view = render(await checkPage("1.5", row, row === 753 ? "760" : undefined));
      expect(query).toHaveBeenLastCalledWith(expect.anything(), {
        learnerId: "signed",
        row: other,
      });
      expect(
        screen.queryByRole("link", {
          name: /Practice finding real zeros|Return to the polynomial inequality/,
        }),
      ).toBeNull();
      expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
      view.unmount();
    }
  },
);

it.each([
  ["im3", "9.2"],
  ["precalc", "1.8"],
] as const)("limits saved %s practice to current enrollment", async (courseKey, lessonSlug) => {
  for (const completed of [false, true]) {
    access.mockResolvedValueOnce({ claims: { sub: "signed" }, courseKey, completed });
    if (courseKey === "im3")
      query
        .mockResolvedValueOnce({ unitNumber: 9, lessonNumber: 2, phases: [] })
        .mockResolvedValueOnce(null);
    const page = await StudentLessonPage({
      params: Promise.resolve({ course: courseKey, lessonSlug }),
    });
    const lesson = courseKey === "precalc" ? page.props.children : page;
    expect(lesson.props.savedPracticeBase).toBe(completed ? undefined : `/student/${courseKey}/`);
  }
});
