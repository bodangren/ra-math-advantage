import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import ClassPage from "@/app/teacher/classes/[id]/page";
import StudentEvidence from "@/app/teacher/students/[id]/page";
import paper from "@/curriculum/independent-paper.json";
import questions from "@/curriculum/questions.json";
import reviews from "@/curriculum/checkpoint-review.json";
import { seedModule } from "@/convex/seed/lesson_content";
import { getClass } from "@/convex/classes";
import { getCurriculum } from "@/convex/public";
import { database, invoke } from "../../helpers/database";

const { requireTeacher, fetchInternalQuery, fetchQuery } = vi.hoisted(() => ({
  requireTeacher: vi.fn(),
  fetchInternalQuery: vi.fn(),
  fetchQuery: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: requireTeacher }));
vi.mock("@/lib/convex/server", () => ({
  internal: { teacher: { getStudentEvidence: "evidence" }, classes: { getClass: "class" } },
  api: { public: { getCurriculum: "published" } },
  fetchInternalQuery,
  fetchQuery,
}));
vi.mock("@/app/teacher/actions", () => ({ assignLesson: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  requireTeacher.mockResolvedValue({ sub: "teacher" });
});

const classPage = (id: string) =>
  ClassPage({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) });

it("requires a teacher session before it loads the class and paper tasks", async () => {
  requireTeacher.mockRejectedValueOnce(new Error("Student redirect"));
  await expect(classPage("class")).rejects.toThrow("Student redirect");
  expect(fetchQuery).not.toHaveBeenCalled();
  expect(fetchInternalQuery).not.toHaveBeenCalled();
});

it("shows the task and a separate teacher key only for assigned, published lessons", async () => {
  const { db, ctx } = database();
  const account = { role: "teacher", username: "teacher", organizationId: "school" };
  const teacherId = await db.insert("profiles", account);
  await db.insert("auth_credentials", { ...account, profileId: teacherId, isActive: true });
  const classId = await db.insert("classes", { teacherId, name: "Class", archived: false });
  const seeded = await seedModule(ctx, 1);
  for (const [orderIndex, status, assigned] of [
    [1, "published", true],
    [2, "published", false],
    [3, "draft", true],
  ] as const) {
    const { lessonId, lessonVersionId } = seeded.lessons[orderIndex - 1];
    await db.patch(lessonVersionId, {
      status,
      ...(orderIndex === 2 && { title: "Angle Bisectors" }),
    });
    if (assigned) await db.insert("class_lessons", { classId, lessonId });
  }
  requireTeacher.mockResolvedValueOnce({ sub: teacherId });
  fetchInternalQuery.mockImplementationOnce((_, args) => invoke(getClass, ctx, args));
  fetchQuery.mockImplementationOnce((_, args) => invoke(getCurriculum, ctx, args));
  render(await classPage(classId));
  expect(fetchInternalQuery).toHaveBeenCalledWith("class", {
    teacherId,
    classId,
    cursor: undefined,
  });
  expect(fetchQuery).toHaveBeenCalledWith("published", {});
  expect(screen.getByRole("option", { name: "Angle Bisectors" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Gradebook" })).toHaveAttribute(
    "href",
    `/teacher/gradebook?classId=${classId}`,
  );
  const item = within(screen.getByRole("listitem"));
  const task = paper["module-1-lesson-1"];
  fireEvent.click(item.getByText(/Paper task/));
  expect(item.getByText(/same prompt/)).toBeVisible();
  expect(item.getByText(task.prompt)).toBeVisible();
  expect(item.getByText(task.solution)).not.toBeVisible();
  expect(item.getByText(task.criteria)).not.toBeVisible();
  fireEvent.click(item.getByText("Teacher key"));
  expect(item.getByText(task.solution)).toBeVisible();
  expect(item.getByText(task.criteria)).toBeVisible();
  for (const slug of ["module-1-lesson-2", "module-1-lesson-3"] as const) {
    for (const text of Object.values(paper[slug])) expect(screen.queryByText(text)).toBeNull();
  }
});

it("keeps an ungraded answer separate from a zero score", async () => {
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Learner",
    submissions: [
      {
        id: "one",
        activity: "Answer",
        answer: "52",
        score: 0,
        maxScore: 1,
        ungraded: true,
        submittedAt: 99,
      },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  expect(screen.getByText("Answer: 52")).toBeVisible();
  expect(screen.getByText("Ungraded answer")).toBeVisible();
  expect(screen.queryByText("Score: 0 / 1")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
});

it("keeps lesson codes, possible checks and repeated attempts with the applicable answer", async () => {
  const prompt = questions["module-9-lesson-5"].prompt;
  const review = reviews["module-9-lesson-5"];
  const guidance = reviews["module-9-lesson-5"].teacher;
  const base = { activity: "Checkpoint", maxScore: 1, submittedAt: 10, feedback: "" };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      {
        ...base,
        id: "repeat",
        answer: "4",
        score: 1,
        prompt,
        checkpoint: {
          lessonSlug: "module-9-lesson-5",
          attemptNumber: 2,
          standards: [],
          retry: true,
        },
      },
      {
        ...base,
        id: "initial",
        answer: "5",
        score: 0,
        prompt,
        checkpoint: {
          lessonSlug: "module-9-lesson-5",
          attemptNumber: 1,
          guidance,
          check: {
            source: "Integrated Math 1, Lesson 7.3",
            prompt: review.step.prompt,
            explanation: review.step.explanation,
            skillId: review.skillId,
          },
          standards: [
            { code: "G-CO.C.9", isPrimary: true },
            { code: "G-CO.C.10", isPrimary: false },
          ],
          retry: false,
        },
      },
      { ...base, id: "legacy", answer: "3", score: 0, unverifiedCheckpoint: true },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  const row = (answer: string) => within(screen.getByText(`Answer: ${answer}`).closest("li")!);
  expect(row("5").getByText(prompt)).toBeVisible();
  expect(row("5").getByRole("heading", { name: "Common Core lesson codes" })).toBeVisible();
  expect(row("5").getByText("Main standard · G-CO.C.9")).toBeVisible();
  expect(row("5").getByText("Supporting standard · G-CO.C.10")).toBeVisible();
  expect(row("5").getByText(/does not establish mastery/)).toBeVisible();
  expect(row("5").getByText("Checkpoint attempt 1")).toBeVisible();
  expect(row("5").getByText("Help for attempt 1 · Correct on attempt 2")).toBeVisible();
  expect(row("5").getByText(guidance)).toBeVisible();
  expect(row("5").getByText("Integrated Math 1, Lesson 7.3")).toBeVisible();
  expect(row("5").getByText(review.step.prompt)).toBeVisible();
  expect(row("4").queryByText(review.step.prompt)).toBeNull();
  fireEvent.click(row("5").getByText("Worked step"));
  expect(row("5").getByText(review.step.explanation)).toBeVisible();
  expect(row("5").getByText(review.title)).toBeVisible();
  expect(screen.queryByText(review.skillId)).toBeNull();
  expect(row("4").getByText("Checkpoint attempt 2")).toBeVisible();
  expect(
    row("4").queryByText(/Common Core|Help for attempt|used help|independent credit|mastered/i),
  ).toBeNull();
  expect(screen.queryByText("Ungraded practice")).toBeNull();
  expect(row("3").getByText(/Check this saved score/)).toBeVisible();
  expect(row("3").queryByText(/Common Core|Help for attempt|Checkpoint attempt/)).toBeNull();
});

it("dates help on older pages without inferring a correction from an unverified score", async () => {
  const lessonSlug = "module-9-lesson-8";
  const { specific } = reviews[lessonSlug];
  const checkpoint = { lessonSlug, attemptNumber: 1, standards: [], retry: false };
  const miss = {
    id: "original",
    answer: "4",
    score: 0,
    maxScore: 1,
    submittedAt: 1000,
    checkpoint: { ...checkpoint, guidance: specific.teacher, check: specific },
  };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      {
        ...miss,
        id: "legacy",
        score: 1,
        answer: "2",
        submittedAt: 2000,
        unverifiedCheckpoint: true,
        checkpoint: { ...checkpoint, attemptNumber: 2, retry: true },
      },
      miss,
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class", cursor: "older" }),
    }),
  );
  expect(screen.getByRole("link", { name: "Newest answers" })).toHaveAttribute(
    "href",
    "/teacher/students/student?classId=class",
  );
  expect(screen.getByText("Help for attempt 1")).toBeVisible();
  expect(screen.getByText(specific.teacher)).toBeVisible();
  expect(screen.getByText("1 Jan 1970, 08:00:01 Beijing time")).toBeVisible();
  expect(screen.queryByText(/Checkpoint attempt 2|Correct on attempt|latest/i)).toBeNull();
});

it("names the specific check only when the saved prompt and skill match", async () => {
  const lessonSlug = "module-9-lesson-5";
  const guide = reviews[lessonSlug];
  const { specific } = guide;
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      specific,
      { ...specific, skillId: guide.skillId },
      { ...specific, prompt: "Earlier question" },
    ].map((check, index) => ({
      id: String(index),
      score: 0,
      maxScore: 1,
      submittedAt: 10,
      checkpoint: {
        lessonSlug,
        attemptNumber: index + 1,
        standards: [],
        guidance: specific.teacher,
        check,
      },
    })),
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  const items = screen.getAllByRole("listitem");
  expect(within(items[0]).getByText(specific.title)).toBeVisible();
  expect(screen.getAllByText(specific.title)).toHaveLength(1);
  expect(screen.queryByText(guide.title)).toBeNull();
  expect(screen.queryByText(/math\.us-hs\.skill|skill ID/i)).toBeNull();
});

it("separates additional standards from the optional extension on saved checkpoints", async () => {
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      {
        id: "checkpoint",
        activity: "Checkpoint",
        answer: "0.6",
        score: 1,
        maxScore: 1,
        feedback: "",
        submittedAt: 10,
        checkpoint: {
          retry: false,
          standards: [
            { code: "S-CP.B.7", isPrimary: true },
            { code: "S-CP.A.1", isPrimary: false },
            { code: "S-MD.A.2", isPrimary: false, isPlus: true, isExtension: true },
            { code: "S-MD.B.5", isPrimary: false, isPlus: true, isExtension: true },
          ],
        },
      },
      {
        id: "trig",
        activity: "Checkpoint",
        answer: "2",
        score: 0,
        maxScore: 1,
        feedback: "",
        submittedAt: 9,
        checkpoint: {
          retry: false,
          standards: [{ code: "F-TF.B.7", isPrimary: false, isPlus: true }],
        },
      },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );

  expect(screen.getByText("Main standard · S-CP.B.7")).toBeVisible();
  expect(screen.getByText("Supporting standard · S-CP.A.1")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.A.2")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.B.5")).toBeVisible();
  expect(screen.getByText("Supporting standard (+) · F-TF.B.7")).toBeVisible();
  expect(screen.getByText("Score: 1 / 1")).toBeVisible();
  expect(screen.getAllByText(/does not establish mastery/)).toHaveLength(2);
  expect(screen.queryByText(/earned independent credit/)).toBeNull();
});

it("withholds a current key for an earlier published paper prompt even if the latest draft matches", async () => {
  const t = database();
  const account = { role: "teacher", username: "teacher", organizationId: "school" };
  const teacherId = await t.db.insert("profiles", account);
  await t.db.insert("auth_credentials", { ...account, profileId: teacherId, isActive: true });
  const classId = await t.db.insert("classes", { teacherId, name: "Class", archived: false });
  const { lessons } = await seedModule(t.ctx, 1);
  const { lessonId, lessonVersionId } = lessons[0];
  await t.db.patch(lessonVersionId, { status: "published" });
  await t.db.insert("class_lessons", { classId, lessonId });
  const phase = t.tables.phase_versions.find(
    (r) => r.lessonVersionId === lessonVersionId && r.phaseType === "independent_practice",
  )!;
  const section = t.tables.phase_sections.find((r) => r.phaseVersionId === phase._id)!;
  await t.db.patch(section._id, { content: { markdown: "Earlier task." } });
  await seedModule(t.ctx, 1);
  requireTeacher.mockResolvedValueOnce({ sub: teacherId });
  fetchInternalQuery.mockImplementationOnce((_, args) => invoke(getClass, t.ctx, args));
  fetchQuery.mockImplementationOnce((_, args) => invoke(getCurriculum, t.ctx, args));
  render(await classPage(classId));
  expect(screen.getByText(/Check the published paper task/)).toBeVisible();
  expect(screen.queryByText("Teacher key")).toBeNull();
  for (const text of Object.values(paper["module-1-lesson-1"]))
    expect(screen.queryByText(text)).toBeNull();
});

it("keeps each optional answer and its help with the missed checkpoint", async () => {
  const guide = reviews["module-12-lesson-5"];
  const miss = (id: string, practice: unknown[]) => ({
    id,
    activity: "Checkpoint",
    answer: "3",
    score: 0,
    maxScore: 1,
    feedback: "",
    submittedAt: 10,
    checkpoint: {
      standards: [],
      guidance: guide.teacher,
      check: {
        source: guide.source,
        prompt: guide.step.prompt,
        explanation: guide.step.explanation,
      },
      retry: false,
      practice,
    },
  });
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      miss("partial", [{ prompt: guide.step.prompt, answers: ["5"], outcome: "hint" }]),
      miss("both", [
        { prompt: guide.step.prompt, answers: ["10", "-10/2"], outcome: "correct_after_hint" },
        { prompt: guide.retry.prompt, answers: ["49"], outcome: "correct" },
      ]),
      miss("worked", [{ prompt: guide.step.prompt, answers: ["4", "4"], outcome: "worked" }]),
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  const [partial, both, worked] = screen.getAllByRole("listitem").map((item) => within(item));
  expect(partial.getByRole("heading", { name: "Ungraded practice" })).toBeVisible();
  expect(partial.getByText("First answer: 5")).toBeVisible();
  expect(partial.getByText("Incorrect. The app gave a hint.")).toBeVisible();
  expect(partial.queryByText("Follow-up problem")).toBeNull();
  expect(both.getByText("Earlier step")).toBeVisible();
  expect(both.getByText(guide.step.prompt)).toBeVisible();
  expect(both.getByText("First answer: 10")).toBeVisible();
  expect(both.getByText("Second answer: -10/2")).toBeVisible();
  expect(both.getByText("Correct after a hint.")).toBeVisible();
  expect(both.getByText("Follow-up problem")).toBeVisible();
  expect(both.getByText(/the same questions can appear again/i)).toBeVisible();
  expect(both.getByText(guide.retry.prompt)).toBeVisible();
  expect(both.getByText("First answer: 49")).toBeVisible();
  expect(both.getByText("Correct before a hint on this attempt.")).toBeVisible();
  expect(both.getByText("Score: 0 / 1")).toBeVisible();
  expect(both.getByText(/does not change the checkpoint score/)).toBeVisible();
  expect(worked.getByText("First answer: 4")).toBeVisible();
  expect(worked.getByText("Second answer: 4")).toBeVisible();
  expect(
    worked.getByText("Both answers were incorrect. The app showed the solution."),
  ).toBeVisible();
  expect(worked.queryByText(guide.retry.prompt)).toBeNull();
  expect(screen.queryByText(/earned independent credit/)).toBeNull();
});

it("copies only dated, verified checkpoint results for one student and class", async () => {
  const checkpoint = {
    lessonSlug: "module-1-lesson-1",
    attemptNumber: 1,
    retry: false,
    standards: [{ code: "G-CO.C.9", isPrimary: true }],
  };
  const row = {
    activity: "Private title",
    prompt: "Private question",
    answer: "Private response",
    feedback: "Private feedback",
    submittedAt: Date.parse("2026-12-07T16:30:45.001Z"),
    score: 0,
    maxScore: 1,
    checkpoint,
  };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Private name",
    submissions: [
      { ...row, score: 1, checkpoint: { ...checkpoint, retry: true, attemptNumber: 2 } },
      row,
      { ...row, earlierWork: true },
      { ...row, earlierRevision: 2, prompt: "Original question", score: 1 },
      { ...row, unverifiedCheckpoint: true },
      { ...row, checkpoint: undefined },
      { ...row, checkpoint: { ...checkpoint, lessonSlug: "module-99-lesson-1" } },
      { ...row, checkpoint: { ...checkpoint, lessonSlug: "module-1-lesson-1\tPrivate" } },
      { ...row, checkpoint: { ...checkpoint, attemptNumber: 0 } },
      { ...row, checkpoint: { ...checkpoint, attemptNumber: 1.5 } },
      { ...row, maxScore: 2 },
      { ...row, score: 0.5 },
      { ...row, submittedAt: -1 },
      { ...row, submittedAt: Number.MAX_SAFE_INTEGER },
    ].map((entry, index) => ({ ...entry, id: "private-" + index })),
    nextCursor: "older",
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  const previous = within(
    screen.getAllByRole("listitem").find((li) => li.textContent?.includes("Original question"))!,
  );
  expect(previous.getByText(/Earlier lesson revision 2/)).toBeVisible();
  expect(previous.getByText("Score: 1 / 1")).toBeVisible();
  expect(previous.queryByText("Common Core lesson codes")).toBeNull();
  const link = screen.getByRole("link", { name: "Check independent work" });
  expect(link).toHaveAttribute("href", "/teacher/assessments?checkpoint=module-1-lesson-1");
  expect(link.closest("li")).toHaveTextContent("Checkpoint attempt 2");
  expect(link.closest("li")).toHaveTextContent(/another day.*without help.*has seen/i);
  link.focus();
  expect(link).toHaveFocus();
  const summary = screen.getByText("Export");
  const panel = summary.closest("details")!;
  expect(panel.open).toBe(false);
  expect(panel.previousElementSibling).toBe(screen.getByRole("link", { name: "Older answers" }));
  expect(panel.nextElementSibling).toBeNull();
  expect(screen.getByLabelText("IM2 checkpoint rows")).not.toBeVisible();
  fireEvent.click(summary);
  expect(within(panel).getByRole("button", { name: "Copy evidence text" })).toBeVisible();
  const rows = screen.getByRole("textbox", { name: "IM2 checkpoint rows" });
  expect(rows).toHaveAttribute("readonly");
  expect(rows).toHaveValue(
    "IM2\t2026-12-07T16:30:45.001Z\tmodule-1-lesson-1\t2\t1\n" +
      "IM2\t2026-12-07T16:30:45.001Z\tmodule-1-lesson-1\t1\t0",
  );
  expect(screen.getByText(/Student progress by strand/)).toHaveTextContent(
    /Review IM2 checkpoints/,
  );
  expect(screen.getByRole("link", { name: "Older answers" })).toBeVisible();
});

it("offers one lesson-only link for each current checkpoint and ignores invalid attempts", async () => {
  const checkpoint = { lessonSlug: "module-12-lesson-5", attemptNumber: 1, standards: [] };
  const miss = {
    checkpoint,
    submittedAt: 1000,
    score: 0,
    maxScore: 1,
    answer: "3",
  };
  const invalid = { ...miss, checkpoint: { ...checkpoint, lessonSlug: "module-1-lesson-1" } };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Private name",
    submissions: [
      { ...invalid, earlierWork: true },
      { ...invalid, earlierRevision: 1 },
      { ...invalid, unverifiedCheckpoint: true },
      { ...invalid, score: 2 },
      { ...invalid, maxScore: 2 },
      { ...invalid, submittedAt: -1 },
      { ...invalid, checkpoint: { ...invalid.checkpoint, attemptNumber: 0 } },
      { ...invalid, checkpoint: { ...checkpoint, lessonSlug: "module-1-lesson-1&view=key" } },
      { ...miss, submittedAt: 950, checkpoint: { ...checkpoint, attemptNumber: 3 } },
      miss,
      { ...miss, checkpoint: { ...checkpoint, lessonSlug: "module-9-lesson-5" } },
      {
        ...miss,
        answer: "9",
        score: 1,
        checkpoint: { ...checkpoint, attemptNumber: 2, retry: true },
      },
    ].map((row, i) => ({ ...row, id: "private-" + i })),
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "private-student" }),
      searchParams: Promise.resolve({ classId: "private-class", cursor: "private-cursor" }),
    }),
  );
  const links = screen.getAllByRole("link", { name: "Check independent work" });
  expect(links.map((link) => link.getAttribute("href"))).toEqual([
    "/teacher/assessments?checkpoint=module-9-lesson-5",
    "/teacher/assessments?checkpoint=module-12-lesson-5",
  ]);
  expect(links[0].closest("li")).toHaveTextContent("Score: 0 / 1");
  expect(links[1].closest("li")).toHaveTextContent("Score: 1 / 1");
});

it("keeps pagination when the current page has no answers for this class", async () => {
  fetchInternalQuery.mockResolvedValueOnce({ name: "Student", submissions: [], nextCursor: "a/b" });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class", cursor: "before" }),
    }),
  );
  expect(fetchInternalQuery).toHaveBeenCalledWith("evidence", {
    teacherId: "teacher",
    studentId: "student",
    classId: "class",
    cursor: "before",
  });
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.queryByText("Export")).toBeNull();
  expect(screen.getByRole("link", { name: "Older answers" })).toHaveAttribute(
    "href",
    "/teacher/students/student?classId=class&cursor=a%2Fb",
  );
});

it("labels a historical checkpoint without counting it as work for the current assignment", async () => {
  const checkpoint = { standards: [], retry: false };
  const row = {
    activity: "Checkpoint",
    answer: "3",
    score: 0,
    maxScore: 1,
    feedback: "",
    submittedAt: 10,
    checkpoint,
  };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [
      { ...row, id: "a", earlierWork: true },
      { ...row, id: "b" },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  const [earlier, current] = screen.getAllByRole("listitem").map((x) => within(x));
  expect(
    earlier.getByText(/Keep this result separate from the current class assignment/),
  ).toBeVisible();
  expect(earlier.getByText("Score: 0 / 1")).toBeVisible();
  expect(current.queryByText(/Keep this result separate/)).toBeNull();
});

it("prefixes every IM2 row and resets the key for another student, class or page", async () => {
  const page = (id: string, classId: string, cursor?: string) => {
    fetchInternalQuery.mockResolvedValueOnce({
      name: "Same display name (@" + id + ")",
      username: id,
      className: "Section " + classId,
      submissions: [1, 2].map((attemptNumber) => ({
        id: "private-" + attemptNumber,
        score: 1,
        maxScore: 1,
        submittedAt: 1000,
        checkpoint: { lessonSlug: "module-1-lesson-1", attemptNumber, standards: [] },
      })),
    });
    return StudentEvidence({
      params: Promise.resolve({ id }),
      searchParams: Promise.resolve({ classId, cursor }),
    });
  };
  const label = "Temporary review key (optional)";
  const rows = () => screen.getByLabelText("IM2 checkpoint rows");
  const original = [1, 2].map(
    (n) => "IM2\t1970-01-01T00:00:01.000Z\tmodule-1-lesson-1\t" + n + "\t1",
  );
  const view = render(await page("first", "class"));
  fireEvent.click(screen.getByText("Export"));
  fireEvent.change(screen.getByLabelText(label), { target: { value: "A 12" } });
  expect(rows()).toHaveValue("");
  expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeDisabled();
  fireEvent.click(screen.getByText("Export"));
  for (const [id, classId, cursor] of [
    ["second", "class"],
    ["second", "other"],
    ["second", "other", "older"],
  ]) {
    fireEvent.click(screen.getByText("Export"));
    fireEvent.change(screen.getByLabelText(label), { target: { value: "A_12" } });
    expect(rows()).toHaveValue(original.map((row) => "@A_12\t" + row).join("\n"));
    view.rerender(await page(id, classId, cursor));
    expect(
      screen.getByRole("heading", { name: "Saved answers for Same display name (@" + id + ")" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Class · Section " + classId })).toHaveAttribute(
      "href",
      "/teacher/classes/" + classId,
    );
    expect(screen.getByRole("button", { name: "Reset password for " + id })).toBeVisible();
    expect(screen.getByLabelText(label)).toHaveValue("");
    expect(rows()).toHaveValue(original.join("\n"));
    expect(rows()).not.toBeVisible();
  }
});

it("labels the product check and exports it only for the matching Lesson 7.6 prompt", async () => {
  const slug = "module-7-lesson-6";
  const product = reviews[slug].product;
  const miss = (lessonSlug: string) => ({
    id: lessonSlug,
    answer: "0.12",
    score: 0,
    maxScore: 1,
    submittedAt: 1000,
    checkpoint: {
      lessonSlug,
      attemptNumber: 1,
      standards: [],
      guidance: product.teacher,
      check: { prompt: product.prompt, source: product.source, explanation: product.explanation },
      practice: [{ prompt: product.prompt, answers: ["0.45"], outcome: "correct" }],
    },
  });
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [miss(slug), miss("module-7-lesson-7")],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "private" }),
      searchParams: Promise.resolve({ classId: "private" }),
    }),
  );
  expect(screen.getByText(product.title)).toBeVisible();
  expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue(
    "IM2\t1970-01-01T00:00:01.000Z\tmodule-7-lesson-6\t1\t0\tproduct\tcorrect\tnone\n" +
      "IM2\t1970-01-01T00:00:01.000Z\tmodule-7-lesson-7\t1\t0",
  );
});

it("keeps the earlier Lesson 12.2 step in the export with the original score", async () => {
  const lessonSlug = "module-12-lesson-2";
  const prompt =
    "The point (−3, 6) moves 5 units left and 14 units down. What is the new vertical coordinate?";
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Example",
    submissions: [
      {
        id: "example",
        answer: "2",
        score: 0,
        maxScore: 1,
        submittedAt: 1000,
        checkpoint: {
          lessonSlug,
          attemptNumber: 1,
          standards: [],
          check: { ...reviews[lessonSlug].specific, prompt },
          practice: [{ prompt, answers: ["-8"], outcome: "correct" }],
        },
      },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "example" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue(
    "IM2\t1970-01-01T00:00:01.000Z\tmodule-12-lesson-2\t1\t0\tspecific\tcorrect\tnone",
  );
});

it("copies the verified question and both outcomes without exposing answers or changing the score", async () => {
  const lessonSlug = "module-12-lesson-5";
  const { step, specific, retry } = reviews[lessonSlug];
  const miss = (attemptNumber: number, prompt: string, practice?: unknown[]) => ({
    id: "private-" + attemptNumber,
    answer: "3",
    score: 0,
    maxScore: 1,
    submittedAt: 1000,
    checkpoint: { lessonSlug, attemptNumber, standards: [], check: { prompt }, practice },
  });
  const hint = { prompt: step.prompt, answers: ["8"], outcome: "hint" };
  const first = { prompt: specific.prompt, answers: ["64"], outcome: "correct" };
  const solved = { prompt: retry.prompt, answers: ["9", "49"], outcome: "correct_after_hint" };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Private name",
    submissions: [
      miss(1, specific.prompt),
      miss(2, step.prompt, [hint]),
      miss(3, specific.prompt, [first, solved]),
      miss(4, step.prompt, [
        { ...hint, answers: ["8", "-5"], outcome: "correct_after_hint" },
        { ...solved, answers: ["9", "7"], outcome: "worked" },
      ]),
      miss(5, specific.prompt, [
        { ...first, answers: ["2", "3"], outcome: "worked" },
        { ...solved, answers: ["49"], outcome: "correct" },
      ]),
      miss(6, "unknown"),
      miss(7, step.prompt, [first]),
      miss(8, specific.prompt, [first, { ...solved, prompt: "old retry" }]),
      { ...miss(9, step.prompt, [hint]), earlierWork: true },
      { ...miss(10, specific.prompt), earlierRevision: 1 },
      { ...miss(11, specific.prompt), unverifiedCheckpoint: true },
      { ...miss(12, specific.prompt), score: 1 },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "private" }),
      searchParams: Promise.resolve({ classId: "private" }),
    }),
  );
  const rows = screen.getByLabelText("IM2 checkpoint rows");
  const expected = [
    "1\t0\tspecific\tnone\tnone",
    "2\t0\tgeneral\thint\tnone",
    "3\t0\tspecific\tcorrect\tassisted",
    "4\t0\tgeneral\tassisted\tsolution",
    "5\t0\tspecific\tsolution\tcorrect",
    "6\t0",
    "7\t0",
    "8\t0",
    "12\t1",
  ].map((end) => "IM2\t1970-01-01T00:00:01.000Z\tmodule-12-lesson-5\t" + end);
  expect(rows).toHaveValue(expected.join("\n"));
  fireEvent.change(screen.getByLabelText("Temporary review key (optional)"), {
    target: { value: "T1" },
  });
  expect(rows).toHaveValue(expected.map((line) => "@T1\t" + line).join("\n"));
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  try {
    fireEvent.click(screen.getByText("Export"));
    fireEvent.click(screen.getByRole("button", { name: "Copy evidence text" }));
    expect(await screen.findByText("Evidence text copied.")).toBeVisible();
    expect(writeText).toHaveBeenCalledWith(expected.map((line) => "@T1\t" + line).join("\n"));
  } finally {
    vi.unstubAllGlobals();
  }
});

it("dates each practice answer and copies only complete ordered dates with the two outcomes", async () => {
  const lessonSlug = "module-12-lesson-5";
  const { step, retry } = reviews[lessonSlug];
  const first = { prompt: step.prompt, answers: ["8", "-5"], outcome: "correct_after_hint" };
  const second = { prompt: retry.prompt, answers: ["9", "7"], outcome: "worked" };
  const record = (attemptNumber: number, practice: unknown[]) => ({
    id: "private-" + attemptNumber,
    answer: "6",
    submittedAt: 1000,
    score: 0,
    maxScore: 1,
    checkpoint: {
      lessonSlug,
      attemptNumber,
      standards: [],
      guidance: "Check this step.",
      check: { prompt: step.prompt },
      practice,
    },
  });
  const stepDates = { ...first, answerTimes: [1000, 2000] };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Private name",
    submissions: [
      record(1, [stepDates, { ...second, answerTimes: [3000, 4000] }]),
      record(2, [{ ...first, answers: ["8"], outcome: "hint", answerTimes: [5000] }]),
      record(3, [
        { ...first, answerTimes: [null, 2000] },
        { ...second, answerTimes: [3000, 4000] },
      ]),
      record(4, [stepDates, { ...second, answerTimes: [1999, 2000] }]),
      record(5, [{ ...first, answerTimes: [999, 2000] }]),
      record(6, [{ ...first, answerTimes: [1000, Number.MAX_SAFE_INTEGER] }]),
      record(7, [{ ...first, answerTimes: [1000, 1000] }]),
      record(8, [{ ...first, answerTimes: [1000] }]),
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "private" }),
      searchParams: Promise.resolve({ classId: "private" }),
    }),
  );
  const at = (s: number) => new Date(s * 1000).toISOString();
  const lines = [
    "1\t0\tgeneral\tassisted\tsolution\t" + at(1) + "," + at(2) + "\t" + at(3) + "," + at(4),
    "2\t0\tgeneral\thint\tnone\t" + at(5) + "\t-",
    "3\t0\tgeneral\tassisted\tsolution",
    "4\t0\tgeneral\tassisted\tsolution",
    "5\t0\tgeneral\tassisted\tnone",
    "6\t0\tgeneral\tassisted\tnone",
    "7\t0\tgeneral\tassisted\tnone\t" + at(1) + "," + at(1) + "\t-",
    "8\t0\tgeneral\tassisted\tnone",
  ].map((end) => "IM2\t" + at(1) + "\t" + lessonSlug + "\t" + end);
  expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue(lines.join("\n"));
  const cards = screen.getAllByRole("listitem");
  expect(Array.from(cards[0].querySelectorAll("time"), (t) => t.dateTime)).toEqual([
    at(1),
    at(2),
    at(3),
    at(4),
    at(1),
  ]);
  expect(within(cards[2]).getByText("Answer date unavailable.")).toBeVisible();
  expect(within(cards[2]).getByText("1 Jan 1970, 08:00:02 Beijing time")).toBeVisible();
});

it("keeps a paper result with its own verified checkpoint when a correction follows", async () => {
  const checkpoint = {
    lessonSlug: "module-1-lesson-1",
    attemptNumber: 1,
    standards: [],
    retry: false,
    paper: { outcome: "assisted", reviewedAt: 3000 },
  };
  const row = {
    id: "private",
    activity: "Private activity",
    answer: "private answer",
    submittedAt: 1000,
    score: 0,
    maxScore: 1,
    checkpoint,
  };
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Private student",
    className: "Private class",
    submissions: [
      {
        ...row,
        id: "second",
        submittedAt: 4000,
        score: 1,
        checkpoint: { ...checkpoint, attemptNumber: 2, retry: true, paper: undefined },
      },
      row,
      { ...row, id: "earlier", earlierWork: true },
      { ...row, id: "unverified", unverifiedCheckpoint: true },
    ],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "student" }),
      searchParams: Promise.resolve({ classId: "class" }),
    }),
  );
  expect(screen.getAllByText("Independent paper result")).toHaveLength(2);
  fireEvent.click(screen.getByText("Export"));
  expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue(
    "IM2\t1970-01-01T00:00:04.000Z\tmodule-1-lesson-1\t2\t1\nIM2\t1970-01-01T00:00:01.000Z\tmodule-1-lesson-1\t1\t0\tpaper.v1\t1970-01-01T00:00:03.000Z\tassisted",
  );
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 500 })));
  try {
    fireEvent.click(screen.getAllByText("Independent paper result")[1]);
    const select = screen.getAllByLabelText("Result for this attempt")[1];
    fireEvent.change(select, { target: { value: "independent" } });
    fireEvent.click(screen.getAllByRole("button", { name: "Save paper result" })[1]);
    expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue("");
    expect(await screen.findByRole("alert")).toHaveTextContent(/confirm/i);
    expect(select).toHaveValue("independent");
    expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Copy evidence text" })).toBeDisabled();
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each([
  ["module-1-lesson-1", "equation"],
  ["module-4-lesson-2", "root"],
  ["module-5-lesson-5", "equation"],
  ["module-9-lesson-5", "equation"],
  ["module-12-lesson-9", "outer"],
  ["module-12-lesson-3", "root"],
  ["module-12-lesson-4", "root"],
] as const)("exports %s help only for the matching prompt", async (slug, kind) => {
  const guide = reviews[slug];
  const extra = "equation" in guide ? guide.equation : "outer" in guide ? guide.outer : guide.root;
  const miss = (lessonSlug: string) => ({
    id: lessonSlug,
    answer: String(extra.wrong),
    score: 0,
    maxScore: 1,
    submittedAt: 1000,
    checkpoint: {
      lessonSlug,
      attemptNumber: 1,
      standards: [],
      guidance: extra.teacher,
      check: extra,
      practice: [{ prompt: extra.prompt, answers: [String(extra.answer)], outcome: "correct" }],
    },
  });
  fetchInternalQuery.mockResolvedValueOnce({
    name: "Student",
    submissions: [miss(slug), miss("module-12-lesson-8")],
  });
  render(
    await StudentEvidence({
      params: Promise.resolve({ id: "private" }),
      searchParams: Promise.resolve({ classId: "private" }),
    }),
  );
  expect(screen.getByText(extra.title)).toBeVisible();
  expect(screen.getByLabelText("IM2 checkpoint rows")).toHaveValue(
    `IM2\t1970-01-01T00:00:01.000Z\t${slug}\t1\t0\t${kind}\tcorrect\tnone\n` +
      "IM2\t1970-01-01T00:00:01.000Z\tmodule-12-lesson-8\t1\t0",
  );
});
