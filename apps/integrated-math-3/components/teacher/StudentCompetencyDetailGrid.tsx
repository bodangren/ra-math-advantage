"use client";

import { type ReactNode, useState } from "react";
import Link from "next/link";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { WrittenReview } from "@/components/activities/lesson-1-1/WrittenReview";
import { OtherReviewSteps } from "./OtherReviewSteps";
import { teacherReview } from "@/lib/activities/lesson-review";
import type { independentHistory } from "@/convex/lib/independent_history";

import {
  computeCompetencyColor,
  type StudentCompetencyDetail,
  cellBgClass,
} from "@math-platform/teacher-reporting-core";

function checkPath(code: string, form = "entry") {
  return "/teacher/assessments?standard=" + encodeURIComponent(code) + "&form=" + form;
}

interface StudentCompetencyDetailGridProps {
  core?: Record<string, string>;
  detail: StudentCompetencyDetail & Partial<Awaited<ReturnType<typeof independentHistory>>>;
}

/**
 * Renders a table of a single student's recorded scores across all standards.
 *
 * @param {StudentCompetencyDetailGridProps} props - Student competency detail configuration.
 * @returns {JSX.Element} A styled competency detail grid.
 */
export function StudentCompetencyDetailGrid({
  detail,
  core = {},
}: StudentCompetencyDetailGridProps) {
  const { displayName, username, competencies } = detail;

  if (
    !Object.keys(core).length &&
    !competencies.length &&
    !detail.history?.length &&
    !detail.nextCursor
  ) {
    return (
      <div className="rounded-xl border border-border p-8 text-center text-muted-foreground">
        No competency data found for this student.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-lg font-semibold text-foreground">
          {displayName} (@{username})
        </h2>
        <p className="text-sm text-muted-foreground">
          {competencies.length} standard{competencies.length !== 1 ? "s" : ""}
        </p>
        <p className="text-sm text-muted-foreground">
          Check independent work for the full standard before reporting mastery. Older scores can
          include points from several attempts.
        </p>
      </section>

      <IndependentWork
        key={JSON.stringify([detail.studentId, detail.nextCursor])}
        detail={detail}
        core={core}
      >
        {competencies.length > 0 && (
          <div className="rounded-xl border border-border overflow-x-auto">
            <table className="w-full text-xs" aria-label="Student competency detail">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th scope="col" className="text-left px-4 py-3 font-medium text-muted-foreground">
                    Standard
                  </th>
                  <th scope="col" className="text-left px-4 py-3 font-medium text-muted-foreground">
                    Description
                  </th>
                  <th
                    scope="col"
                    className="text-center px-4 py-3 font-medium text-muted-foreground"
                  >
                    Recorded score
                  </th>
                  <th scope="col" className="text-left px-4 py-3 font-medium text-muted-foreground">
                    Unit
                  </th>
                  <th scope="col" className="text-left px-4 py-3 font-medium text-muted-foreground">
                    Primary Lesson
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {competencies.map((comp) => {
                  const code = comp.standardCode.replace(/^HS(?=[AFGNS]-)/, "");
                  return (
                    <tr
                      key={comp.standardId}
                      id={`standard-${comp.standardId}`}
                      tabIndex={-1}
                      className="scroll-mt-24 target:outline-2 target:outline-primary target:-outline-offset-2 hover:bg-muted/10 transition-colors"
                    >
                      <td className="px-4 py-2 font-medium">
                        <div>{comp.standardCode}</div>
                        {Object.hasOwn(core, code) && (
                          <a
                            className="underline"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={"Check standard " + code + " in a new tab"}
                            href={checkPath(code)}
                          >
                            Check standard
                          </a>
                        )}
                        {comp.category && (
                          <div className="text-xs text-muted-foreground font-normal">
                            {comp.category}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-2 text-muted-foreground">
                        {comp.standardDescription}
                      </td>
                      <td
                        className={`text-center px-4 py-2 font-medium tabular-nums ${cellBgClass(computeCompetencyColor(comp.masteryLevel))}`}
                      >
                        {comp.masteryLevel !== null ? `${comp.masteryLevel}%` : "—"}
                      </td>
                      <td className="px-4 py-2">
                        {comp.unitNumber ? `Module ${comp.unitNumber}` : "—"}
                      </td>
                      <td className="px-4 py-2">{comp.lessonTitle || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </IndependentWork>
    </div>
  );
}

function strand(code: string) {
  switch (code.split("-")[0]) {
    case "F":
      return "Functions";
    case "A":
      return "Algebra";
    case "N":
      return "Number and Quantity";
    case "S":
      return "Statistics and Probability";
    case "G":
      return "Geometry";
    default:
      return "Prior grades";
  }
}

function IndependentWork({
  detail,
  core = {},
  children,
}: StudentCompetencyDetailGridProps & { children: ReactNode }) {
  const { history = [], nextCursor, studentId } = detail;
  const [selected, setSelected] = useState("");
  const [standard, setStandard] = useState("");
  if (!detail.history && !Object.keys(core).length) return children;

  const codes = [
    ...new Set([
      ...Object.keys(core),
      ...history.flatMap((entry) => entry.standards.map(({ code }) => code)),
    ]),
  ].sort();
  const choices: string[] = [...new Set(codes.map(strand))].sort();
  const current = choices.includes(selected) ? selected : "";
  const available = codes.filter((code) => !current || strand(code) === current);
  const active = available.includes(standard) ? standard : "";
  const matches = ({ code }: { code: string }) =>
    active ? code === active : !current || strand(code) === current;
  const visible =
    !current && !active ? history : history.filter((entry) => entry.standards.some(matches));
  const dates = visible.map((entry) => new Date(entry.at).toISOString().slice(0, 10)).sort();
  const tasks = (scope: string) =>
    new Set(
      visible
        .filter((entry) =>
          entry.standards.some((link) => link.code === active && link.scope === scope),
        )
        .map((entry) => entry.lesson + "-" + entry.example),
    ).size;
  const evidence = visible
    .flatMap((entry) => {
      const fields = [
        new Date(entry.at).toISOString(),
        entry.lesson,
        entry.example,
        entry.attempt,
        entry.score,
        entry.maxScore,
      ];
      const { review, otherReviews = [], writtenReview } = entry;
      const checks = review
        ? [review, ...otherReviews]
        : writtenReview?.check
          ? [writtenReview.partId, ...(writtenReview.otherChecks ?? []).map(({ partId }) => partId)]
          : [];
      const extra =
        entry.score < entry.maxScore &&
        checks.length &&
        checks.every((id) => /^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(id))
          ? [checks.join(",")]
          : [];
      return entry.standards
        .filter(matches)
        .map(({ code, scope, plus }) =>
          [...fields, code, scope, plus ? 1 : 0, ...extra].join("\t"),
        );
    })
    .join("\n");

  const path = "/teacher/students/" + encodeURIComponent(studentId) + "/competency";
  const practice = (
    <section className="space-y-3" aria-labelledby="independent-work">
      <h3 id="independent-work" className="text-lg font-semibold">
        Independent practice by strand
      </h3>
      <p className="text-sm text-muted-foreground">
        This page shows linked Independent tasks from up to 40 submissions, newest first. Dates use
        Coordinated Universal Time (UTC). The (+) mark identifies additional mathematics. Older
        records may lack information about help. Check written explanations separately.
      </p>
      <p className="text-sm text-muted-foreground">
        A direct skill link shows which standard the skill addresses. A component link covers part
        of a standard. Neither link confirms lesson coverage or mastery of the full standard.
      </p>
      {choices.length > 0 && (
        <label className="block text-sm font-medium">
          Strand on this page
          <select
            className="ml-2 max-w-full rounded-md border border-border bg-background px-2 py-1.5"
            value={current}
            onChange={(e) => {
              setSelected(e.target.value);
              setStandard("");
            }}
          >
            <option value="">All strands</option>
            {choices.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      {available.length > 0 && (
        <label className="block text-sm font-medium">
          Common Core standard
          <select
            className="ml-2 max-w-full rounded-md border border-border bg-background px-2 py-1.5"
            value={active}
            onChange={(e) => setStandard(e.target.value)}
          >
            <option value="">All standards</option>
            {available.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </select>
        </label>
      )}
      {active && (
        <div className="space-y-2 border-l-2 border-primary pl-3 text-sm" aria-live="polite">
          <h4 className="font-semibold">
            {strand(active)} · {active}
          </h4>
          {dates.length ? (
            <>
              <p>
                Work on this page · {dates[0]} to {dates.at(-1)}
              </p>
              <p>
                Direct tasks {tasks("direct")} · Component tasks {tasks("component")} · Repeat
                attempts {visible.filter((entry) => entry.attempt > 1).length}
              </p>
              <p>
                Count each exercise once. A repeat uses the same question. Check a different problem
                before you decide on mastery.
              </p>
            </>
          ) : (
            <p>Missing work does not show a weakness. Check older work or give a new question.</p>
          )}
          {Object.hasOwn(core, active) ? (
            <>
              <p className="font-medium">{core[active]}</p>
              <p>
                Check the whole standard. Give the return problem after instruction. Use the
                confirmation on another day without help. Each student copy opens in a new tab.
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-3">
                {Object.entries({
                  entry: "Direct entry",
                  return: "Return after help",
                  confirmation: "Independent confirmation",
                }).map(([form, label]) => (
                  <a
                    key={form}
                    href={checkPath(active, form)}
                    className="underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {label}
                  </a>
                ))}
              </div>
            </>
          ) : (
            <p>No IM3 standard check for this code. Review the original course materials.</p>
          )}
        </div>
      )}
      {visible.length === 0 ? (
        <p>No linked Independent work on this page.</p>
      ) : (
        <ol className="divide-y divide-border rounded-xl border border-border">
          {visible.map((entry) => (
            <li
              key={[entry.lesson, entry.example, entry.attempt, entry.at].join("-")}
              className="grid gap-2 p-4 md:grid-cols-[1fr_auto]"
            >
              <div>
                <p className="text-sm text-muted-foreground">
                  <time dateTime={new Date(entry.at).toISOString()}>
                    {new Date(entry.at).toISOString().slice(0, 10)}
                  </time>{" "}
                  · Lesson {entry.lesson} · Example {entry.example} · Attempt {entry.attempt}
                </p>
                {entry.attempt > 1 && (
                  <p className="text-sm">
                    This attempt repeats the same exercise. Check a new problem before you confirm
                    mastery.
                  </p>
                )}
                <p className="font-medium">{entry.skill}</p>
                {entry.standards.filter(matches).map(({ code, scope, plus }) => (
                  <p key={code} className="text-sm">
                    {strand(code)} · {code}
                    {plus ? " (+)" : ""} · {scope === "direct" ? "Direct skill link" : "Component"}
                  </p>
                ))}
                {entry.writtenReview && <WrittenReview task={entry.writtenReview} teacher />}
                {entry.review && (
                  <div className="mt-2 border-l-2 border-primary pl-3 text-sm">
                    <strong>Check for this attempt. </strong>
                    {teacherReview(entry.review)}
                    <OtherReviewSteps steps={entry.otherReviews} />
                  </div>
                )}
              </div>
              <div className="font-semibold tabular-nums">
                {entry.score}/{entry.maxScore}
              </div>
            </li>
          ))}
        </ol>
      )}
      <nav aria-label="Practice history" className="flex gap-4 text-sm">
        <Link className="underline" href={path}>
          Most recent work
        </Link>
        {nextCursor && (
          <Link className="underline" href={path + "?cursor=" + encodeURIComponent(nextCursor)}>
            Older work
          </Link>
        )}
      </nav>
    </section>
  );
  return (
    <>
      {practice}
      {children}
      {evidence && (
        <details className="space-y-2 rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-medium">Export</summary>
          <p className="text-sm text-muted-foreground">
            Copy the filtered practice on this page, including dates and available review check
            codes for missed steps.
          </p>
          <EvidenceRows
            label="Common Core evidence text"
            value={evidence}
            rows={4}
            className="mt-1 block w-full rounded-md border border-border bg-background p-2 font-mono text-sm"
            copy
          />
        </details>
      )}
    </>
  );
}
