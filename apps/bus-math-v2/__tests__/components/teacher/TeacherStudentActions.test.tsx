import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TeacherStudentActions } from "@/components/teacher/TeacherStudentActions";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

describe("TeacherStudentActions", () => {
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
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
  });

  it("resets password and displays returned credentials", async () => {
    const user = userEvent.setup();
    const onStudentUpdated = vi.fn();
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>;

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          studentId: "student-1",
          username: "demo_student",
          displayName: "Demo Student",
          password: "Abc12345XY",
        }),
        { status: 200 },
      ),
    );

    render(
      <TeacherStudentActions
        studentId="student-1"
        username="demo_student"
        displayName="Demo Student"
        onStudentUpdated={onStudentUpdated}
      />,
    );

    await user.click(screen.getByRole("button", { name: /actions for demo student/i }));
    await user.click(screen.getByRole("menuitem", { name: /reset password/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/users/reset-student-password",
        expect.any(Object),
      );
    });

    expect(screen.getByText(/new password/i)).toBeInTheDocument();
    expect(screen.getByText("Abc12345XY")).toBeInTheDocument();
    expect(onStudentUpdated).not.toHaveBeenCalled();
  });

  it("updates display name through edit workflow", async () => {
    const user = userEvent.setup();
    const onStudentUpdated = vi.fn();
    const fetchMock = global.fetch as unknown as ReturnType<typeof vi.fn>;

    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          studentId: "student-1",
          username: "demo_student",
          displayName: "Updated Name",
          deactivated: false,
        }),
        { status: 200 },
      ),
    );

    render(
      <TeacherStudentActions
        studentId="student-1"
        username="demo_student"
        displayName="Demo Student"
        onStudentUpdated={onStudentUpdated}
      />,
    );

    await user.click(screen.getByRole("button", { name: /actions for demo student/i }));
    await user.click(screen.getByRole("menuitem", { name: /edit details/i }));

    expect(screen.queryByRole("button", { name: "Deactivate Student" })).toBeNull();
    const input = screen.getByLabelText(/display name/i);
    await user.clear(input);
    await user.type(input, "Updated Name");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith("/api/users/update-student", expect.any(Object));
    });

    expect(onStudentUpdated).toHaveBeenCalledWith({
      studentId: "student-1",
      displayName: "Updated Name",
      deactivated: false,
    });
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  async function openDeactivation() {
    const user = userEvent.setup();
    const onStudentUpdated = vi.fn();
    render(
      <TeacherStudentActions
        studentId="student-1"
        username="alex.lee"
        displayName="Alex Lee"
        onStudentUpdated={onStudentUpdated}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Actions for Alex Lee" });
    trigger.focus();
    await user.keyboard("{Enter}");
    const action = await screen.findByRole("menuitem", { name: "Deactivate Student" });
    action.focus();
    await user.keyboard("{Enter}");
    const dialog = await screen.findByRole("dialog", { name: "Deactivate Alex Lee?" });
    const cancel = within(dialog).getByRole("button", { name: "Cancel" });
    await waitFor(() => expect(cancel).toHaveFocus());
    const confirm = within(dialog).getByRole("button", { name: "Deactivate Student" });
    expect(dialog).toHaveAccessibleDescription(/alex.lee.*cannot sign in.*saved/i);
    expect(fetch).not.toHaveBeenCalled();
    return { user, onStudentUpdated, dialog, cancel, confirm, trigger };
  }

  it.each(["Cancel", "Escape"])(
    "closes with %s and leaves the account unchanged",
    async (method) => {
      const { user, dialog, onStudentUpdated, trigger } = await openDeactivation();
      if (method === "Cancel") await user.keyboard("{Enter}");
      else fireEvent(dialog, new Event("cancel", { cancelable: true }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(trigger).toHaveFocus();
      expect(fetch).not.toHaveBeenCalled();
      expect(onStudentUpdated).not.toHaveBeenCalled();
      expect(refresh).not.toHaveBeenCalled();
    },
  );

  it("deactivates the selected student only once after confirmation", async () => {
    const { user, dialog, onStudentUpdated, cancel, confirm } = await openDeactivation();
    let resolve!: (value: Response) => void;
    vi.mocked(fetch).mockReturnValueOnce(
      new Promise<Response>((done) => {
        resolve = done;
      }),
    );
    await user.tab();
    expect(confirm).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(cancel).toBeDisabled();
    expect(confirm).toBeDisabled();
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(dialog).toBeVisible();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "/api/users/update-student",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ studentId: "student-1", deactivate: true }),
      }),
    );
    expect(onStudentUpdated).not.toHaveBeenCalled();
    const update = { studentId: "student-1", displayName: "Alex Lee", deactivated: true };
    resolve(Response.json(update));
    await waitFor(() => expect(onStudentUpdated).toHaveBeenCalledWith(update));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("keeps the account in the roster if deactivation fails", async () => {
    const { user, confirm, onStudentUpdated, dialog, cancel } = await openDeactivation();
    vi.mocked(fetch).mockResolvedValueOnce(
      Response.json({ error: "Could not deactivate student." }, { status: 400 }),
    );
    await user.click(confirm);
    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Could not deactivate student.",
    );
    expect(confirm).toBeEnabled();
    expect(cancel).toBeEnabled();
    expect(onStudentUpdated).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it("keeps the current row when the edit fails", async () => {
    const user = userEvent.setup();
    const onStudentUpdated = vi.fn();
    vi.mocked(fetch).mockResolvedValueOnce(
      Response.json({ error: "Edit failed" }, { status: 400 }),
    );
    render(
      <TeacherStudentActions
        studentId="s1"
        username="abrown"
        displayName="Alice Brown"
        onStudentUpdated={onStudentUpdated}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Actions for Alice Brown" }));
    await user.click(screen.getByRole("menuitem", { name: "Edit Details" }));
    await user.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByText("Edit failed")).toBeVisible();
    expect(onStudentUpdated).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();
  });
});
