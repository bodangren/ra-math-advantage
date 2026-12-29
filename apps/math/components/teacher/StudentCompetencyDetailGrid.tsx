"use client";
import { outcomeText } from "@/lib/practice/outcome";
import { coursePath } from "@/lib/courses/paths";
import { strand, strands } from "@/lib/courses/ccss";

import { formatSchoolDate, formatSchoolTime } from "@math-platform/app-shell/components";
import { useState } from "react";
import Link from "next/link";
import { rosterHref, type RosterFilter } from "./TeacherRosterFilter";
import { EvidenceRows, useFormReady } from "@math-platform/lesson-renderer/components";
import { CurriculumReviewDownload } from "./CurriculumReviewDownload";
import { StepProgress } from "@/components/activities/lesson-1-1/StepProgress";
import { WrittenReview } from "@/components/activities/lesson-1-1/WrittenReview";
import { OtherReviewSteps } from "./OtherReviewSteps";
import { teacherReview } from "@/lib/activities/lesson-review";
import type { independentHistory } from "@/convex/lib/independent_history";

import type { StudentCompetencyDetail } from "@math-platform/teacher-reporting-core";

function checkPath(code: string, form = "entry") {
  return "/teacher/assessments?standard=" + encodeURIComponent(code) + "&form=" + form;
}

interface StudentCompetencyDetailGridProps {
  filter?: RosterFilter & { strand?: string; standard?: string };
  cursor?: string;
  core?: Record<string, string>;
  reviewLinks?: Record<string, string>;
  earlierReviews?: Record<string, { title: string; href: string }[]>;
  detail: StudentCompetencyDetail & Partial<Awaited<ReturnType<typeof independentHistory>>>;
}

function Standards({
  rows,
  core,
  reviewLinks,
  scored,
}: {
  rows: StudentCompetencyDetail["competencies"];
  core: Record<string, string>;
  reviewLinks: Record<string, string>;
  scored: boolean;
}) {
  return (
    <table
      className="w-full text-sm [overflow-wrap:anywhere]"
      aria-label={scored ? "Student competency detail" : "Standards without results"}
    >
      <thead>
        <tr>
          <th scope="col" className="p-2 text-left">
            Standard
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((comp) => {
          const code = comp.standardCode.replace(/^HS(?=[AFGNS]-)/, "");
          const href = Object.hasOwn(reviewLinks, comp.standardCode)
            ? reviewLinks[comp.standardCode]
            : Object.hasOwn(core, code)
              ? checkPath(code)
              : undefined;
          return (
            <tr
              key={comp.standardId}
              id={"standard-" + comp.standardId}
              tabIndex={-1}
              className="scroll-mt-24 target:outline-2 target:outline-primary target:-outline-offset-2"
            >
              <th scope="row" className="p-2 text-left font-normal">
                <div className="font-semibold">{comp.standardCode}</div>
                {comp.category && <p className="text-muted-foreground">{comp.category}</p>}
                <p>{comp.standardDescription}</p>
                {comp.unitNumber && <p>Module {comp.unitNumber}</p>}
                {comp.lessonTitle && <p>{comp.lessonTitle}</p>}
                {href && (
                  <a
                    className="underline"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={"Check standard " + code + " in a new tab"}
                    href={href}
                  >
                    Check standard
                  </a>
                )}
              </th>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function StudentCompetencyDetailGrid({
  detail,
  core = {},
  reviewLinks = {},
  earlierReviews,
  filter = {},
  cursor,
}: StudentCompetencyDetailGridProps) {
  const { username, competencies } = detail;
  const scored = competencies.filter((c) => c.masteryLevel !== null);
  const remaining = competencies.filter((c) => c.masteryLevel === null);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">@{username}</p>
      {scored.length ? (
        <>
          <p className="text-sm">
            {competencies.length} standard{competencies.length !== 1 ? "s" : ""}
          </p>
          <p className="text-sm text-muted-foreground">
            Check independent work for the full standard before reporting mastery.
          </p>
          <Standards rows={scored} core={core} reviewLinks={reviewLinks} scored />
        </>
      ) : (
        <p>
          No separate standard results yet.{" "}
          <Link
            className="mr-3 inline-flex min-h-11 items-center underline"
            href={rosterHref(
              `/teacher/students?id=${encodeURIComponent(detail.studentId)}#objectives`,
              filter,
            )}
          >
            Objectives
          </Link>
          <Link className="underline" href={rosterHref("/teacher/gradebook", filter)}>
            Lesson progress
          </Link>
        </p>
      )}
      {remaining.length > 0 && (
        <details className="rounded-xl border border-border p-3">
          <summary className="cursor-pointer font-medium">
            Standards without results ({remaining.length})
          </summary>
          <Standards rows={remaining} core={core} reviewLinks={reviewLinks} scored={false} />
        </details>
      )}
      <StepProgress steps={detail.stepProgress} />
      <IndependentWork
        key={JSON.stringify([
          detail.studentId,
          filter.classId,
          cursor,
          detail.nextCursor,
          filter.strand,
          filter.standard,
        ])}
        detail={detail}
        core={core}
        earlierReviews={earlierReviews}
        filter={filter}
        cursor={cursor}
      />
    </div>
  );
}

function IndependentWork({
  detail,
  core = {},
  earlierReviews = {},
  filter = {},
  cursor,
}: StudentCompetencyDetailGridProps) {
  const { history = [], nextCursor, studentId } = detail;
  const ready = useFormReady();
  const [current, setSelected] = useState(
    filter.strand &&
      Object.values(strands).includes(filter.strand) &&
      (!filter.standard || strand(filter.standard) === filter.strand)
      ? filter.strand
      : "",
  );
  const [active, setStandard] = useState(filter.standard ?? "");
  const earlier = Object.hasOwn(earlierReviews, active) ? earlierReviews[active] : [];
  if (!history.length && !Object.keys(core).length && !cursor && !nextCursor) return null;

  const codes = [
    ...new Set([
      ...Object.keys(core),
      ...history.flatMap((entry) => entry.standards.map(({ code }) => code)),
      ...(active ? [active] : []),
    ]),
  ].sort();
  const choices = [...new Set([...codes.map(strand), current].filter(Boolean))].sort();
  const available = codes.filter((code) => !current || strand(code) === current);
  const matches = ({ code }: { code: string }) =>
    active ? code === active : !current || strand(code) === current;
  const visible =
    !current && !active ? history : history.filter((entry) => entry.standards.some(matches));
  const dates = visible.map((entry) => entry.at).sort((a, b) => a - b);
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
      if (entry.changedSkill) return [];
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
          ? (entry.missedParts ?? [
              writtenReview.partId,
              ...(writtenReview.otherChecks ?? []).map(({ partId }) => partId),
            ])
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

  const path = coursePath("teacher", "im3", `students/${encodeURIComponent(studentId)}/competency`);
  function historyHref(next?: string) {
    const params = new URLSearchParams();
    if (next) params.set("cursor", next);
    if (current) params.set("strand", current);
    if (active) params.set("standard", active);
    return rosterHref(path + (params.size ? "?" + params : ""), filter);
  }
  const practice = (
    <section className="space-y-3" aria-labelledby="independent-work">
      <h3 id="independent-work" className="text-lg font-semibold">
        Independent practice by strand
      </h3>
      {history.length > 0 && (
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer">How to read the practice record</summary>
          <p>
            This page shows tasks from up to 40 submissions, newest first. The (+) mark identifies
            additional mathematics. Older records may lack information about help. Check written
            explanations separately.
          </p>
          <p>
            A direct link identifies the standard for the skill. A component link covers part of a
            standard. Neither link confirms lesson coverage or mastery of the full standard.
          </p>
        </details>
      )}
      {choices.length > 0 && (
        <label className="block text-sm font-medium">
          Strand on this page
          <select
            disabled={!ready}
            className="mt-1 block max-w-full rounded-md border border-border bg-background px-2 py-1.5"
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
            disabled={!ready}
            className="mt-1 block max-w-full rounded-md border border-border bg-background px-2 py-1.5"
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
                Work on this page · {formatSchoolDate(dates[0])} to{" "}
                {formatSchoolDate(dates[dates.length - 1])}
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
          ) : earlier.length ? (
            <>
              <p>
                No IM3 standard check for this code. Each link opens a private teacher review in a
                new tab. An earlier check does not confirm mastery of the whole standard.
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-3">
                {earlier.map(({ title, href }) => (
                  <a
                    key={href}
                    href={href}
                    className="underline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Earlier check · {title}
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
        history.length ? (
          <p>No linked Independent work on this page.</p>
        ) : null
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
                    {formatSchoolTime(entry.at)}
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
                {!entry.standards.length ? (
                  <p className="text-sm">
                    No current standard link. Review this exercise separately.
                  </p>
                ) : entry.changedSkill ? (
                  <p className="text-sm">
                    The earlier report uses a different skill. The export omits this exercise.
                  </p>
                ) : null}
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
              <div className="font-semibold">
                Result · {outcomeText(entry.score, entry.maxScore)}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
  return (
    <>
      {history.length
        ? practice
        : Object.keys(core).length > 0 && (
            <details className="rounded-xl border border-border p-3">
              <summary className="cursor-pointer font-medium">Check a standard</summary>
              {practice}
            </details>
          )}
      {!history.length && (cursor || nextCursor) && <p>No linked Independent work on this page.</p>}
      {(history.length > 0 || cursor || nextCursor) && (
        <nav aria-label="Practice history" className="flex flex-wrap gap-4 text-sm">
          <Link className="underline" href={historyHref()}>
            Most recent work
          </Link>
          {nextCursor && (
            <Link className="underline" href={historyHref(nextCursor)}>
              Older work
            </Link>
          )}
        </nav>
      )}
      {evidence && (
        <details className="space-y-2 rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-medium">Export</summary>
          <CurriculumReviewDownload section="Review IM3 work" />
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
