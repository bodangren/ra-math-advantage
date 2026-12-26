"use client";

import { useId, useRef, useState } from "react";
import { Users, AlertCircle } from "lucide-react";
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
import { buildUsernamePreview } from "@/lib/teacher/student-usernames";

interface StudentImport {
  firstName: string;
  lastName: string;
  username: string;
}

function withUsernames(rows: StudentImport[]) {
  const usernames = buildUsernamePreview(rows);
  return rows.map((row, i) => ({ ...row, username: usernames[i] }));
}

type Step = "input" | "review" | "submitting";

export function TeacherBulkImportDialog({ organizationName }: { organizationName?: string }) {
  const router = useRouter();
  const titleId = useId();
  const descriptionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const firstFieldRef = useRef<HTMLTextAreaElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{
    students: Credential[];
    className?: string;
  } | null>(null);
  const [step, setStep] = useState<Step>("input");
  const [inputText, setInputText] = useState("");
  const [students, setStudents] = useState<StudentImport[]>([]);
  const isSubmitting = step === "submitting";

  useProtectStudentCredentials(isSubmitting || !!credentials);
  const closeDialog = () => {
    if (isSubmitting) return;
    dialog.current?.close();
    setError(null);
    setStep("input");
    setInputText("");
    setStudents([]);
    if (credentials) {
      setCredentials(null);
      router.refresh();
    }
  };

  const handleParse = () => {
    const lines = inputText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length > 100) {
      setError("Enter up to 100 names at a time.");
      return;
    }
    const parsed = lines.map((line) => {
      // Try comma first, then space
      let parts = line.split(",").map((p) => p.trim());
      if (parts.length < 2) {
        parts = line.split(/\s+/).map((p) => p.trim());
      }

      const firstName = parts[0] || "";
      const lastName = parts.slice(1).join(" ") || "";

      return {
        firstName,
        lastName,
        username: "",
      };
    });

    if (parsed.length === 0 || parsed.some((student) => !student.firstName)) {
      setError("Enter a first name for each student.");
      return;
    }

    setStudents(withUsernames(parsed));
    setStep("review");
    setError(null);
  };

  /**
   * Submits the parsed student list to the bulk-create API endpoint.
   */
  const handleSubmit = async () => {
    setError(null);
    if (step !== "review" || !students.length) return;
    setStep("submitting");

    try {
      const response = await fetch("/api/users/bulk-create-students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students }),
      });

      const payload = await response.json();

      if (!response.ok) {
        setError(payload?.error ?? "Unable to create students.");
        setStep("review");
        return;
      }

      setCredentials(payload);
      setStep("input");
    } catch {
      setError("Unable to connect to the server. Please try again.");
      setStep("review");
    }
  };

  const removeStudent = (index: number) => {
    const remaining = students.filter((_, i) => i !== index);
    setStudents(remaining);
    setInputText(
      inputText
        .split("\n")
        .filter((line) => line.trim())
        .filter((_, i) => i !== index)
        .join("\n"),
    );
    setError(null);
    if (!remaining.length) setStep("input");
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="gap-2"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          firstFieldRef.current?.focus();
        }}
      >
        <Users className="size-4" aria-hidden="true" />
        Bulk Import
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
          (credentials ? "max-w-4xl" : "max-w-2xl p-4 sm:p-6")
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
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 id={titleId} className="text-xl font-semibold tracking-tight text-foreground">
                Bulk Import Students
              </h2>
              <p id={descriptionId} className="text-sm text-muted-foreground">
                {step === "input" &&
                  "Paste student names, one per line. Start with the first name. Enter up to 100 students."}
                {step === "review" &&
                  "Check the usernames. The app adds a number if a username is taken."}
                {step === "submitting" && "Creating student accounts…"}
              </p>
            </div>

            {step === "input" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="import-textarea">Student Names</Label>
                  <textarea
                    id="import-textarea"
                    ref={firstFieldRef}
                    className="flex min-h-[200px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Ada Lovelace&#10;Charles Babbage&#10;Grace Hopper"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                </div>
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={closeDialog}>
                    Cancel
                  </Button>
                  <Button onClick={handleParse} disabled={!inputText.trim()}>
                    Next: Review
                  </Button>
                </div>
              </div>
            )}

            {step === "review" && (
              <div className="space-y-4">
                <ol className="max-h-[45dvh] overflow-y-auto divide-y rounded-md border">
                  {students.map((student, index) => {
                    const name = (student.firstName + " " + student.lastName).trim();
                    return (
                      <li
                        key={index}
                        className="grid items-center gap-2 p-3 sm:grid-cols-[1fr_1fr_auto]"
                      >
                        <span className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">
                          {name}
                        </span>
                        <Input
                          aria-label={`Username for ${name} (row ${index + 1})`}
                          className="min-h-11 min-w-0 border border-input font-mono"
                          value={student.username}
                          autoComplete="off"
                          onChange={(e) => {
                            const username = e.target.value;
                            setStudents((rows) =>
                              rows.map((row, i) => (i === index ? { ...row, username } : row)),
                            );
                          }}
                          onBlur={() => setStudents(withUsernames)}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="min-h-11"
                          aria-label={`Remove row ${index + 1} for ${name}`}
                          onClick={() => removeStudent(index)}
                        >
                          Remove row
                        </Button>
                      </li>
                    );
                  })}
                </ol>
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertTitle>Creation Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setStep("input")} disabled={isSubmitting}>
                    Back
                  </Button>
                  <Button onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : `Create ${students.length} Accounts`}
                  </Button>
                </div>
              </div>
            )}

            {step === "submitting" && (
              <div
                role="status"
                className="py-12 flex flex-col items-center justify-center space-y-4"
              >
                <div className="size-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                <p className="text-sm text-muted-foreground animate-pulse">
                  Wait for the credentials sheet.
                </p>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
