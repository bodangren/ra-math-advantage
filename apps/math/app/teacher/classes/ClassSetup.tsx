"use client";
import { coursePath } from "@/lib/courses/paths";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { getCourse } from "@/lib/courses/registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_ALIAS_FILE_BYTES } from "@/lib/roster/csv-contract";

type Membership = {
  studentId: string;
  enrollmentId: string;
  username: string;
  displayName: string;
  deactivated: boolean;
  status: "active" | "withdrawn";
};
type Section = { classId: string; className: string; courseKey?: string };
export function ClassSetup({
  activeCourses,
  initial,
  initialClassId,
  initialCourse,
}: {
  activeCourses: string[];
  initial: Section[];
  initialClassId: string;
  initialCourse?: string;
}) {
  const [roster, setRoster] = useState<Membership[] | null>(null);
  const [sections, setSections] = useState(initial);
  const [classId, setClassId] = useState(initialClassId);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [access, setAccess] = useState<{ username: string; password: string }[] | null>(null);
  const [code, setCode] = useState<{ classId: string; value: string } | null>(null);
  const accessHeading = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const failure = useRef<HTMLParagraphElement>(null);
  const status = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (pending || access || !returnFocus.current) return;
    const control = returnFocus.current;
    returnFocus.current = null;
    (failure.current ?? (control.isConnected ? control : status.current))?.focus();
  }, [pending, access, error]);

  // Focus the one-time details and protect them from navigation before the first paint.
  useLayoutEffect(() => {
    if (!access) return;
    accessHeading.current?.focus();
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // A link in the app does not cause a beforeunload event.
    const leave = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a[href]") &&
        !window.confirm("Leave this page? You cannot see these passwords again.")
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", leave, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", leave, true);
    };
  }, [access]);
  const selected = sections.find((s) => s.classId === classId);
  useEffect(() => {
    if (!classId) return;
    const url = new URL(window.location.href);
    url.searchParams.set("classId", classId);
    if (selected?.courseKey && selected.courseKey !== "im3")
      url.searchParams.set("course", selected.courseKey);
    else url.searchParams.delete("course");
    if (url.href !== window.location.href) window.history.replaceState(null, "", url);
  }, [classId, selected?.courseKey]);

  async function submit(
    event: FormEvent<HTMLFormElement>,
    action:
      | "create"
      | "teacher"
      | "account"
      | "add"
      | "bulk"
      | "roster"
      | "enrollment"
      | "update"
      | "code"
      | "close",
    student?: Membership,
    deactivate?: boolean,
  ) {
    event.preventDefault();
    const classAction = !["create", "teacher", "update"].includes(action);
    if (pending || access || (classAction && !selected)) return;
    const form = event.currentTarget;
    const fields: Record<string, FormDataEntryValue | boolean> = Object.fromEntries(
      new FormData(form),
    );
    if (
      action === "close" &&
      !window.confirm(
        `Close ${selected?.className}? You cannot open it again. Students can read their saved work but cannot submit new work. You can reset a student's password only after you add the student to another class.`,
      )
    )
      return;
    if (action === "code") {
      fields.courseKey = selected?.courseKey ?? "im3";
      fields.renew = code?.classId === classId;
    }
    if (action === "update" && student) {
      if (
        deactivate &&
        !window.confirm(
          `Deactivate ${student.username}? The student cannot sign in until you activate the account again. This keeps the saved work.`,
        )
      )
        return;
      fields.studentId = student.studentId;
      if (deactivate !== undefined) fields.deactivate = deactivate;
    }
    if (action === "roster" || action === "enrollment") {
      fields.courseKey = selected?.courseKey ?? "im3";
      if (action === "enrollment") {
        if (!student) return;
        if (
          student.status === "active" &&
          !window.confirm(
            `Withdraw ${student.username} from ${selected?.className}? This keeps the account and saved work.`,
          )
        )
          return;
        fields.studentId = student.studentId;
        fields.enrollmentId = student.enrollmentId;
        fields.status = student.status === "active" ? "withdrawn" : "active";
      }
    }
    // The fieldset is disabled while saving and while sign-in details are visible.
    // After a closure the old button can belong to a different class.
    returnFocus.current =
      action === "close" ? status.current : form.querySelector('button[type="submit"]');
    setError("");
    setMessage("");
    setPending(true);
    try {
      if (action === "bulk") {
        const file = form.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0];
        const pasted = String(fields.roster).trim();
        if ((file && pasted) || (!file && !pasted)) {
          setError("Paste aliases or select a CSV file. Use only one input.");
          return;
        }
        if (file && file.size > MAX_ALIAS_FILE_BYTES) {
          setError("Select a CSV file of 8 KB or less.");
          return;
        }
        fields.courseKey = selected?.courseKey ?? "im3";
        fields.format = file ? "csv" : "lines";
        fields.roster = file ? await file.text() : pasted;
      }
      const response = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...(classAction ? { classId } : {}), ...fields }),
      });
      if (!response.ok) setRoster(null);
      if (response.status === 401) {
        setError("Sign in again to manage classes.");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Check the class and try again.");
        return;
      }
      if (action === "roster") {
        setRoster(data.students);
        return;
      }
      if (action === "code") {
        setCode({ classId, value: data.code });
        return;
      }
      if (action === "update" && student) {
        const changed =
          deactivate === undefined
            ? { ...student, displayName: String(fields.displayName).trim() }
            : { ...student, deactivated: deactivate };
        setRoster(
          (rows) =>
            rows?.map((row) => (row.studentId === student.studentId ? changed : row)) ?? null,
        );
        setMessage(
          deactivate === undefined
            ? `Saved the name of ${student.username}.`
            : `${deactivate ? "Deactivated" : "Activated"} the account of ${student.username}.`,
        );
        return;
      }
      if (action === "close") {
        const open = sections.filter((s) => s.classId !== classId);
        setRoster(null);
        setSections(open);
        setClassId(open[0]?.classId ?? "");
        setMessage(`Closed ${selected?.className}.`);
        return;
      }
      if (action === "enrollment" && student) {
        const status = student.status === "active" ? "withdrawn" : "active";
        setRoster(
          (rows) =>
            rows?.map((row) =>
              row.enrollmentId === student.enrollmentId ? { ...row, status } : row,
            ) ?? null,
        );
        setMessage(
          status === "withdrawn"
            ? `Withdrew ${student.username} from ${selected?.className}.`
            : `Reactivated ${student.username} in ${selected?.className}.`,
        );
        return;
      }
      setRoster(null);
      if (action === "create") {
        const className = String(fields.name).trim();
        setSections((list) => [
          { classId: data.classId, className, courseKey: String(fields.courseKey) },
          ...list,
        ]);
        setClassId(data.classId);
        setMessage("Created " + className + ".");
      } else if (action === "bulk") {
        setMessage(
          "Added " + data.students.length + " student accounts to " + selected?.className + ".",
        );
        setAccess(data.students);
      } else if (action === "teacher") {
        setMessage(`Created the teacher account ${data.username}.`);
        setAccess([data]);
      } else {
        setMessage(
          "Added " +
            (data.username ?? String(fields.username).trim()) +
            " to " +
            selected?.className +
            ".",
        );
        if (action === "account") setAccess([data]);
      }
      form.reset();
    } catch {
      setRoster(null);
      setError("Could not confirm the change. Check the class before trying again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="space-y-6">
      <fieldset disabled={pending || !!access} className="min-w-0 space-y-6">
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => submit(event, "create")}
        >
          <label className="min-w-0 flex-1 basis-56 font-medium">
            Class name
            <Input required maxLength={80} name="name" className="mt-1" />
          </label>
          <label className="min-w-0 flex-1 basis-48 font-medium">
            Course
            <select
              name="courseKey"
              defaultValue={initialCourse}
              required
              className="mt-1 block w-full rounded-md border bg-card p-2"
            >
              {activeCourses.map((key) => (
                <option key={key} value={key}>
                  {getCourse(key).title}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0 flex-1 basis-36 font-medium">
            Academic year
            <Input
              required
              name="academicYear"
              maxLength={9}
              placeholder="2026-2027"
              className="mt-1"
            />
          </label>
          {!activeCourses.length && <p>No course is active.</p>}
          <Button variant="outline" type="submit" disabled={!activeCourses.length}>
            Create class
          </Button>
        </form>
        {sections.length > 0 && (
          <div className="flex flex-wrap items-end justify-between gap-4 border-t pt-6">
            <label className="min-w-0 flex-1 basis-56 font-medium">
              Class
              <select
                className="mt-1 block w-full max-w-sm rounded-md border bg-card p-2"
                value={classId}
                onChange={(event) => {
                  setClassId(event.target.value);
                  setRoster(null);
                  setError("");
                  setMessage("");
                }}
              >
                {!selected && (
                  <option value="" disabled>
                    Choose an active class
                  </option>
                )}
                {sections.map((s) => (
                  <option key={s.classId} value={s.classId}>
                    {s.className}
                  </option>
                ))}
              </select>
            </label>
            {selected?.courseKey &&
              activeCourses.includes(selected.courseKey) &&
              !access &&
              !pending && (
                <Link
                  className="py-2 font-semibold underline"
                  href={coursePath(
                    "teacher",
                    selected.courseKey,
                    `lessons?classId=${encodeURIComponent(classId)}`,
                  )}
                >
                  Assign lessons
                </Link>
              )}
            {selected &&
              activeCourses.includes(selected.courseKey ?? "im3") &&
              !access &&
              !pending && (
                <Link
                  className="py-2 font-semibold underline"
                  href={coursePath(
                    "teacher",
                    selected.courseKey ?? "im3",
                    `class-start?classId=${encodeURIComponent(classId)}`,
                  )}
                >
                  Class start
                </Link>
              )}
          </div>
        )}
        {sections.length > 0 && !selected && (
          <p role="alert">This class is unavailable. Select an active class.</p>
        )}
        {selected && (
          <>
            {activeCourses.includes(selected.courseKey ?? "im3") && (
              <section className="space-y-3" aria-label="Class enrollment">
                <form onSubmit={(event) => submit(event, "roster")}>
                  <Button type="submit" variant="outline">
                    {roster ? "Refresh class list" : "Manage enrollment"}
                  </Button>
                </form>
                {roster && (
                  <>
                    <h2 className="font-display text-2xl font-semibold">
                      Enrollment in {selected.className}
                    </h2>
                    <p>
                      Withdrawal removes access through this class. The student keeps their account
                      and saved work.
                    </p>
                    {!roster.length && <p>No active or withdrawn students are available.</p>}
                    <ul className="divide-y">
                      {roster.map((student) => (
                        <li
                          key={student.enrollmentId}
                          className="flex flex-wrap items-center justify-between gap-2 py-2"
                        >
                          <span className="[overflow-wrap:anywhere]">
                            {student.displayName} ({student.username}) ·{" "}
                            {student.status === "active" ? "Active" : "Withdrawn"}
                            {student.deactivated && " · Account deactivated"}
                          </span>
                          {!student.deactivated && (
                            <form onSubmit={(event) => submit(event, "enrollment", student)}>
                              <Button
                                type="submit"
                                variant="outline"
                                className="min-h-11"
                                aria-label={`${student.status === "active" ? "Withdraw" : "Reactivate"} ${student.username}`}
                              >
                                {student.status === "active" ? "Withdraw" : "Reactivate"}
                              </Button>
                            </form>
                          )}
                          {student.status === "active" && (
                            <details className="basis-full">
                              <summary className="cursor-pointer py-2 underline">
                                Edit account of {student.username}
                              </summary>
                              <div className="flex flex-wrap items-end gap-3 pb-3">
                                <form
                                  className="flex min-w-0 flex-wrap items-end gap-3"
                                  onSubmit={(event) => submit(event, "update", student)}
                                >
                                  <label className="min-w-0">
                                    Name
                                    <Input
                                      required
                                      name="displayName"
                                      maxLength={50}
                                      defaultValue={student.displayName}
                                      className="mt-1 min-h-11"
                                    />
                                  </label>
                                  <Button type="submit" variant="outline" className="min-h-11">
                                    Save name
                                  </Button>
                                </form>
                                <form
                                  onSubmit={(event) =>
                                    submit(event, "update", student, !student.deactivated)
                                  }
                                >
                                  <Button type="submit" variant="outline" className="min-h-11">
                                    {student.deactivated
                                      ? "Activate account"
                                      : "Deactivate account"}
                                  </Button>
                                </form>
                              </div>
                            </details>
                          )}
                        </li>
                      ))}
                    </ul>
                    <form onSubmit={(event) => submit(event, "close")}>
                      <Button type="submit" variant="outline" className="min-h-11">
                        Close class
                      </Button>
                    </form>
                  </>
                )}
              </section>
            )}
            <h2 className="font-display text-2xl font-semibold">Add students</h2>
            <div className="grid gap-4 sm:grid-cols-2" key={classId}>
              <form
                onSubmit={(event) => submit(event, "account")}
                className="card-workbook min-w-0 space-y-4 p-5"
              >
                <h3 className="text-lg font-semibold">New student</h3>
                <label className="block">
                  Student name
                  <Input required name="displayName" maxLength={50} className="mt-1" />
                </label>
                <label className="block">
                  New username
                  <Input
                    required
                    name="username"
                    autoCapitalize="none"
                    autoComplete="off"
                    maxLength={24}
                    pattern="[a-z0-9]+(_[a-z0-9]+)*"
                    aria-describedby="username-format"
                    className="mt-1"
                  />
                </label>
                <p id="username-format" className="text-sm">
                  Use up to 24 lowercase letters or numbers. You can separate words with an
                  underscore.
                </p>
                <Button type="submit">Create account</Button>
              </form>
              <div className="card-workbook min-w-0 space-y-4 p-5">
                <h3 className="text-lg font-semibold">Existing student</h3>
                <form onSubmit={(event) => submit(event, "add")} className="space-y-4">
                  <label className="block">
                    Existing username
                    <Input
                      name="username"
                      autoCapitalize="none"
                      autoComplete="off"
                      maxLength={255}
                      required
                      className="mt-1"
                    />
                  </label>
                  <p className="text-sm">
                    Use the username of a student you teach or taught. If you deactivated the
                    account, the account stays deactivated. To restore sign-in, open the class list
                    and select Activate account.
                  </p>
                  <Button variant="outline" type="submit">
                    Add student
                  </Button>
                </form>
                {activeCourses.includes(selected.courseKey ?? "im3") && (
                  <form
                    onSubmit={(event) => submit(event, "code")}
                    className="space-y-3 border-t pt-4"
                  >
                    <p className="text-sm">
                      If another teacher teaches the student, give the student the class join code.
                      If a withdrawn student now has a different teacher, make a new code after
                      withdrawal. The student signs in, opens Settings and enters the code.
                    </p>
                    <p className="text-sm">
                      For other withdrawals, select Reactivate on the class list.
                    </p>
                    {code?.classId === classId && (
                      <p>
                        Class join code: <code className="text-xl font-bold">{code.value}</code>
                      </p>
                    )}
                    <Button variant="outline" type="submit">
                      {code?.classId === classId ? "Make a new code" : "Show class join code"}
                    </Button>
                    {code?.classId === classId && (
                      <p className="text-sm">A new code stops the old code.</p>
                    )}
                  </form>
                )}
              </div>
            </div>
            {activeCourses.includes(selected.courseKey ?? "im3") && (
              <form
                key={"bulk-" + classId}
                onSubmit={(event) => submit(event, "bulk")}
                className="card-workbook space-y-4 p-5"
              >
                <h3 className="text-lg font-semibold">Create student accounts in bulk</h3>
                <p id="alias-help">
                  Use 1 to 100 student codes or aliases. Each alias becomes a username. Use up to 24
                  letters or numbers. You can separate words with an underscore. The app changes
                  letters to lowercase.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-medium" htmlFor="student-aliases">
                      Student aliases
                    </label>
                    <textarea
                      id="student-aliases"
                      name="roster"
                      autoComplete="off"
                      spellCheck={false}
                      rows={4}
                      maxLength={MAX_ALIAS_FILE_BYTES}
                      aria-describedby="alias-help paste-help"
                      className="mt-1 block w-full rounded-md border bg-card p-2"
                    />
                    <p id="paste-help" className="text-sm">
                      Paste one alias per line.
                    </p>
                  </div>
                  <div className="min-w-0">
                    <label className="block font-medium" htmlFor="alias-file">
                      CSV file
                    </label>
                    <Input
                      id="alias-file"
                      type="file"
                      accept=".csv,text/csv"
                      aria-describedby="alias-help file-help"
                      className="mt-1 max-w-full"
                    />
                    <p id="file-help" className="text-sm">
                      Or select a comma-separated values (CSV) file. Use one column with the heading{" "}
                      <code>alias</code>. Enter one alias per row.
                    </p>
                  </div>
                </div>
                <p>
                  Check the selected class before you continue. If an alias is already in use, the
                  app creates no accounts.
                </p>
                <Button type="submit">Create and enroll students</Button>
              </form>
            )}
          </>
        )}
        <details className="border-t pt-4">
          <summary className="cursor-pointer py-2 font-semibold">Add a teacher</summary>
          <form onSubmit={(event) => submit(event, "teacher")} className="max-w-md space-y-4 py-2">
            <p>
              The new teacher works in the same school. Each teacher sees only their own classes,
              students and reports.
            </p>
            <label className="block">
              Teacher name
              <Input required name="displayName" maxLength={50} className="mt-1" />
            </label>
            <label className="block">
              Teacher username
              <Input
                required
                name="username"
                autoCapitalize="none"
                autoComplete="off"
                maxLength={24}
                pattern="[a-z0-9]+(_[a-z0-9]+)*"
                aria-describedby="teacher-username-format"
                className="mt-1"
              />
            </label>
            <p id="teacher-username-format" className="text-sm">
              Use up to 24 lowercase letters or numbers. You can separate words with an underscore.
            </p>
            <Button type="submit" variant="outline">
              Create teacher account
            </Button>
          </form>
        </details>
      </fieldset>
      <div ref={status} role="status" tabIndex={-1} className="scroll-mt-24 break-words">
        {pending ? "Saving…" : message}
      </div>
      {error && (
        <p ref={failure} role="alert" tabIndex={-1} className="scroll-mt-24 font-semibold">
          {error}
        </p>
      )}
      {access && (
        <section className="rounded-lg border bg-card p-5 space-y-3">
          <h2
            ref={accessHeading}
            tabIndex={-1}
            className="scroll-mt-24 font-display text-xl font-semibold"
          >
            Sign-in details
          </h2>
          <p>
            Give each person only their own details. Ask them to change the password in Settings.
            You cannot see these passwords again after you hide them or leave this page. Hide them
            to use the forms again.
          </p>
          <table className="w-full text-left [overflow-wrap:anywhere]">
            <thead>
              <tr>
                <th scope="col">Username</th>
                <th scope="col">Temporary password</th>
              </tr>
            </thead>
            <tbody>
              {access.map(({ username, password }) => (
                <tr key={username} className="border-t">
                  <th scope="row" className="py-2">
                    {username}
                  </th>
                  <td>
                    <code>{password}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            type="button"
            variant="outline"
            className="mr-3"
            onClick={() =>
              navigator.clipboard
                .writeText(access.map((row) => `${row.username}\t${row.password}`).join("\n"))
                .then(
                  () => setMessage("Copied the sign-in details."),
                  () => setError("Could not copy the sign-in details. Write them down."),
                )
            }
          >
            Copy
          </Button>
          <Button type="button" onClick={() => setAccess(null)}>
            {access.length === 1 ? "Hide password" : "Hide passwords"}
          </Button>
        </section>
      )}
    </div>
  );
}
