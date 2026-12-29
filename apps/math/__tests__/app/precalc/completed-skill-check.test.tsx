import { fireEvent, render, screen } from "@testing-library/react";
import { getFunctionName } from "convex/server";
import { expect, it, vi } from "vitest";
import TransferPage from "@/app/student/[course]/lesson/[lessonSlug]/checks/[row]/page";
import { listCourseAccess } from "@/convex/auth";
import { transferTask } from "@/convex/precalc/transferPractice";
import { getTransferPractice, submitTransferPractice } from "@/convex/precalc/course";
import { seedTransferPractice } from "@/convex/seed/precalc/index";
import { recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";
import { topic11Db } from "../../precalc/convex/topic11Db";

const read = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student", role: "student" }),
}));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: read,
}));

async function setup(topic = 2) {
  const { ctx, rows } = topic11Db();
  rows.courses = ["precalc", "im3"].map((courseKey) => ({
    _id: courseKey,
    courseKey,
    isActive: true,
  }));
  rows.classes.push({ ...rows.classes[0], _id: "other", courseKey: "im3" });
  rows.class_enrollments.push({
    ...rows.class_enrollments[0],
    _id: "other-enrollment",
    classId: "other",
  });
  rows.lessons[0].orderIndex = topic;
  const run = (fn: object, args: object) => Reflect.get(fn, "_handler")(ctx, args);
  await run(seedTransferPractice, {});
  const access = vi.fn((args: object) => run(listCourseAccess, args));
  read.mockImplementation((ref, args) => {
    const name = getFunctionName(ref);
    if (name === "auth:listCourseAccess") return access(args);
    if (name === "precalc/course:getTransferPractice") return run(getTransferPractice, args);
    throw Error("Unexpected query " + name);
  });
  const open = () =>
    TransferPage({ params: Promise.resolve({ course: "precalc", lessonSlug: "1.2", row: "860" }) });
  const submit = () =>
    run(submitTransferPractice, {
      learnerId: "student",
      row: 860,
      attempt: 1,
      version: 1,
      answers: { displacement: "4", velocity: "99", speed: "2" },
    });
  return { open, submit, run, access, enrollment: rows.class_enrollments[0] };
}

it("keeps saved AP work and private help available after completion, without offering a write", async () => {
  const { open, submit, access, enrollment } = await setup();
  await submit();
  enrollment.status = "completed";
  const view = render(await open());
  expect(access).toHaveBeenCalledExactlyOnceWith({ profileId: "student" });
  expect(screen.getByText("Previous result · Partly correct")).toBeVisible();
  expect(screen.getByText("Your answer is 99")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Check answers" })).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(document.getElementById("skill-check")).toHaveTextContent(/completed/i);
  const [check] = recoveryChecks(860, ["velocity"]);
  fireEvent.click(screen.getByText(check.title));
  for (const question of [check.step, check.returnTask]) {
    fireEvent.click(screen.getByLabelText(question.answer));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    if (question === check.step)
      fireEvent.click(screen.getByRole("button", { name: "Try a new problem" }));
  }
  fireEvent.click(screen.getByText("Review your steps"));
  expect(screen.queryByText("Share these steps")).toBeNull();
  expect(screen.getByRole("link", { name: "Return to the skill check" })).toHaveAttribute(
    "href",
    "#skill-check",
  );
  enrollment.status = "active";
  view.rerender(await open());
  expect(screen.getByRole("button", { name: "Check answers" })).toBeEnabled();
  // A private rehearsal during completion must stay private after reactivation.
  expect(screen.queryByText("Share these steps")).toBeNull();
  expect(screen.getByText("Previous result · Partly correct")).toBeVisible();
});

it("does not offer a first attempt for a completed AP course even with active IM3 access", async () => {
  const { open, enrollment } = await setup();
  enrollment.status = "completed";
  render(await open());
  expect(screen.queryByRole("button", { name: "Check answers" })).toBeNull();
  expect(screen.getByText(/no saved result/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "Return to Topic 1.2" })).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.2#independent-checks",
  );
});

it("returns to the saved inequality without asking for another submission", async () => {
  const { run, enrollment } = await setup(5);
  const answers = Object.fromEntries(
    transferTask(760, 1).parts.map(({ id, answer }) => [id, id === "upper" ? "0" : String(answer)]),
  );
  await run(submitTransferPractice, {
    learnerId: "student",
    row: 760,
    attempt: 1,
    version: 1,
    answers,
  });
  enrollment.status = "completed";
  render(
    await TransferPage({
      params: Promise.resolve({ course: "precalc", lessonSlug: "1.5", row: "753" }),
      searchParams: Promise.resolve({ from: "760" }),
    }),
  );
  expect(screen.getByRole("link", { name: /Return to the polynomial inequality/ })).toHaveAttribute(
    "href",
    "/student/precalc/lesson/1.5/checks/760#skill-check",
  );
  expect(screen.queryByText(/To save this optional check/)).toBeNull();
});
