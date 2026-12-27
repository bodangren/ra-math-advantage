"use client";
import { coursePath } from "@/lib/courses/paths";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { getCourse } from "@/lib/courses/registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
  const [sections, setSections] = useState(initial);
  const [classId, setClassId] = useState(initialClassId);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [access, setAccess] = useState<{ username: string; password: string } | null>(null);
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

  async function submit(event: FormEvent<HTMLFormElement>, action: "create" | "account" | "add") {
    event.preventDefault();
    if (pending || access || (action !== "create" && !selected)) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setError("");
    setMessage("");
    setPending(true);
    try {
      const response = await fetch("/api/teacher/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...(action === "create" ? {} : { classId }), ...fields }),
      });
      if (response.status === 401) {
        setError("Sign in again to manage classes.");
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Check the class and try again.");
        return;
      }
      if (action === "create") {
        const className = String(fields.name).trim();
        setSections((list) => [
          { classId: data.classId, className, courseKey: String(fields.courseKey) },
          ...list,
        ]);
        setClassId(data.classId);
        setMessage("Created " + className + ".");
      } else {
        setMessage(
          "Added " +
            (data.username ?? String(fields.username).trim()) +
            " to " +
            selected?.className +
            ".",
        );
        if (action === "account") setAccess(data);
      }
      form.reset();
    } catch {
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
          </div>
        )}
        {sections.length > 0 && !selected && (
          <p role="alert">This class is unavailable. Select an active class.</p>
        )}
        {selected && (
          <>
            <h2 className="font-display text-2xl font-semibold">Add students</h2>
            <div className="grid gap-4 sm:grid-cols-2" key={classId}>
              <form
                onSubmit={(event) => submit(event, "account")}
                className="card-workbook min-w-0 space-y-4 p-5"
              >
                <h3 className="text-lg font-semibold">New student</h3>
                <label className="block">
                  Student name
                  <Input required name="displayName" maxLength={80} className="mt-1" />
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
              <form
                onSubmit={(event) => submit(event, "add")}
                className="card-workbook min-w-0 space-y-4 p-5"
              >
                <h3 className="text-lg font-semibold">Existing student</h3>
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
                <p className="text-sm">Use the username of a student you already teach.</p>
                <Button variant="outline" type="submit">
                  Add student
                </Button>
              </form>
            </div>
          </>
        )}
      </fieldset>
      <div role="status" className="break-words">
        {pending ? "Saving…" : message}
      </div>
      {error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
      {access && (
        <section className="rounded-lg border bg-card p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold">Sign-in details</h2>
          <p>
            Give these details privately to the student. Ask the student to change the password in
            Settings. You can see this password only once.
          </p>
          <p>
            Username <strong>{access.username}</strong>
          </p>
          <p>
            Temporary password <code>{access.password}</code>
          </p>
          <Button type="button" onClick={() => setAccess(null)}>
            Hide password
          </Button>
        </section>
      )}
    </div>
  );
}
