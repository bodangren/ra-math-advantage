import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ClassAnswers } from "@/components/teacher/ClassAnswers";
import type { Id } from "@/convex/_generated/dataModel";
import items from "@/curriculum/lesson-practice.json";

const { query } = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getClassAnswers: "class-answers" } },
  fetchInternalQuery: query,
}));

const args = { teacherId: "teacher" as Id<"profiles">, assignment: "assigned" };
const slug = "module-3-lesson-3";
const { title, checkpoint, review } = items[slug];
const saved = {
  slug,
  title,
  className: "Period 2",
  classId: "class",
  standards: [
    { code: "F-IF.B.6", isPrimary: true },
    { code: "F-IF.A.2", isPrimary: false },
  ],
  submissions: [
    {
      student: "Lee",
      username: "lee_a",
      attemptNumber: 2,
      submittedAt: 2000,
      parts: [{ stage: "checkpoint", answer: "19", correct: true, usedHint: false, worked: false }],
    },
    {
      student: "Lee",
      username: "lee_a",
      attemptNumber: 1,
      submittedAt: 1000,
      parts: [
        { stage: "checkpoint", answer: "16", correct: false, usedHint: false, worked: false },
        { stage: "step", answer: "4", correct: false, usedHint: false, worked: false },
        { stage: "step", answer: "20/4", correct: true, usedHint: true, worked: false },
        { stage: "retry", answer: "8", correct: false, usedHint: false, worked: false },
        { stage: "retry", answer: "-3", correct: false, usedHint: true, worked: true },
      ],
    },
  ],
  nextCursor: "more+/=&",
};

it("shows only the requested assignment and keeps assisted work with its original attempt", async () => {
  query.mockResolvedValueOnce(saved);
  render(await ClassAnswers(args));
  expect(query).toHaveBeenLastCalledWith("class-answers", args);
  const region = screen.getByRole("region", { name: /Period 2/ });
  expect(region.id).toBe("answers");
  expect(screen.getByRole("link", { name: title })).toHaveAttribute(
    "href",
    "/curriculum/" + slug + "#practice",
  );
  expect(screen.getByText(checkpoint.prompt)).toBeVisible();
  const check = screen.getByRole("link", { name: "Check independent work" });
  expect(check).toHaveAttribute("href", "/teacher/assessments?checkpoint=" + slug);
  expect(screen.getByText(/another day.*different problem on paper without help/i)).toBeVisible();
  expect(screen.getByText("Main standard · F-IF.B.6")).toBeVisible();
  expect(screen.getByText("Supporting standard · F-IF.A.2")).toBeVisible();
  expect(screen.getByText(/does not establish mastery/)).toBeVisible();
  expect(screen.getByText(review.teacher)).toBeVisible();
  expect(screen.getByText(review.source)).toBeVisible();
  expect(screen.getByText(review.title)).toBeVisible();
  expect(screen.queryByText(review.skillId)).toBeNull();
  const attempts = screen.getAllByRole("article");
  expect(attempts).toHaveLength(2);
  const [latest, earlier] = attempts.map((row) => within(row));
  expect(latest.getByRole("heading", { name: "Lee (@lee_a) · Attempt 2" })).toBeVisible();
  expect(latest.getByText("19")).toBeVisible();
  expect(latest.getByText("Correct.")).toBeVisible();
  expect(latest.queryByText(review.step.prompt)).toBeNull();
  expect(earlier.getByRole("heading", { name: "Lee (@lee_a) · Attempt 1" })).toBeVisible();
  expect(earlier.getByText("16")).toBeVisible();
  expect(earlier.getByText(review.step.prompt)).toBeVisible();
  expect(earlier.getByText("20/4")).toBeVisible();
  expect(earlier.getByText("Correct after a hint.")).toBeVisible();
  expect(earlier.getByText(review.retry.prompt)).toBeVisible();
  expect(earlier.getByText("-3")).toBeVisible();
  expect(earlier.getAllByText("Incorrect. The app gave a hint.")).toHaveLength(2);
  expect(earlier.getByText(/showed the solution/)).toBeVisible();
  expect(screen.getByRole("link", { name: "Check for earlier attempts" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=assigned&cursor=more%2B%2F%3D%26#answers",
  );
});

it("limits hint feedback to the current attempt when a follow-up can repeat", async () => {
  const lesson = items["module-1-lesson-1"];
  query.mockResolvedValueOnce({
    ...saved,
    title: lesson.title,
    slug: "module-1-lesson-1",
    standards: [],
    nextCursor: null,
    submissions: [
      {
        ...saved.submissions[1],
        attemptNumber: 2,
        parts: [
          { stage: "checkpoint", answer: "12", correct: false, usedHint: false, worked: false },
          { stage: "step", answer: "16", correct: true, usedHint: false, worked: false },
          { stage: "retry", answer: "36", correct: true, usedHint: false, worked: false },
        ],
      },
    ],
  });
  render(await ClassAnswers({ ...args, cursor: "more+/=&" }));
  expect(query).toHaveBeenLastCalledWith("class-answers", { ...args, cursor: "more+/=&" });
  expect(screen.getByRole("link", { name: "Check independent work" })).toHaveAttribute(
    "href",
    "/teacher/assessments?checkpoint=module-1-lesson-1",
  );
  expect(screen.getByText(lesson.review.retry.prompt)).toBeVisible();
  expect(screen.getByRole("heading", { name: "Follow-up problem" })).toBeVisible();
  expect(
    screen.getByText(/questions can repeat.*hint or solution on an earlier attempt/i),
  ).toBeVisible();
  expect(screen.getAllByText("Correct. No hint for this question on this attempt.")).toHaveLength(
    2,
  );
  expect(screen.queryByText(/gave a hint|after a hint|showed the solution/)).toBeNull();
  expect(selectAttempt(0)).toHaveValue(
    "IM1\t1970-01-01T00:00:01.000Z\tmodule-1-lesson-1\t2\tgeneral\tcorrect\tcorrect",
  );
  expect(screen.queryByText("Find this skill in the high school report")).toBeNull();
  expect(screen.queryByRole("link", { name: "Check for earlier attempts" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Show latest attempts" })).toBeNull();
});

it("lets the teacher continue past an empty page with another cursor", async () => {
  query.mockResolvedValueOnce({ ...saved, submissions: [] });
  render(await ClassAnswers({ ...args, cursor: "middle" }));
  expect(screen.getByText("No saved answers on this page.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Check for earlier attempts" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=assigned&cursor=more%2B%2F%3D%26#answers",
  );
  expect(screen.queryByRole("link", { name: "Show latest attempts" })).toBeNull();
  expect(screen.queryByRole("article")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
});

it("returns from an empty last page to the latest attempts for the same class and assignment", async () => {
  query.mockResolvedValueOnce({ ...saved, submissions: [], nextCursor: null });
  render(await ClassAnswers({ ...args, cursor: "end" }));
  expect(screen.getByText("No more saved answers.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Show latest attempts" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=assigned#answers",
  );
  expect(screen.queryByRole("link", { name: "Check for earlier attempts" })).toBeNull();
  expect(screen.queryByRole("article")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
});

it("does not send the teacher back to the same page when no one has answered", async () => {
  query.mockResolvedValueOnce({ ...saved, submissions: [], nextCursor: null });
  render(await ClassAnswers(args));
  expect(screen.getByText("No saved answers on this page.")).toBeVisible();
  expect(screen.queryByRole("link", { name: "Show latest attempts" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Check for earlier attempts" })).toBeNull();
});

it.each([
  null,
  { ...saved, title: "Revised edition" },
  { ...saved, slug: "module-3-lesson-3&view=key" },
])(
  "withholds student answers and guidance when the assignment or edition is unavailable",
  async (data) => {
    query.mockResolvedValueOnce(data);
    render(await ClassAnswers(args));
    expect(screen.getByText("These answers are unavailable.")).toBeVisible();
    expect(screen.queryByText(/Lee|Period 2/)).toBeNull();
    expect(screen.queryByText(review.teacher)).toBeNull();
    expect(screen.queryByText(checkpoint.prompt)).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("Export")).toBeNull();
  },
);

it("pairs the possible error and question with only the matching attempt", async () => {
  const { specific } = review;
  query.mockResolvedValueOnce({
    ...saved,
    submissions: [
      saved.submissions[0],
      {
        ...saved.submissions[1],
        parts: [
          { stage: "checkpoint", answer: String(specific.wrong), correct: false, specific: true },
          { stage: "step", answer: String(specific.answer), correct: true },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const [current, miss] = screen.getAllByRole("article").map((row) => within(row));
  expect(miss.getByText(specific.teacher)).toBeVisible();
  expect(miss.getByText(specific.title)).toBeVisible();
  expect(current.queryByText(specific.title)).toBeNull();
  expect(miss.getByText(specific.prompt)).toBeVisible();
  expect(miss.queryByText(review.step.prompt)).toBeNull();
  expect(current.queryByText(specific.teacher)).toBeNull();
});

it("keeps the earlier skill for a missed calculation with that attempt", async () => {
  const slug = "module-14-lesson-3";
  const lesson = items[slug];
  const { specific } = lesson.review;
  query.mockResolvedValueOnce({
    ...saved,
    slug,
    title: lesson.title,
    submissions: [
      {
        ...saved.submissions[1],
        parts: [{ stage: "checkpoint", answer: "12", correct: false, specific: true }],
      },
    ],
  });
  render(await ClassAnswers(args));
  const attempt = within(screen.getByRole("article"));
  expect(attempt.getByText(specific.teacher)).toBeVisible();
  expect(attempt.getByText(/Integrated Math 1, Lesson 2\.2/)).toBeVisible();
  expect(attempt.getByText(specific.title)).toBeVisible();
  expect(attempt.queryByText(specific.skillId)).toBeNull();
  expect(attempt.queryByText(lesson.review.skillId)).toBeNull();
});

function selectAttempt(index: number) {
  const toggle = screen.getByText("Export");
  if (!toggle.closest("details")!.open) fireEvent.click(toggle);
  const picker = screen.getByRole("combobox", { name: "Student and attempt" });
  fireEvent.change(picker, { target: { value: String(index) } });
  return screen.getByRole("textbox", { name: "IM1 practice row" });
}

it("gives each attempt a private report row with the first answer time and latest help at each stage", async () => {
  const attempt = saved.submissions[1];
  query.mockResolvedValueOnce({
    ...saved,
    submissions: [
      ...saved.submissions,
      {
        ...attempt,
        attemptNumber: 3,
        submittedAt: 3000,
        parts: [
          { ...attempt.parts[0], specific: true },
          { ...attempt.parts[1], correct: true },
          attempt.parts[3],
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const expected = [
    "IM1\t1970-01-01T00:00:02.000Z\tmodule-3-lesson-3\t2\tcorrect\tnone\tnone",
    "IM1\t1970-01-01T00:00:01.000Z\tmodule-3-lesson-3\t1\tgeneral\tassisted\tsolution",
    "IM1\t1970-01-01T00:00:03.000Z\tmodule-3-lesson-3\t3\tspecific\tcorrect\thint",
  ];
  const attempts = screen.getAllByRole("article");
  expect(attempts).toHaveLength(expected.length);
  const toggle = screen.getByText("Export");
  const control = toggle.closest("details")!;
  expect(control.open).toBe(false);
  expect(control).toBe(screen.getByRole("region", { name: /Saved answers/ }).lastElementChild);
  expect(screen.queryByLabelText("IM1 practice row")).toBeNull();
  fireEvent.click(toggle);
  expect(screen.getByText(/Student progress.*Review IM1 practice/)).toBeVisible();
  expect(screen.queryByRole("button", { name: /copy/i })).toBeNull();
  for (const [index, value] of expected.entries()) {
    const row = selectAttempt(index);
    expect(screen.getByText(/first answer only/i)).toBeVisible();
    expect(row).toHaveAttribute("readonly");
    expect(row).toHaveValue(value);
    expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeVisible();
  }
});

it("keeps a temporary review key on one IM1 attempt and clears it when the view changes", async () => {
  query.mockResolvedValueOnce(saved);
  const view = render(await ClassAnswers(args));
  const label = "Temporary review key (optional)";
  const firstKey = () => screen.getByLabelText(label);
  const firstRow = () => screen.getByLabelText("IM1 practice row");
  const original = "IM1\t1970-01-01T00:00:02.000Z\tmodule-3-lesson-3\t2\tcorrect\tnone\tnone";
  const setKey = () => {
    fireEvent.change(firstKey(), { target: { value: "A_12" } });
    expect(firstRow()).toHaveValue("@A_12\t" + original);
  };
  selectAttempt(0);
  setKey();
  expect(selectAttempt(1)).toHaveValue(
    "IM1\t1970-01-01T00:00:01.000Z\tmodule-3-lesson-3\t1\tgeneral\tassisted\tsolution",
  );
  expect(firstKey()).toHaveValue("");
  selectAttempt(0);
  fireEvent.change(firstKey(), { target: { value: "A 12" } });
  expect(firstRow()).toHaveValue("");
  expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeDisabled();
  for (const [data, options] of [
    [
      {
        ...saved,
        submissions: [{ ...saved.submissions[0], student: "Jordan" }],
      },
      args,
    ],
    [
      {
        ...saved,
        submissions: [{ ...saved.submissions[0], student: "Jordan" }],
      },
      { ...args, cursor: "older" },
    ],
    [saved, args],
    [saved, { ...args, assignment: "other" }],
    [
      { ...saved, classId: "another" },
      { ...args, assignment: "other" },
    ],
  ] as const) {
    setKey();
    query.mockResolvedValueOnce(data);
    view.rerender(await ClassAnswers(options));
    expect(screen.queryByLabelText(label)).toBeNull();
    selectAttempt(0);
    expect(firstKey()).toHaveValue("");
    expect(firstRow()).toHaveValue(original);
  }
});

it("distinguishes classmates with the same name and resets the key without copying the account", async () => {
  const first = saved.submissions[0];
  const second = { ...first, username: "lee_b" };
  query.mockResolvedValueOnce({
    ...saved,
    submissions: [first, second, { ...first, student: "only", username: "only" }],
  });
  const view = render(await ClassAnswers(args));
  const label = "Temporary review key (optional)";
  const original = "IM1\t1970-01-01T00:00:02.000Z\tmodule-3-lesson-3\t2\tcorrect\tnone\tnone";
  const writeText = vi
    .fn()
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce(new Error("denied"));
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  try {
    expect(screen.getByRole("heading", { name: "Lee (@lee_a) · Attempt 2" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Lee (@lee_b) · Attempt 2" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "@only · Attempt 2" })).toBeVisible();
    selectAttempt(0);
    for (const username of ["lee_a", "lee_b"]) {
      expect(
        screen.getByRole("option", { name: new RegExp(username + ".*Attempt 2.*Beijing time") }),
      ).toBeInTheDocument();
    }
    fireEvent.change(screen.getByLabelText(label), { target: { value: "A_12" } });
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
    expect(await screen.findByText("Evidence text copied.")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith("@A_12\t" + original);
    expect(selectAttempt(1)).toHaveValue(original);
    expect(screen.getByLabelText(label)).toHaveValue("");
    expect(screen.queryByText("Evidence text copied.")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
    expect(await screen.findByText("Select and copy the evidence text below.")).toBeVisible();
    expect(writeText).toHaveBeenLastCalledWith(original);
    query.mockResolvedValueOnce({ ...saved, submissions: [second] });
    view.rerender(await ClassAnswers(args));
    expect(screen.queryByLabelText(label)).toBeNull();
    expect(selectAttempt(0)).toHaveValue(original);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("shows saved answer times and copies dates only for a complete sequence", async () => {
  const attempt = saved.submissions[1];
  const times = [1000, 1100, 1200, 1300, 1400].map((ms) => new Date(ms).toISOString());
  const parts = attempt.parts.map((part, i) => (i ? { ...part, answeredAt: times[i] } : part));
  query.mockResolvedValueOnce({
    ...saved,
    submissions: [
      { ...attempt, parts },
      { ...attempt, parts: parts.slice(0, 2) },
      { ...attempt, parts: [parts[0], attempt.parts[1], parts[2]] },
    ],
  });
  render(await ClassAnswers(args));
  const [complete, , mixed] = screen.getAllByRole("article");
  const prefix = "IM1\t" + times[0] + "\t" + slug + "\t1\tgeneral\t";

  expect(selectAttempt(0)).toHaveValue(
    prefix + "assisted\tsolution\t" + times[1] + "," + times[2] + "\t" + times[3] + "," + times[4],
  );
  expect(complete.querySelector("time")).toHaveTextContent("1 Jan 1970, 08:00:01 Beijing time");
  expect(Array.from(complete.querySelectorAll("time"), (e) => e.dateTime)).toEqual(times);
  expect(screen.queryByText(/first answer only/)).toBeNull();
  expect(selectAttempt(1)).toHaveValue(prefix + "hint\tnone\t" + times[1] + "\t-");
  expect(selectAttempt(2)).toHaveValue(prefix + "assisted\tnone");
  expect(screen.getByText(/first answer only/)).toBeInTheDocument();
  expect(Array.from(mixed.querySelectorAll("time"), (e) => e.dateTime)).toEqual([
    times[0],
    times[2],
  ]);
});

it("keeps the dated paper review on its own checkpoint without copying classroom identifiers", async () => {
  query.mockResolvedValueOnce({
    ...saved,
    submissions: saved.submissions.map((row, i) => ({
      ...row,
      submissionId: "private-" + i,
      ...(i === 1 ? { paper: { outcome: "independent", reviewedAt: 3000 } } : {}),
    })),
  });
  render(await ClassAnswers(args));
  expect(screen.getAllByText("Independent paper result")).toHaveLength(2);
  expect((selectAttempt(0) as HTMLTextAreaElement).value).not.toContain("paper.v1");
  expect(selectAttempt(1)).toHaveValue(
    "IM1\t1970-01-01T00:00:01.000Z\tmodule-3-lesson-3\t1\tgeneral\tassisted\tsolution\tpaper.v1\t1970-01-01T00:00:03.000Z\tindependent",
  );
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 409 })));
  try {
    fireEvent.click(screen.getAllByText("Independent paper result")[1]);
    fireEvent.change(screen.getAllByLabelText("Result for this attempt")[1], {
      target: { value: "assisted" },
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Save paper result" })[1]);
    expect(await screen.findByRole("alert")).toHaveTextContent(/reload/i);
    expect(screen.getByLabelText("IM1 practice row")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeDisabled();
    expect(selectAttempt(0)).toHaveValue("");
    expect(selectAttempt(1)).toHaveValue("");
  } finally {
    vi.unstubAllGlobals();
  }
});

it("shows the original question and limits older marks to numerical value", async () => {
  const slug = "module-11-lesson-8";
  const item = items[slug];
  const prior = (prompt: string) => prompt.replace(" Enter a whole number or a decimal.", "");
  const first = prior(item.checkpoint.prompt);
  const second = prior(item.review.retry.prompt);
  query.mockResolvedValueOnce({
    ...saved,
    title: item.title,
    slug,
    submissions: [
      {
        ...saved.submissions[1],
        parts: [
          { stage: "checkpoint", answer: "8.946", correct: false, earlierPrompt: first },
          { stage: "step", answer: "2", correct: true },
          { stage: "retry", answer: "16.0", correct: true, earlierPrompt: second },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const article = within(screen.getByRole("article"));
  expect(article.getByText(first)).toBeVisible();
  expect(article.getByText(second)).toBeVisible();
  expect(article.queryByText(item.review.retry.prompt)).toBeNull();
  expect(article.getAllByText(/checked only the numerical value/)).toHaveLength(2);
  expect(article.getByText("16.0")).toBeVisible();
  selectAttempt(0);
  expect(screen.getByRole("option", { name: /value only/i })).toBeVisible();
});

it("shows the earlier interval in Class answers and flags the endpoint check", async () => {
  const slug = "module-6-lesson-3";
  const first = "How many integers x satisfy −7 < 2x + 1 ≤ 5?";
  query.mockResolvedValueOnce({
    ...saved,
    slug,
    title: items[slug].title,
    submissions: [
      {
        ...saved.submissions[0],
        parts: [{ stage: "checkpoint", earlierPrompt: first, answer: "6", correct: true }],
      },
    ],
  });
  render(await ClassAnswers(args));
  const attempt = within(screen.getByRole("article"));
  expect(attempt.getByText(first)).toBeVisible();
  expect(attempt.getByText(/reversing both endpoint types/)).toBeVisible();
  expect(attempt.queryByText(items[slug].checkpoint.prompt)).toBeNull();
  expect(attempt.queryByText(/answer format/)).toBeNull();
  selectAttempt(0);
  expect(screen.getByRole("option", { name: /Earlier check of value only/ })).toBeVisible();
});

it("asks teachers to check the ratio sign after the earlier Lesson 8.5 retry", async () => {
  const slug = "module-8-lesson-5";
  const item = items[slug];
  const before = "A geometric sequence begins −5, 15, −45. What is the fifth term?";
  query.mockResolvedValueOnce({
    ...saved,
    title: item.title,
    slug,
    submissions: [
      {
        ...saved.submissions[1],
        parts: [
          { stage: "checkpoint", answer: "96", correct: false, specific: true },
          { stage: "step", answer: "-135", correct: true },
          { stage: "retry", answer: "-405", correct: true, earlierPrompt: before },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const article = within(screen.getByRole("article"));
  expect(article.getByText(before)).toBeVisible();
  expect(article.queryByText(item.review.retry.prompt)).toBeNull();
  expect(article.getByText(/Check the sign of the common ratio separately/)).toBeVisible();
  expect(article.queryByText(/answer format/)).toBeNull();
});

it("asks teachers to check the rotation method on the earlier Lesson 13.3 retry", async () => {
  const slug = "module-13-lesson-3";
  const item = items[slug];
  const before =
    "Rotate (−4, 2) by 90° counterclockwise about (1, −3). Find the y-coordinate of the image.";
  query.mockResolvedValueOnce({
    ...saved,
    title: item.title,
    slug,
    submissions: [
      {
        ...saved.submissions[1],
        parts: [
          { stage: "checkpoint", answer: "3", correct: false, specific: true },
          { stage: "step", answer: "7", correct: true },
          { stage: "retry", answer: "-8", correct: true, earlierPrompt: before },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const article = within(screen.getByRole("article"));
  expect(article.getByText(before)).toBeVisible();
  expect(article.queryByText(item.review.retry.prompt)).toBeNull();
  expect(article.getByText(/half turn.*reflection.*quarter turn/i)).toBeVisible();
  expect(article.queryByText(/answer format/)).toBeNull();
});

it("shows the change of question format between a hint and the next answer", async () => {
  const slug = "module-8-lesson-4";
  const item = items[slug];
  const before = "What decimal factor represents an increase of 8% in one period?";
  query.mockResolvedValueOnce({
    ...saved,
    title: item.title,
    slug,
    submissions: [
      {
        ...saved.submissions[1],
        parts: [
          { stage: "checkpoint", answer: "1", correct: false },
          { stage: "step", answer: ".08", correct: false, earlierPrompt: before },
          { stage: "step", answer: "1.08", correct: true, usedHint: true },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const article = within(screen.getByRole("article"));
  expect(article.getByText(before)).toBeVisible();
  expect(article.getByText(item.review.step.prompt)).toBeVisible();
  expect(article.getByText("Correct after a hint.")).toBeVisible();
});

it("asks the teacher to check endpoint choices for earlier histogram answers", async () => {
  const slug = "module-9-lesson-2";
  const earlierPrompt =
    "Six observations are 3, 4, 4, 6, 6 and 8. How many observations satisfy 4 ≤ x < 6?";
  query.mockResolvedValueOnce({
    ...saved,
    slug,
    title: items[slug].title,
    submissions: [
      {
        ...saved.submissions[0],
        parts: [
          { stage: "checkpoint", answer: "4", specific: true, correct: false },
          { stage: "step", answer: "2", earlierPrompt, correct: true },
        ],
      },
    ],
  });
  render(await ClassAnswers(args));
  const attempt = within(screen.getByRole("article"));
  expect(attempt.getByText(earlierPrompt)).toBeVisible();
  expect(attempt.getByText(/reversing both endpoint types/)).toBeVisible();
  expect(attempt.queryByText(items[slug].review.specific.prompt)).toBeNull();
  expect(attempt.queryByText(/answer format/)).toBeNull();
});
