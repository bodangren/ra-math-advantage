"use client";

import { type FormEvent, type ChangeEvent, useId, useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  TeacherCredentialsSheet,
  useProtectStudentCredentials,
  type Credential,
} from "./TeacherCredentialsSheet";

interface FormState {
  firstName: string;
  lastName: string;
  displayName: string;
}

const DEFAULT_FORM_STATE: FormState = {
  firstName: "",
  lastName: "",
  displayName: "",
};

export function TeacherCreateStudentDialog({ organizationName }: { organizationName?: string }) {
  const router = useRouter();
  const titleId = useId();
  const descriptionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{
    students: Credential[];
    className?: string;
  } | null>(null);
  const [formState, setFormState] = useState<FormState>(DEFAULT_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useProtectStudentCredentials(isSubmitting || !!credentials);
  const closeDialog = () => {
    if (isSubmitting) return;
    dialog.current?.close();
    setError(null);
    setFormState(DEFAULT_FORM_STATE);
    if (credentials) {
      setCredentials(null);
      router.refresh();
    }
  };

  const handleChange = (field: keyof FormState) => (event: ChangeEvent<HTMLInputElement>) => {
    setFormState((current) => ({ ...current, [field]: event.target.value }));
  };

  /**
   * Submits the form to create a new student account via the API.
   *
   * @param event - The form submission event.
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!formState.firstName.trim() && !formState.displayName.trim()) {
      setError("Enter a first name or a display name.");
      firstFieldRef.current?.focus();
      return;
    }
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/users/create-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload?.error ?? "Unable to create student.");
        return;
      }

      setCredentials({ students: [payload], className: payload.className });
    } catch {
      setError("Unable to create student right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        className="gap-2"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          firstFieldRef.current?.focus();
        }}
      >
        <UserPlus className="size-4" aria-hidden="true" />
        Create Student
      </Button>
      <dialog
        ref={dialog}
        aria-label={credentials ? "Student credentials" : undefined}
        aria-labelledby={credentials ? undefined : titleId}
        aria-describedby={credentials ? undefined : descriptionId}
        onCancel={(event) => {
          event.preventDefault();
          if (!credentials) closeDialog();
        }}
        className={
          "m-auto w-[calc(100%-2rem)] max-h-[94dvh] overflow-auto rounded-lg border bg-background text-foreground shadow-lg backdrop:bg-black/50 " +
          (credentials ? "max-w-4xl" : "max-w-lg p-4 sm:p-6")
        }
      >
        {credentials ? (
          <TeacherCredentialsSheet
            students={credentials.students}
            className={credentials.className}
            organizationName={organizationName}
            onClose={closeDialog}
          />
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <h2 id={titleId} className="text-xl font-semibold tracking-tight text-foreground">
                Create a student account
              </h2>
              <p id={descriptionId} className="text-sm text-muted-foreground">
                Enter the first name or display name. The app shows the password once. Give it only
                to this student.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="student-first-name">First name</Label>
                <Input
                  id="student-first-name"
                  name="firstName"
                  ref={firstFieldRef}
                  value={formState.firstName}
                  onChange={handleChange("firstName")}
                  disabled={isSubmitting}
                  autoComplete="given-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-last-name">Last name</Label>
                <Input
                  id="student-last-name"
                  name="lastName"
                  value={formState.lastName}
                  onChange={handleChange("lastName")}
                  disabled={isSubmitting}
                  autoComplete="family-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="student-display-name">Display name</Label>
              <Input
                id="student-display-name"
                name="displayName"
                value={formState.displayName}
                onChange={handleChange("displayName")}
                disabled={isSubmitting}
                placeholder="Preferred name"
              />
            </div>

            {error ? (
              <Alert variant="destructive" role="alert">
                <AlertTitle>Unable to create student</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={closeDialog} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" aria-busy={isSubmitting} disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create student account"}
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
