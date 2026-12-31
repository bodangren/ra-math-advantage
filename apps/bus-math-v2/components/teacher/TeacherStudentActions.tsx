"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { MoreHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  TeacherCredentialsSheet,
  useProtectStudentCredentials,
  type Credential,
} from "./TeacherCredentialsSheet";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface StudentAccountUpdate {
  studentId: string;
  displayName: string;
  deactivated: boolean;
}

interface TeacherStudentActionsProps {
  studentId: string;
  username: string;
  displayName: string;
  onStudentUpdated?: (update: StudentAccountUpdate) => void;
}

interface ResetPasswordResponse extends Credential {
  studentId: string;
  organizationName?: string;
  className?: string;
}

interface UpdateStudentResponse {
  studentId: string;
  username: string;
  displayName: string;
  deactivated: boolean;
}

/**
 * Renders a reusable modal dialog shell with a title bar and close button.
 *
 * @param props - Component props.
 * @param props.title - The dialog title text.
 * @param props.onClose - Callback when the dialog requests to close.
 * @param props.children - Content rendered inside the dialog body.
 * @returns A full-screen overlay with a centered dialog.
 */
function DialogShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[12vh]">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-lg border border-border bg-background shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="space-y-3 px-4 py-4">{children}</div>
      </div>
    </div>
  );
}

/**
 * Show a password reset button. Grids that handle account updates get the full menu.
 *
 * @param props - Component props.
 * @param props.studentId - The student’s unique ID.
 * @param props.username - The student’s username.
 * @param props.displayName - The student’s display name.
 * @param props.onStudentUpdated - Callback when a student is updated.
 * @returns The account controls and confirmation dialogs.
 */
export function TeacherStudentActions({
  studentId,
  username,
  displayName,
  onStudentUpdated,
}: TeacherStudentActionsProps) {
  const router = useRouter();
  const trigger = useRef<HTMLButtonElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const confirmationId = useId();
  const name = displayName.trim() || username;
  const [action, setAction] = useState<"reset" | "deactivate" | null>(null);
  const isReset = action === "reset";
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [copyStatus, setCopyStatus] = useState("");
  const [credentials, setCredentials] = useState<ResetPasswordResponse | null>(null);

  const [editDisplayName, setEditDisplayName] = useState(displayName);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useProtectStudentCredentials((isReset && editLoading) || !!credentials);

  function showConfirmation() {
    confirmation.current?.showModal();
    cancel.current?.focus();
  }

  useLayoutEffect(() => {
    if (!onStudentUpdated && isReset) showConfirmation();
  }, [onStudentUpdated, isReset]);

  function startReset() {
    setEditError(null);
    setAction("reset");
  }

  async function performResetPassword() {
    if (editLoading || credentials) return;
    setEditLoading(true);
    setEditError(null);

    try {
      const response = await fetch("/api/users/reset-student-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });

      if (!response.ok) throw new Error();
      const payload = (await response.json()) as ResetPasswordResponse;
      if (
        payload.studentId !== studentId ||
        payload.username !== username ||
        typeof payload.password !== "string" ||
        !payload.password.trim()
      )
        throw new Error();
      setCredentials({ ...payload, displayName: payload.displayName?.trim() || name });
    } catch {
      setEditError("Could not confirm the password reset. Check the account before you try again.");
    } finally {
      setEditLoading(false);
    }
  }

  async function copyPassword(password: string) {
    try {
      await navigator.clipboard.writeText(password);
      setCopyStatus("Password copied.");
    } catch {
      setCopyStatus("Could not copy the password. Select it and copy it manually.");
    }
  }

  function closeConfirmation() {
    confirmation.current?.close();
    setAction(null);
    setCredentials(null);
    setCopyStatus("");
    trigger.current?.focus();
  }

  async function performUpdateStudent(update: { displayName?: string; deactivate?: boolean }) {
    if (editLoading) return;
    setEditLoading(true);
    setEditError(null);

    try {
      const response = await fetch("/api/users/update-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          ...update,
        }),
      });

      const payload = (await response.json()) as UpdateStudentResponse & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? `HTTP ${response.status}`);
      }

      if (update.deactivate) closeConfirmation();
      onStudentUpdated?.({
        studentId: payload.studentId,
        displayName: payload.displayName,
        deactivated: payload.deactivated,
      });
      setIsEditDialogOpen(false);
      router.refresh();
    } catch (error) {
      setEditError(error instanceof Error ? error.message : "Failed to update student");
    } finally {
      setEditLoading(false);
    }
  }

  return (
    <>
      {!onStudentUpdated ? (
        <Button
          ref={trigger}
          type="button"
          variant="outline"
          className="min-h-11"
          aria-haspopup="dialog"
          aria-label={`Reset Password for ${name}${name === username ? "" : " (@" + username + ")"}`}
          onClick={startReset}
        >
          Reset Password
        </Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              ref={trigger}
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Actions for ${name}`}
              className="h-8 px-2"
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onCloseAutoFocus={(event) => {
              // Wait until the menu releases focus before opening the modal.
              if (!confirmation.current) return;
              event.preventDefault();
              showConfirmation();
            }}
          >
            <DropdownMenuItem onSelect={startReset}>Reset Password</DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setEditDisplayName(displayName);
                setEditError(null);
                setIsEditDialogOpen(true);
              }}
            >
              Edit Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setEditError(null);
                setAction("deactivate");
              }}
              className="text-destructive"
            >
              Deactivate Student
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {action && (
        <dialog
          ref={confirmation}
          aria-label={credentials ? "Student credentials" : undefined}
          aria-labelledby={credentials ? undefined : confirmationId}
          aria-describedby={credentials ? undefined : confirmationId + "-effect"}
          onCancel={(event) => {
            event.preventDefault();
            if (!editLoading && !credentials) closeConfirmation();
          }}
          className={
            "m-auto w-[calc(100%-2rem)] max-h-[94dvh] overflow-auto rounded-lg border bg-background text-left font-normal text-foreground shadow-lg [overflow-wrap:anywhere] backdrop:bg-black/50 " +
            (credentials ? "max-w-2xl" : "max-w-md space-y-4 p-5")
          }
        >
          {credentials ? (
            <>
              <TeacherCredentialsSheet
                students={[credentials]}
                organizationName={credentials.organizationName}
                className={credentials.className}
                onClose={closeConfirmation}
              />
              <div className="space-y-2 px-4 pb-4 print:hidden">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => void copyPassword(credentials.password)}
                >
                  Copy password
                </Button>
                {copyStatus && <p role="status">{copyStatus}</p>}
              </div>
            </>
          ) : (
            <>
              <h2 id={confirmationId} className="text-lg font-semibold">
                {isReset ? `Reset the password for ${name}?` : `Deactivate ${name}?`}
              </h2>
              <p id={confirmationId + "-effect"}>
                {isReset
                  ? `The student @${username} cannot use the current password after the reset. Give the new password only to this student.`
                  : `The student @${username} cannot sign in after deactivation. The student’s saved work remains available after reactivation.`}
              </p>
              {editError && (
                <p role="alert" className="text-destructive">
                  {editError}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  ref={cancel}
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={closeConfirmation}
                  disabled={editLoading}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  className="min-h-11"
                  onClick={
                    isReset
                      ? performResetPassword
                      : () => performUpdateStudent({ deactivate: true })
                  }
                  disabled={editLoading}
                >
                  {isReset
                    ? editLoading
                      ? "Resetting…"
                      : "Reset Password"
                    : editLoading
                      ? "Deactivating…"
                      : "Deactivate Student"}
                </Button>
              </div>
            </>
          )}
        </dialog>
      )}

      {isEditDialogOpen && (
        <DialogShell title={`Edit Student: ${name}`} onClose={() => setIsEditDialogOpen(false)}>
          <div className="space-y-2">
            <Label htmlFor={`display-name-${studentId}`}>Display Name</Label>
            <Input
              id={`display-name-${studentId}`}
              value={editDisplayName}
              onChange={(event) => setEditDisplayName(event.target.value)}
              placeholder={username}
            />
          </div>

          {editError && (
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {editError}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => performUpdateStudent({ displayName: editDisplayName.trim() })}
              disabled={editLoading}
            >
              {editLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogShell>
      )}
    </>
  );
}
