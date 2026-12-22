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
  expect(screen.getByText(/another day.*new problem without help/i)).toBeVisible();
  expect(screen.getByText("Main standard · F-IF.B.6")).toBeVisible();
  expect(screen.getByText("Supporting standard · F-IF.A.2")).toBeVisible();
  expect(screen.getByText(/does not establish mastery/)).toBeVisible();
  expect(screen.getByText(review.teacher)).toBeVisible();
  expect(screen.getByText(review.source)).toBeVisible();
  fireEvent.click(screen.getByText("Find this skill in the high school report"));
  expect(screen.getByText(review.skillId)).toBeVisible();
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
  expect(screen.getByRole("link", { name: "Earlier attempts" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?classId=class&assignment=assigned&cursor=more%2B%2F%3D%26#answers",
  );
});

it("keeps a new question separate from the earlier step without inventing help", async () => {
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
  expect(screen.getAllByText("Correct.")).toHaveLength(2);
  expect(screen.queryByText(/gave a hint|after a hint|showed the solution/)).toBeNull();
  expect(screen.queryByText("Find this skill in the high school report")).toBeNull();
  expect(screen.queryByRole("link", { name: "Earlier attempts" })).toBeNull();
});

it("lets the teacher continue to earlier attempts on an empty page", async () => {
  query.mockResolvedValueOnce({ ...saved, submissions: [] });
  render(await ClassAnswers(args));
  expect(screen.getByText("No saved answers on this page.")).toBeVisible();
  expect(screen.getByRole("link", { name: "Earlier attempts" })).toBeVisible();
  expect(screen.queryByRole("article")).toBeNull();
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
  expect(attempt.getByText(specific.skillId)).toBeInTheDocument();
  expect(attempt.queryByText(lesson.review.skillId)).toBeNull();
});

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
  attempts.forEach((article, index) => {
    const scope = within(article);
    fireEvent.click(scope.getByText("Review this attempt in the high school report"));
    expect(scope.getByText(/Student progress.*Review IM1 practice/)).toBeVisible();
    expect(scope.getByText(/first answer only/)).toBeVisible();
    const row = scope.getByRole("textbox", { name: "IM1 practice row" });
    expect(row).toHaveAttribute("readonly");
    expect(row).toHaveValue(expected[index]);
  });
});

it("keeps a temporary review key on one IM1 attempt and clears it when the view changes", async () => {
  query.mockResolvedValueOnce(saved);
  const view = render(await ClassAnswers(args));
  const label = "Temporary review key (optional)";
  const firstKey = () => screen.getAllByLabelText(label)[0];
  const firstRow = () => screen.getAllByLabelText("IM1 practice row")[0];
  const original = "IM1\t1970-01-01T00:00:02.000Z\tmodule-3-lesson-3\t2\tcorrect\tnone\tnone";
  const setKey = () => {
    fireEvent.change(firstKey(), { target: { value: "A_12" } });
    expect(firstRow()).toHaveValue("@A_12\t" + original);
  };
  setKey();
  expect(screen.getAllByLabelText(label)[1]).toHaveValue("");
  expect(screen.getAllByLabelText("IM1 practice row")[1]).toHaveValue(
    "IM1\t1970-01-01T00:00:01.000Z\tmodule-3-lesson-3\t1\tgeneral\tassisted\tsolution",
  );
  fireEvent.change(firstKey(), { target: { value: "A 12" } });
  expect(firstRow()).toHaveValue("");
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
  const field = () => screen.getAllByLabelText(label)[0];
  const row = () => screen.getAllByLabelText("IM1 practice row")[0];
  const original = "IM1\t1970-01-01T00:00:02.000Z\tmodule-3-lesson-3\t2\tcorrect\tnone\tnone";
  fireEvent.change(field(), { target: { value: "A_12" } });
  expect(row()).toHaveValue("@A_12\t" + original);
  expect(screen.getByRole("heading", { name: "Lee (@lee_a) · Attempt 2" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Lee (@lee_b) · Attempt 2" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "@only · Attempt 2" })).toBeVisible();
  query.mockResolvedValueOnce({ ...saved, submissions: [second] });
  view.rerender(await ClassAnswers(args));
  expect(field()).toHaveValue("");
  expect(row()).toHaveValue(original);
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
  const [complete, first, mixed] = screen.getAllByRole("article");
  const prefix = "IM1\t" + times[0] + "\t" + slug + "\t1\tgeneral\t";
  const row = (article: HTMLElement) => within(article).getByLabelText("IM1 practice row");
  expect(row(complete)).toHaveValue(
    prefix + "assisted\tsolution\t" + times[1] + "," + times[2] + "\t" + times[3] + "," + times[4],
  );
  expect(Array.from(complete.querySelectorAll("time"), (e) => e.dateTime)).toEqual(times);
  expect(within(complete).queryByText(/first answer only/)).toBeNull();
  expect(row(first)).toHaveValue(prefix + "hint\tnone\t" + times[1] + "\t-");
  expect(row(mixed)).toHaveValue(prefix + "assisted\tnone");
  expect(within(mixed).getByText(/first answer only/)).toBeInTheDocument();
  expect(Array.from(mixed.querySelectorAll("time"), (e) => e.dateTime)).toEqual([
    times[0],
    times[2],
  ]);
});
