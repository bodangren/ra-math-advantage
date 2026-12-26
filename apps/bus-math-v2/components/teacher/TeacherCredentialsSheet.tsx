"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function useProtectStudentCredentials(active: boolean) {
  useLayoutEffect(() => {
    if (!active) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active]);
}

export interface Credential {
  username: string;
  password: string;
  displayName: string;
}

interface TeacherCredentialsSheetProps {
  students: Credential[];
  onClose: () => void;
  organizationName?: string;
  className?: string;
}

/**
 * Renders a printable credentials sheet for student accounts, showing
 * username and password cards for each student.
 *
 * @param props - Component props.
 * @param props.students - Array of student credential objects.
 * @param props.onClose - Callback when the sheet is closed.
 * @param props.organizationName - Name shown in the header (defaults to app name).
 * @returns A full-screen overlay with printable credential cards.
 */
export function TeacherCredentialsSheet({
  students,
  onClose,
  organizationName = "Business Math",
  className,
}: TeacherCredentialsSheetProps) {
  const label = [
    organizationName,
    className && "Class " + className,
    new Date().toLocaleDateString(),
  ]
    .filter(Boolean)
    .join(" · ");
  const [confirmClose, setConfirmClose] = useState(false);
  const [printError, setPrintError] = useState(false);
  const print = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const keep = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    print.current?.focus();
  }, []);
  useLayoutEffect(() => {
    if (confirmClose) keep.current?.focus();
  }, [confirmClose]);

  /**
   * Opens a new window with self-contained HTML for printing student credentials.
   */
  const handlePrint = () => {
    // Open a fresh window with self-contained HTML so print layout is never
    // constrained by the parent dashboard's DOM nesting or Tailwind classes.
    const win = window.open("", "_blank");
    if (!win) {
      setPrintError(true);
      return;
    }
    setPrintError(false);
    const asText = (value: string) => {
      const span = document.createElement("span");
      span.textContent = value;
      return span.innerHTML;
    };

    const cards = students
      .map(
        (s) => `
        <div class="card">
          <div class="card-header">
            <span class="card-name">${asText(s.displayName)}</span>
            <span class="card-badge">Student Card</span>
          </div>
          <p class="school">${asText(label)}</p>
          <table class="fields">
            <tr><td class="lbl">URL</td><td class="val">${asText(window.location.origin)}</td></tr>
            <tr><td class="lbl">Username</td><td class="val mono">${asText(s.username)}</td></tr>
            <tr><td class="lbl">Password</td><td class="val mono pw">${asText(s.password)}</td></tr>
          </table>
          <p class="card-note">Keep this card safe. Do not share your password.</p>
        </div>`,
      )
      .join("");

    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Student Credentials – ${asText(organizationName)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body   { font-family: system-ui, sans-serif; font-size: 10pt;
             color: #111; background: #fff; padding: 0.4in; }
    h1     { font-size: 16pt; color: #1d4ed8; margin-bottom: 2pt; }
    .sub   { font-size: 8pt; color: #6b7280; margin-bottom: 18pt; }
    .grid  { display: grid; grid-template-columns: 1fr 1fr; gap: 10pt; }
    .card  { border: 1.5pt dashed #d1d5db; border-radius: 5pt;
             padding: 8pt; break-inside: avoid; }
    .card-header { display: flex; justify-content: space-between;
                   align-items: baseline; border-bottom: 1pt solid #e5e7eb;
                   padding-bottom: 5pt; margin-bottom: 6pt; }
    .card-name  { font-size: 11pt; font-weight: 700; }
    .card-badge { font-size: 6.5pt; text-transform: uppercase;
                  letter-spacing: .05em; color: #9ca3af; font-weight: 600; }
    .school { font-size: 8pt; margin-bottom: 5pt; overflow-wrap: anywhere; }
    .fields { width: 100%; border-collapse: collapse; font-size: 8pt; }
    .fields tr + tr td { padding-top: 3pt; }
    .lbl   { color: #6b7280; font-weight: 500; width: 56pt; white-space: nowrap; }
    .val   { font-weight: 600; overflow-wrap: anywhere; }
    .mono  { font-family: 'Courier New', monospace; }
    .pw    { background: #f3f4f6; padding: 1pt 4pt; border-radius: 2pt; }
    .card-note { margin-top: 7pt; font-size: 7pt; color: #9ca3af; font-style: italic; }
    @page  { size: letter; margin: 0.5in; }
  </style>
</head>
<body>
  <h1>${asText(organizationName)}</h1>
  <p class="sub">Student login cards</p>
  <div class="grid">${cards}</div>
</body>
</html>`);

    win.document.close();
    win.focus();
    // Give the browser a tick to parse and render before opening the print dialog.
    win.setTimeout(() => {
      win.print();
      win.close();
    }, 250);
  };

  return (
    <>
      <header className="sticky top-0 space-y-3 border-b bg-background p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Student credentials</h2>
            <p className="text-sm">Print these for your students.</p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              ref={print}
              onClick={handlePrint}
              className="min-h-11"
              disabled={confirmClose}
            >
              <Printer className="size-4" aria-hidden="true" />
              Print
            </Button>
            <Button
              type="button"
              ref={close}
              variant="outline"
              className="min-h-11"
              onClick={() => setConfirmClose(true)}
            >
              Close
            </Button>
          </div>
        </div>
        {printError && <p role="alert">Allow pop-ups to print. Then select Print again.</p>}
        {confirmClose && (
          <div className="space-y-2">
            <p id="confirm-close-credentials" role="alert">
              Close the sheet? You cannot see these passwords again.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                ref={keep}
                className="min-h-11"
                onClick={() => {
                  setConfirmClose(false);
                  close.current?.focus();
                }}
              >
                Keep sheet open
              </Button>
              <Button
                type="button"
                variant="destructive"
                aria-describedby="confirm-close-credentials"
                className="min-h-11"
                onClick={onClose}
              >
                Close sheet
              </Button>
            </div>
          </div>
        )}
      </header>
      <section className="space-y-3 p-4">
        <p className="font-semibold">{label}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {students.map((student) => (
            <article
              key={student.username}
              className="min-w-0 space-y-3 rounded-lg border border-dashed p-4 [overflow-wrap:anywhere]"
            >
              <h3 className="font-semibold">{student.displayName}</h3>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-2 text-sm">
                <dt>Website</dt>
                <dd>{window.location.origin}</dd>
                <dt>Username</dt>
                <dd className="font-mono font-bold">{student.username}</dd>
                <dt>Password</dt>
                <dd className="font-mono font-bold">{student.password}</dd>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
