import Link from "next/link";

// The shared report pages are outside the AP theme that styles .input-field.
const field =
  "min-h-11 min-w-0 w-full rounded-md border border-muted-foreground bg-card px-3 py-2 text-card-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export type RosterFilter = { course?: string; classId?: string; q?: string };

export function rosterFilter(search?: RosterFilter): RosterFilter {
  const classId = typeof search?.classId === "string" ? search.classId.trim() : "";
  const q = typeof search?.q === "string" ? search.q.trim() : "";
  return { ...(classId && { classId }), ...(q && { q }) };
}

export function rosterHref(href: string, filter: RosterFilter) {
  const params = new URLSearchParams(rosterFilter(filter));
  if (
    filter.course &&
    filter.course !== "im3" &&
    /^\/teacher\/(dashboard|students|gradebook|classes)(?:[?#]|$)/.test(href)
  )
    params.set("course", filter.course);
  if (!params.size) return href;
  const [path, anchor] = href.split("#");
  return path + (path.includes("?") ? "&" : "?") + params.toString() + (anchor ? "#" + anchor : "");
}

export function TeacherRosterFilter({
  classes = [],
  filter,
  page,
  unit,
}: {
  classes: { id: string; name: string }[];
  filter: RosterFilter;
  page: string;
  unit?: string;
}) {
  const unavailable = filter.classId && !classes.some((c) => c.id === filter.classId);
  return (
    <form
      key={JSON.stringify(filter)}
      role="search"
      aria-label="Filter students"
      action={page}
      method="get"
      className="flex flex-wrap items-end gap-x-3 gap-y-2 text-sm print:hidden"
    >
      {filter.course && <input type="hidden" name="course" value={filter.course} />}
      {unit && <input type="hidden" name="unit" value={unit} />}
      <label className="grid min-w-0 flex-1 basis-32 gap-1">
        Class
        <select name="classId" defaultValue={filter.classId ?? ""} className={field}>
          <option value="">All classes</option>
          {unavailable && (
            <option value={filter.classId} disabled>
              Unavailable class
            </option>
          )}
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid min-w-0 flex-1 basis-40 gap-1">
        Student name or username
        <input className={field} type="search" name="q" defaultValue={filter.q ?? ""} />
      </label>
      <button
        type="submit"
        className="min-h-11 rounded-md bg-primary px-4 font-medium text-primary-foreground"
      >
        Apply
      </button>
      {(filter.classId || filter.q) && (
        <Link
          className="inline-flex min-h-11 items-center underline"
          href={rosterHref(unit ? page + "?unit=" + encodeURIComponent(unit) : page, {
            course: filter.course,
          })}
        >
          Clear filters
        </Link>
      )}
      {unavailable && (
        <p role="alert" className="w-full">
          This class is unavailable. Select another class.
        </p>
      )}
    </form>
  );
}
