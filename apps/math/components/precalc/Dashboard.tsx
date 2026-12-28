import { StudentDashboardLayout } from "@math-platform/app-shell/layout";
import { practiceFeedback, uncountedPractice } from "@/lib/precalc/practice/submission-client";
import { OptionalPracticeLink } from "@/components/precalc/student/OptionalPracticeLink";
import { dashboardChecks } from "@/lib/precalc/practice/dashboard-checks";
import { vertexHeight } from "@/lib/precalc/practice/conics-recovery";
import { formBLabel } from "@/lib/precalc/practice/independent-form";
import nodes from "@/curriculum/precalc/skill-graph/nodes.json";
import { PRECALCULUS_PILOT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import Link from "next/link";
import type { SavedPrecalculusPractice } from "@/components/precalc/student/PrecalculusMasteryAdvantagePilot";

import { readStudentLessons } from "./read";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

type Lesson = { topic: string; title: string };
type Assignment = Lesson & {
  id: string;
  className: string;
  hasReflection: boolean;
  earlierReflection?: boolean;
};
type Review = { id: string; title: string; nodeId: string; mode: string; canUpdate: boolean };

// A prerequisite can belong to a different topic from the practice that needs it.
function practiceHref(nodeId: string, mode: string) {
  const topic = nodeId.split(".").slice(3, 5).join(".");
  return `/student/precalc/lesson/${topic}#${nodeId}-${mode}`;
}

export default async function PrecalcDashboard({ learnerId }: { learnerId: string }) {
  const [dashboard, savedPractice] = await Promise.all([
    fetchInternalQuery(internal.precalc.student.getDashboardData, {
      userId: learnerId,
      includeSkillChecks: true,
    }),
    fetchInternalQuery(internal.precalc.activities.getSavedTopic11Practice, {
      learnerId: learnerId,
    }),
  ]);
  const assignments: Assignment[] = dashboard.assignments;
  const due: Review[] = dashboard.dueReviews;
  const selected = due.some((review) => review.nodeId === PRECALCULUS_PILOT_NODE_ID);
  const [status, approved] = selected
    ? await Promise.all([
        fetchInternalQuery(internal.precalc.activities.getTopic11LearnerDeliveryState, {
          learnerId: learnerId,
        }),
        fetchInternalQuery(internal.precalc.activities.getApprovedPrecalculusPilot, {}),
      ])
    : [null, []];
  const available = due.filter(
    (review) =>
      review.nodeId !== PRECALCULUS_PILOT_NODE_ID ||
      (status === "ready_for_practice" &&
        approved.some((activity: { mode: string }) => activity.mode === review.mode)),
  );
  const review = available.find((item) => item.canUpdate);
  const assignment = assignments.find((item) => !item.hasReflection);
  const lesson: Lesson | null = assignment ?? dashboard.firstUnfinished;
  const href = review
    ? practiceHref(review.nodeId, review.mode)
    : lesson
      ? `/student/precalc/lesson/${lesson.topic}`
      : "/student/precalc/lesson";
  const misses: {
    nodeId: string;
    score: number;
    maxScore: number;
    attempt: number;
    alternate?: boolean;
    feedback: string;
  }[] = dashboard.independentMisses ?? [];
  const transferMisses: {
    row: number;
    topic: string;
    title: string;
    attempt: number;
    score: number;
    maxScore: number;
  }[] = dashboard.transferMisses ?? [];
  const transferSteps: {
    row: number;
    topic: string;
    title: string;
    steps: { title: string; earlierLesson: string; correct: number; onNextQuestion: boolean }[];
  }[] = dashboard.transferSteps ?? [];
  const savedRows = [savedPractice.guidedPractice, savedPractice.independentPractice].filter(
    (item): item is SavedPrecalculusPractice => item !== null,
  );
  const savedLesson = savedRows.length
    ? (await readStudentLessons(learnerId)).find((lesson) => lesson.topic === "1.1")
    : null;

  return (
    <StudentDashboardLayout
      nextWork={
        <section
          aria-labelledby="next"
          className="rounded-panel border border-strong bg-panel p-5 sm:p-6"
        >
          <h2 id="next" className="text-sm font-semibold text-accent-light">
            Next
          </h2>
          <p className="mt-2 text-xl font-semibold">
            {review
              ? review.title
              : lesson
                ? `${lesson.topic} ${lesson.title}`
                : "Choose a lesson to review."}
          </p>
          {review ? (
            <p className="mt-1 text-text-secondary">
              Due now ·{" "}
              {review.mode === "guided_practice" ? "Guided practice" : "Independent practice"}
            </p>
          ) : lesson ? (
            <p className="mt-1 text-text-secondary">
              {assignment ? `Assigned by ${assignment.className}. ` : ""}
              {assignment?.earlierReflection
                ? "You have an earlier response. Ask your teacher if you need to submit a new reflection."
                : "You have not saved a reflection for this lesson."}
            </p>
          ) : null}
          <Link className="btn-primary mt-5 inline-block" href={href}>
            {review ? "Start review" : lesson ? "Open lesson" : "All lessons"}
          </Link>
        </section>
      }
      practice={
        <nav className="flex flex-wrap gap-4" aria-label="Course work">
          {(review || lesson) && (
            <Link href="/student/precalc/lesson" className="underline">
              All lessons
            </Link>
          )}
          <Link className="underline" href="/student/precalc/assessments">
            Skill checks
          </Link>
          <Link className="underline" href="/student/precalc/modeling">
            Free-response practice
          </Link>
          <Link href="/student/precalc/lesson?view=history" className="underline">
            My written work
          </Link>
        </nav>
      }
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h2 className="text-lg">Assigned lessons</h2>
          {assignments.length === 0 && (
            <p className="mt-2 text-text-secondary">
              No lessons are assigned. If you need to join a class, give your username to your
              teacher. Ask your teacher to add you to a class.
            </p>
          )}
          <ul className="mt-2 max-h-56 space-y-3 overflow-auto p-1">
            {assignments.map((item) => (
              <li key={item.id}>
                <Link className="underline" href={`/student/precalc/lesson/${item.topic}`}>
                  {item.className}: {item.topic} {item.title}
                </Link>
                {item.earlierReflection
                  ? " · Earlier reflection"
                  : item.hasReflection
                    ? " · Reflection submitted"
                    : null}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg">Due reviews</h2>
          {due.length === 0 && (
            <p className="mt-2 text-text-secondary">No practice reviews are due.</p>
          )}
          {available.length < due.length && (
            <Link className="mt-2 block underline" href="/student/precalc/lesson/1.1">
              Check Topic 1.1 status before this review
            </Link>
          )}
          <ul className="mt-2 max-h-56 space-y-3 overflow-auto p-1">
            {available.map((item) => (
              <li key={item.id}>
                <Link
                  className="underline"
                  prefetch={false}
                  href={practiceHref(item.nodeId, item.mode)}
                >
                  {item.title} ({item.mode.replaceAll("_", " ")})
                </Link>
                {!item.canUpdate && " · Practice only. This does not change the review date."}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {transferMisses.length > 0 && (
        <section aria-labelledby="transfer-review">
          <h2 id="transfer-review">Skill checks to review</h2>
          <p>
            This list shows checks with a mistake on your latest attempt in your last 100 activity
            submissions. Open a check to review your answers and try again. Each check is evidence
            for your objectives.
          </p>
          <ul className="mt-2 max-h-96 space-y-3 overflow-auto p-1">
            {transferMisses.map((item) => (
              <li key={item.row}>
                <Link
                  prefetch={false}
                  className="underline"
                  href={`/student/precalc/lesson/${item.topic}/checks/${item.row}`}
                >
                  Topic {item.topic} · {item.title}
                </Link>
                <p>
                  Attempt {item.attempt} · {item.score} of {item.maxScore}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {transferSteps.length > 0 && (
        <section aria-labelledby="continue-steps">
          <h2 id="continue-steps">Continue earlier steps</h2>
          <p>
            Your latest answers were correct. Open a check to review your earlier steps. This
            practice gives no mastery credit.
          </p>
          <ul className="mt-2 max-h-96 space-y-3 overflow-auto p-1">
            {transferSteps.map((item) => (
              <li key={item.row}>
                <Link
                  prefetch={false}
                  className="underline"
                  href={`/student/precalc/lesson/${item.topic}/checks/${item.row}`}
                >
                  Topic {item.topic} · {item.title}
                </Link>
                {item.steps.map((step) => (
                  <p key={step.title}>
                    {step.earlierLesson} · {step.title} ·{" "}
                    {step.title === vertexHeight.title ? (
                      "Ask your teacher for a new parabola."
                    ) : (
                      <>
                        {step.correct} of 3 correct answers on this step.{" "}
                        {step.onNextQuestion && "The next question checks this step."}
                        {step.onNextQuestion === false &&
                          (item.row === 925
                            ? "Ask your teacher for a new problem with a negative radius."
                            : "The next question does not check this step.")}
                      </>
                    )}
                  </p>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
      {misses.length > 0 && (
        <section aria-labelledby="independent-review">
          <h2 id="independent-review">Independent practice to review</h2>
          <p>
            Review recent mistakes. Optional practice does not change your score. If you see your
            previous answer, select Start new attempt.
          </p>
          <div className="max-h-96 overflow-auto p-1">
            {misses.map((miss) => {
              const route = dashboardChecks.find(([id]) => id === miss.nodeId);
              if (!route) return null;
              const [nodeId, , topic, index] = route;
              return (
                <article
                  key={nodeId}
                  className="mt-3 rounded-panel border border-strong bg-panel p-4"
                >
                  <h3>{nodes.nodes.find((n) => n.id === nodeId)?.title}</h3>
                  <p>
                    Attempt {miss.attempt} · Score: {miss.score} of {miss.maxScore}
                  </p>
                  {miss.alternate && <p>{formBLabel}</p>}
                  <p>{practiceFeedback(miss.feedback, miss)}</p>
                  <OptionalPracticeLink
                    earlierCheckRows={dashboard.earlierCheckRows}
                    targetNodeId={nodeId}
                    exerciseId={`${nodeId}-independent_practice`}
                    topic={topic}
                    index={index}
                    blocked={false}
                    savedScore={miss}
                  />
                  <a
                    className="inline-block mt-2 underline"
                    href={practiceHref(nodeId, "independent_practice")}
                  >
                    Return to independent practice
                  </a>
                </article>
              );
            })}
          </div>
        </section>
      )}
      {savedRows.length > 0 && (
        <section aria-labelledby="saved-topic11">
          <h2 id="saved-topic11">Saved Topic 1.1 practice</h2>
          {savedLesson && (
            <Link className="underline" href="/student/precalc/lesson/1.1">
              1.1 {savedLesson.title}
            </Link>
          )}
          <div className="grid gap-x-4 sm:grid-cols-2">
            {savedRows.map((item) => (
              <article
                className="mt-3 rounded-panel border border-strong bg-panel p-4"
                key={item.submissionId}
              >
                <h3>
                  {item.mode === "guided_practice" ? "Guided practice" : "Independent practice"}
                </h3>
                <p>Attempt {item.attemptOrdinal}</p>
                <p>
                  Score: {item.score} of {item.maxScore}
                </p>
                <p>{practiceFeedback(item.feedback, item)}</p>
                {item.deliveryState !== "delivered" &&
                  (item.deliveryState === "needs_delivery" && savedLesson ? (
                    <Link className="underline" href="/student/precalc/lesson/1.1">
                      Open Topic 1.1 to update your progress
                    </Link>
                  ) : (
                    <p>{uncountedPractice}</p>
                  ))}
              </article>
            ))}
          </div>
        </section>
      )}
    </StudentDashboardLayout>
  );
}
