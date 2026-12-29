import { fireEvent, render, screen } from "@testing-library/react";
import Link from "next/link";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LessonDraftOwner, LessonResponse } from "@/components/precalc/course/LessonResponse";
import { POST } from "@/app/api/precalc/course/response/route";

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  fetchInternalQuery: async () => [{ courseKey: "precalc", status: "active" }],
  internal: { auth: { listCourseAccess: "access" }, precalc: { course: { saveResponse: "save" } } },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it.each([null, "saved-id"])(
  "protects written work if the publication changed, receipt %s",
  async (id) => {
    mocks.mutate.mockResolvedValueOnce(id);
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) =>
      POST(new Request(new URL(url, "http://localhost"), init)),
    );
    render(<LessonResponse phaseId="phase" />);
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "My solution" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit response" }));
    await screen.findByText(id ? /saved for teacher review/i : /copy your work/i);
    expect(mocks.mutate).toHaveBeenCalledWith("save", {
      learnerId: "student",
      idempotencyKey: expect.stringMatching(/\S/),
      phaseId: "phase",
      response: "My solution",
    });
    expect(field).toHaveValue(id ? "" : "My solution");
    expect(mocks.refresh).toHaveBeenCalledTimes(id ? 1 : 0);
  },
);

it.each(["My solution", "Revised solution"])(
  "reuses a lost request only for unchanged work, then starts a new attempt for %s",
  async (retry) => {
    mocks.mutate.mockResolvedValue("saved-id");
    let lost = true;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const result = await POST(new Request(new URL(url, "http://localhost"), init));
      if (lost) {
        lost = false;
        throw new Error("Lost reply");
      }
      return result;
    });
    render(<LessonResponse phaseId="phase" />);
    const input = screen.getByRole("textbox");
    const submit = (value: string) => {
      fireEvent.change(input, { target: { value } });
      fireEvent.click(screen.getByRole("button", { name: "Submit response" }));
    };
    submit("My solution");
    await screen.findByText(/try again/i);
    expect(input).toHaveValue("My solution");
    submit(retry);
    await screen.findByText(/saved for teacher review/i);
    submit(retry);
    await screen.findByText(/saved for teacher review/i);
    expect(mocks.refresh).toHaveBeenCalledTimes(2);
    const keys = mocks.mutate.mock.calls.map(([, args]) => args.idempotencyKey);
    expect(keys[0]).toMatch(/\S/);
    expect(keys[1] === keys[0]).toBe(retry === "My solution");
    expect(keys[2]).not.toBe(keys[1]);
  },
);

it("rejects invalid retry keys and keeps legacy unkeyed requests separate", async () => {
  const request = (key?: string) =>
    POST(
      new Request("http://localhost/api/precalc/course/response", {
        method: "POST",
        headers: key === undefined ? {} : { "Idempotency-Key": key },
        body: JSON.stringify({ phaseId: "phase", response: "My solution" }),
      }),
    );
  for (const bad of [" ", "a".repeat(129)]) expect((await request(bad)).status).toBe(400);
  expect(mocks.mutate).not.toHaveBeenCalled();
  mocks.mutate.mockResolvedValueOnce("saved-id");
  expect((await request()).status).toBe(200);
  expect(mocks.mutate).toHaveBeenCalledWith("save", {
    learnerId: "student",
    phaseId: "phase",
    response: "My solution",
  });
});

it("distinguishes conflicting work from an obsolete edition and retains the draft", async () => {
  mocks.mutate.mockResolvedValueOnce("idempotency_conflict");
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const result = await POST(new Request(new URL(url, "http://localhost"), init));
    expect(result.status).toBe(409);
    return result;
  });
  render(<LessonResponse phaseId="phase" />);
  const field = screen.getByRole("textbox");
  fireEvent.change(field, { target: { value: "My solution" } });
  fireEvent.click(screen.getByRole("button", { name: "Submit response" }));
  await screen.findByText(/different work/i);
  expect(field).toHaveValue("My solution");
  expect(mocks.refresh).not.toHaveBeenCalled();
});

it("retains the same key after an incomplete receipt when randomUUID is unavailable", async () => {
  vi.stubGlobal("crypto", {});
  mocks.mutate.mockResolvedValueOnce(undefined).mockResolvedValueOnce("saved-id");
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) =>
    POST(new Request(new URL(url, "http://localhost"), init)),
  );
  render(<LessonResponse phaseId="phase" />);
  const field = screen.getByRole("textbox");
  const submit = screen.getByRole("button", { name: "Submit response" });
  fireEvent.change(field, { target: { value: "My answer" } });
  fireEvent.click(submit);
  await screen.findByText(/try again/i);
  expect(field).toHaveValue("My answer");
  fireEvent.click(submit);
  await screen.findByText(/saved for teacher review/i);
  expect(mocks.mutate.mock.calls[0]).toEqual(mocks.mutate.mock.calls[1]);
});

describe("draft on this device", () => {
  beforeEach(() => localStorage.clear());
  const draft = (learnerId: string) => (
    <LessonDraftOwner learnerId={learnerId}>
      <LessonResponse phaseId="phase" />
    </LessonDraftOwner>
  );
  const leave = () => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it("returns the draft to the same student only", () => {
    const first = render(draft("student-a"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "My long work" } });
    expect(screen.getByText(/cannot see it until you submit/i)).toBeVisible();
    expect(leave()).toBe(false);
    first.unmount();

    const other = render(draft("student-b"));
    expect(screen.getByRole("textbox")).toHaveValue("");
    other.unmount();

    render(draft("student-a"));
    expect(screen.getByRole("textbox")).toHaveValue("My long work");
    expect(screen.getByText(/cannot see it until you submit/i)).toBeVisible();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "" } });
    expect(localStorage).toHaveLength(0);
  });

  it("keeps the submission key with the draft and removes both after a confirmed save", async () => {
    mocks.mutate.mockResolvedValue("saved-id");
    let lost = true;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      const result = await POST(new Request(new URL(url, "http://localhost"), init));
      if (lost) {
        lost = false;
        throw new Error("Lost reply");
      }
      return result;
    });
    const first = render(draft("student-a"));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "My work" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit response" }));
    await screen.findByText(/try again/i);
    first.unmount();

    render(draft("student-a"));
    const button = screen.getByRole("button", { name: "Submit response" });
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(button).toBeEnabled();
    await screen.findByText(/saved for teacher review/i);
    expect(mocks.mutate.mock.calls[1]).toEqual(mocks.mutate.mock.calls[0]);
    expect(localStorage).toHaveLength(0);
    expect(leave()).toBe(false);
  });

  it("warns before the page closes if the device cannot keep the draft", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    render(draft("student-a"));
    expect(leave()).toBe(false);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "My work" } });
    expect(screen.getByText(/cannot keep a draft/i)).toBeVisible();
    expect(leave()).toBe(true);
    vi.restoreAllMocks();
  });

  it("asks once before following a lesson link with unsaved responses", () => {
    const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValue(true);
    vi.stubGlobal("confirm", confirm);
    const follow = vi.fn();
    render(
      <LessonDraftOwner learnerId="student-a">
        <Link
          href="/student/precalc/lesson"
          prefetch={false}
          onClick={(event) => {
            event.preventDefault();
            follow();
          }}
        >
          <span>All lessons</span>
        </Link>
        <LessonResponse phaseId="first" />
        <LessonResponse phaseId="second" />
      </LessonDraftOwner>,
    );
    const link = screen.getByText("All lessons");
    const [first, second] = screen.getAllByRole("textbox");
    fireEvent.change(first, { target: { value: "Saved draft" } });
    fireEvent.click(link);
    expect(follow).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();

    const storage = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    fireEvent.change(first, { target: { value: "First answer" } });
    fireEvent.change(second, { target: { value: "Second answer" } });
    storage.mockRestore();
    for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
      fireEvent.click(link, { [key]: true });
    }
    expect(follow).toHaveBeenCalledTimes(5);
    expect(confirm).not.toHaveBeenCalled();
    follow.mockClear();
    fireEvent.click(link);
    expect(confirm).toHaveBeenCalledOnce();
    expect(follow).not.toHaveBeenCalled();
    expect(first).toHaveValue("First answer");
    expect(second).toHaveValue("Second answer");
    fireEvent.click(link);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(follow).toHaveBeenCalledOnce();
    fireEvent.change(first, { target: { value: "Saved again" } });
    fireEvent.change(second, { target: { value: "" } });
    fireEvent.click(link);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(follow).toHaveBeenCalledTimes(2);
  });
});
