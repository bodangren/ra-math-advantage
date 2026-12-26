import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TranslationExposureForm } from "@/components/teacher/TranslationExposureForm";
const candidates = [
  {
    classId: "class-a",
    studentId: "student-a",
    submissionId: "submission-a",
    className: "Algebra",
    studentName: "Ari",
    lessonTitle: "Expressions",
    answer: "9 + 11",
    score: 1,
    maxScore: 1,
    submittedAt: 1,
  },
  {
    classId: "class-b",
    studentId: "student-b",
    submissionId: "submission-b",
    className: "Math",
    studentName: "Bo",
    lessonTitle: "Expressions",
    answer: "11 - 9",
    score: 0,
    maxScore: 1,
    submittedAt: 2,
  },
];
const clickSubmit = () =>
  fireEvent.click(screen.getByRole("button", { name: "Confirm that you taught this" }));
afterEach(() => vi.unstubAllGlobals());

describe("TranslationExposureForm", () => {
  it("shows source context and retains the exact request after a rejected network Promise", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(Response.json({ evidenceId: "new", replay: false }));
    vi.stubGlobal("fetch", fetchMock);
    render(<TranslationExposureForm candidates={candidates.slice(0, 1)} />);
    expect(document.querySelector("#guided-answer time")).toHaveTextContent(
      "1 Jan 1970, 08:00:00 Beijing time",
    );
    expect(screen.getByText(/9 \+ 11/)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    clickSubmit();
    await screen.findByText("Could not confirm the save. Try again.");
    clickSubmit();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [a, b] = fetchMock.mock.calls;
    expect(a[1].body).toBe(b[1].body);
    expect(a[1].headers["Idempotency-Key"]).toBe(b[1].headers["Idempotency-Key"]);
    expect(JSON.parse(b[1].body)).toEqual({
      classId: "class-a",
      studentId: "student-a",
      submissionId: "submission-a",
    });
    await waitFor(() => expect(screen.queryByRole("button")).not.toBeInTheDocument());
  });

  it("freezes selection and prevents duplicate clicks during an unresolved save", async () => {
    let finish!: (response: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<TranslationExposureForm candidates={candidates} />);
    clickSubmit();
    expect(screen.getByRole("combobox")).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.click(screen.getByRole("button"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => finish(Response.json({ evidenceId: "new", replay: false })));
  });

  it("uses a different key for a different source after a failed save", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 403 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<TranslationExposureForm candidates={candidates} />);
    clickSubmit();
    await screen.findByText("Not saved. Try again.");
    const select = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");
    fireEvent.change(select, { target: { value: (options[1] as HTMLOptionElement).value } });
    clickSubmit();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [a, b] = fetchMock.mock.calls;
    expect(a[1].headers["Idempotency-Key"]).not.toBe(b[1].headers["Idempotency-Key"]);
    expect(JSON.parse(b[1].body).submissionId).toBe("submission-b");
  });

  it("shows an empty state without controls", () => {
    render(<TranslationExposureForm candidates={[]} />);
    expect(screen.getByText(/No Guided submissions/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

it("selects the linked submission and removes only that link after a confirmed save", async () => {
  const post = vi.fn().mockResolvedValue(Response.json({ evidenceId: "new", replay: false }));
  vi.stubGlobal("fetch", post);
  render(<TranslationExposureForm candidates={candidates} />);
  const link = screen.getByRole("link", { name: /Bo.*Confirm guided instruction/i });
  fireEvent.click(link);
  expect(screen.getByRole("combobox")).toHaveValue("submission-b");
  expect(document.querySelector("#guided-answer")).toHaveTextContent("11 - 9");
  clickSubmit();
  await screen.findByText("Saved");
  expect(JSON.parse(post.mock.calls[0][1].body).submissionId).toBe("submission-b");
  expect(link).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Ari.*Confirm guided instruction/i })).toBeVisible();
  vi.unstubAllGlobals();
});

it("does not substitute a different student if the linked confirmation expired", () => {
  render(<TranslationExposureForm candidates={candidates} initialSubmissionId="expired" />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(
    screen.getByText("This submission is no longer available. Select another submission."),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("link", { name: /Bo.*Confirm guided instruction/i }));
  expect(screen.getByRole("combobox")).toHaveValue("submission-b");
  expect(document.getElementById("guided-answer")).toHaveFocus();
});
