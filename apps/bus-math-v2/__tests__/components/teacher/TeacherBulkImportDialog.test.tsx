import userEvent from "@testing-library/user-event";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, beforeAll, afterAll } from "vitest";
import { TeacherBulkImportDialog } from "@/components/teacher/TeacherBulkImportDialog";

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
describe("TeacherBulkImportDialog", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Mock window.fetch
    global.fetch = vi.fn();
  });

  it("renders the trigger button initially", () => {
    render(<TeacherBulkImportDialog />);
    expect(screen.getByRole("button", { name: /bulk import/i })).toBeInTheDocument();
  });

  it("opens the dialog when trigger button is clicked", () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: /bulk import/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText(/paste student names/i)).toBeInTheDocument();
  });

  it("parses input and moves to review step", async () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: /bulk import/i }));

    const textarea = screen.getByLabelText(/student names/i);
    fireEvent.change(textarea, { target: { value: "John Doe\nJane Smith" } });

    const nextButton = screen.getByRole("button", { name: /next: review/i });
    fireEvent.click(nextButton);

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
      expect(screen.getByDisplayValue("john_doe")).toBeInTheDocument();
    });
  });

  it("normalizes duplicate and invalid usernames in the review step", async () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: /bulk import/i }));

    const textarea = screen.getByLabelText(/student names/i);
    fireEvent.change(textarea, {
      target: { value: "John Doe\nJohn Doe\nPrince" },
    });

    fireEvent.click(screen.getByRole("button", { name: /next: review/i }));

    await waitFor(() => {
      expect(screen.getByDisplayValue("john_doe")).toBeInTheDocument();
      expect(screen.getByDisplayValue("john_doe_02")).toBeInTheDocument();
      expect(screen.getByDisplayValue("prince")).toBeInTheDocument();
      expect(
        screen.getByText(/Check the usernames. The app adds a number if a username is taken./i),
      ).toBeInTheDocument();
    });
  });

  it("stops at 101 names and accepts exactly 100", () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Bulk Import" }));
    const input = screen.getByLabelText("Student Names");
    const lines = Array.from({ length: 101 }, (_, i) => "Student " + (i + 1));
    fireEvent.change(input, { target: { value: lines.join("\n") } });
    fireEvent.click(screen.getByRole("button", { name: "Next: Review" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter up to 100 names at a time.");
    expect(input).toBeVisible();
    expect(global.fetch).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: lines.slice(0, 100).join("\n") } });
    fireEvent.click(screen.getByRole("button", { name: "Next: Review" }));
    expect(screen.getByRole("button", { name: "Create 100 Accounts" })).toBeVisible();
  });
  it("rejects a missing first name on a nonempty line", () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Bulk Import" }));
    fireEvent.change(screen.getByLabelText("Student Names"), {
      target: { value: "Valid Person\n, Example" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next: Review" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a first name for each student.");
    expect(global.fetch).not.toHaveBeenCalled();
  });
  it("submits only rows still on the list with the teacher's edited username", async () => {
    const user = userEvent.setup();
    vi.mocked(global.fetch).mockResolvedValueOnce(
      Response.json({ error: "Try again." }, { status: 400 }),
    );
    render(<TeacherBulkImportDialog />);
    await user.click(screen.getByRole("button", { name: "Bulk Import" }));
    fireEvent.change(screen.getByLabelText("Student Names"), {
      target: { value: "  Student Example  \nSecond Person" },
    });
    await user.click(screen.getByRole("button", { name: "Next: Review" }));
    const field = screen.getByLabelText("Username for Student Example (row 1)");
    await user.clear(field);
    await user.type(field, "edited_name");
    await user.click(screen.getByRole("button", { name: "Remove row 2 for Second Person" }));
    expect(screen.queryByText("Second Person")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Create 1 Accounts" }));
    expect(JSON.parse(String(vi.mocked(global.fetch).mock.calls[0][1]?.body)).students).toEqual([
      { firstName: "Student", lastName: "Example", username: "edited_name" },
    ]);
  });
  it("keeps removed rows out when returning to input", async () => {
    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: "Bulk Import" }));
    fireEvent.change(screen.getByLabelText("Student Names"), {
      target: { value: "One Person\nTwo Person" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next: Review" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove row 1 for One Person" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Student Names")).toHaveValue("Two Person");
    fireEvent.click(screen.getByRole("button", { name: "Next: Review" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove row 1 for Two Person" }));
    expect(screen.getByLabelText("Student Names")).toHaveValue("");
  });

  it("submits the form and shows success state", async () => {
    (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: true,
      json: async () => ({
        totalCreated: 2,
        students: [
          { username: "john.doe", password: "p1", displayName: "John Doe", email: "" },
          { username: "jane.smith", password: "p2", displayName: "Jane Smith", email: "" },
        ],
      }),
    });

    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: /bulk import/i }));

    const textarea = screen.getByLabelText(/student names/i);
    fireEvent.change(textarea, { target: { value: "John Doe\nJane Smith" } });
    fireEvent.click(screen.getByRole("button", { name: /next: review/i }));

    const submitButton = screen.getByRole("button", { name: /create 2 accounts/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole("dialog", { name: "Student credentials" })).toBeVisible();
      expect(screen.getByRole("button", { name: "Print" })).toHaveFocus();
    });
  });

  it("handles API errors gracefully", async () => {
    (global.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Simulated API Error" }),
    });

    render(<TeacherBulkImportDialog />);
    fireEvent.click(screen.getByRole("button", { name: /bulk import/i }));

    const textarea = screen.getByLabelText(/student names/i);
    fireEvent.change(textarea, { target: { value: "John Doe" } });
    fireEvent.click(screen.getByRole("button", { name: /next: review/i }));

    const submitButton = screen.getByRole("button", { name: /create 1 accounts/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Simulated API Error")).toBeInTheDocument();
    });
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
    render(<TeacherBulkImportDialog />);

    fireEvent.click(screen.getByRole("button", { name: "Bulk Import" }));
    fireEvent.change(screen.getByLabelText("Student Names"), {
      target: { value: "Student Example" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next: review/i }));
    fireEvent.click(screen.getByRole("button", { name: /create 1 accounts/i }));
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
    finish(
      Response.json(
        { className: "Morning", students: [student], totalCreated: 1 },
        { status: 201 },
      ),
    );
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
