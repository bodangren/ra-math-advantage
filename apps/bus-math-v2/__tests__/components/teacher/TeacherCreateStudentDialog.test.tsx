import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { TeacherCreateStudentDialog } from "../../../components/teacher/TeacherCreateStudentDialog";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterAll(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
});
const originalFetch = global.fetch;
const user = userEvent.setup();

beforeAll(() => {
  global.fetch = vi.fn() as unknown as typeof fetch;
});

afterAll(() => {
  global.fetch = originalFetch;
});

beforeEach(() => {
  refresh.mockReset();
  (global.fetch as unknown as ReturnType<typeof vi.fn>).mockReset();
});

describe("TeacherCreateStudentDialog", () => {
  it("opens dialog and focuses the first field", async () => {
    render(<TeacherCreateStudentDialog />);

    await user.click(screen.getByRole("button", { name: /create student/i }));
    const dialog = await screen.findByRole("dialog");

    expect(dialog).toBeInTheDocument();
    expect(screen.getByLabelText(/First name/i)).toHaveFocus();
  });

  it("requires a first or display name before submitting and accepts a display name alone", async () => {
    render(<TeacherCreateStudentDialog />);
    await user.click(screen.getByRole("button", { name: "Create Student" }));
    await user.type(screen.getByLabelText("First name"), "  ");
    await user.type(screen.getByLabelText("Last name"), "Example");
    await user.click(screen.getByRole("button", { name: "Create student account" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a first name or a display name.");
    expect(screen.getByLabelText("First name")).toHaveFocus();
    expect(global.fetch).not.toHaveBeenCalled();
    vi.mocked(global.fetch).mockResolvedValueOnce(
      Response.json({ error: "Try a different name." }, { status: 400 }),
    );
    await user.type(screen.getByLabelText(/Display name/), "Sample");
    await user.click(screen.getByRole("button", { name: "Create student account" }));
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Try a different name.");
  });

  it("submits form data and displays credentials", async () => {
    (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(
        JSON.stringify({
          username: "ada_lovelace",
          password: "Pa55word",
          displayName: "Ada Lovelace",
        }),
        { status: 201 },
      ),
    );

    render(<TeacherCreateStudentDialog />);

    await user.click(screen.getByRole("button", { name: /create student/i }));
    await user.type(screen.getByLabelText(/First name/i), "Ada");
    await user.type(screen.getByLabelText(/Last name/i), "Lovelace");
    await user.click(screen.getByRole("button", { name: /Create student account/i }));

    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Student credentials" })).toBeVisible();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      "/api/users/create-student",
      expect.objectContaining({ method: "POST" }),
    );
    expect(screen.getByText("ada_lovelace")).toBeInTheDocument();
    expect(screen.getByText("Pa55word")).toBeInTheDocument();
  });
});

it("protects the request and the sheet until the teacher confirms dismissal", async () => {
  let finish!: (response: Response) => void;
  vi.stubGlobal(
    "fetch",
    vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    ),
  );
  try {
    render(<TeacherCreateStudentDialog />);

    fireEvent.click(screen.getByRole("button", { name: "Create Student" }));
    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Student" } });
    fireEvent.click(screen.getByRole("button", { name: "Create student account" }));
    const form = screen.getByRole("dialog");
    fireEvent.keyDown(form, { key: "Escape" });
    fireEvent(form, new Event("cancel", { cancelable: true }));
    fireEvent.mouseDown(form);
    expect(screen.getByRole("dialog")).toBeVisible();
    expect(refresh).not.toHaveBeenCalled();
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
    const student = {
      username: "student_example",
      displayName: "Student Example",
      password: crypto.randomUUID(),
    };
    finish(Response.json({ className: "Morning", ...student }, { status: 201 }));
    const sheet = await screen.findByRole("dialog", { name: "Student credentials" });
    expect(sheet).toHaveTextContent("Class Morning");
    fireEvent.keyDown(sheet, { key: "Escape" });
    fireEvent(sheet, new Event("cancel", { cancelable: true }));
    fireEvent.mouseDown(sheet);
    expect(screen.getByRole("button", { name: "Print" })).toHaveFocus();
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Keep sheet open" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Close sheet" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText("student_example")).toBeNull();
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(true);
    expect(refresh).toHaveBeenCalledTimes(1);
  } finally {
    vi.unstubAllGlobals();
  }
});
