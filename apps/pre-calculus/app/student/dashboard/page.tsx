import { OptionalPracticeLink } from "@/components/student/OptionalPracticeLink";
import { dashboardChecks } from "@/lib/practice/dashboard-checks";
import { formBLabel } from "@/lib/practice/independent-form";
import nodes from "@/curriculum/skill-graph/nodes.json";
import { DashboardExample } from "@/components/student/WorkedExampleLinks";
import * as pilot from "@/lib/learning-evidence/precalc-pilot";
import Link from "next/link";

import { PrecalculusPhysicalContextPracticePilot } from "@/components/student/PrecalculusPhysicalContextPracticePilot";
import { PrecalculusPhysicalContextWorkedPilot } from "@/components/student/PrecalculusPhysicalContextWorkedPilot";
import { PrecalculusTopic11DailyCurriculumPilot } from "@/components/student/PrecalculusTopic11DailyCurriculumPilot";
import { PrecalculusTopic12PointwisePracticePilot } from "@/components/student/PrecalculusTopic12PointwisePracticePilot";
import { PrecalculusTopic12PointwiseWorkedPilot } from "@/components/student/PrecalculusTopic12PointwiseWorkedPilot";
import { PrecalculusTopic12PointwiseOrderingPracticePilot } from "@/components/student/PrecalculusTopic12PointwiseOrderingPracticePilot";
import { PrecalculusTopic12PointwiseOrderingWorkedPilot } from "@/components/student/PrecalculusTopic12PointwiseOrderingWorkedPilot";
import { PrecalculusTopic12GraphPracticePilot } from "@/components/student/PrecalculusTopic12GraphPracticePilot";
import { PrecalculusTopic12GraphWorkedPilot } from "@/components/student/PrecalculusTopic12GraphWorkedPilot";
import { PrecalculusTopic12NegativeRateContextPracticePilot } from "@/components/student/PrecalculusTopic12NegativeRateContextPracticePilot";
import { PrecalculusTopic12NegativeRateContextWorkedPilot } from "@/components/student/PrecalculusTopic12NegativeRateContextWorkedPilot";
import { PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot } from "@/components/student/PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot";
import { PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot } from "@/components/student/PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot";
import { PrecalculusTopic13RatePatternClassificationPracticePilot } from "@/components/student/PrecalculusTopic13RatePatternClassificationPracticePilot";
import { PrecalculusTopic13RatePatternClassificationWorkedPilot } from "@/components/student/PrecalculusTopic13RatePatternClassificationWorkedPilot";
import { PrecalculusTopic13ConcavityPracticePilot } from "@/components/student/PrecalculusTopic13ConcavityPracticePilot";
import { PrecalculusTopic13ConcavityWorkedPilot } from "@/components/student/PrecalculusTopic13ConcavityWorkedPilot";
import { PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot } from "@/components/student/PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot";
import { PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot } from "@/components/student/PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot";
import { PrecalculusTopic14PolynomialExtremaPracticePilot } from "@/components/student/PrecalculusTopic14PolynomialExtremaPracticePilot";
import { PrecalculusTopic14PolynomialExtremaWorkedPilot } from "@/components/student/PrecalculusTopic14PolynomialExtremaWorkedPilot";
import { PrecalculusTopic14RateSignAndTrendPracticePilot } from "@/components/student/PrecalculusTopic14RateSignAndTrendPracticePilot";
import { PrecalculusTopic14RateSignAndTrendWorkedPilot } from "@/components/student/PrecalculusTopic14RateSignAndTrendWorkedPilot";
import { PrecalculusTopic14PolynomialEndBehaviorPracticePilot } from "@/components/student/PrecalculusTopic14PolynomialEndBehaviorPracticePilot";
import { PrecalculusTopic14PolynomialEndBehaviorWorkedPilot } from "@/components/student/PrecalculusTopic14PolynomialEndBehaviorWorkedPilot";
import { PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot } from "@/components/student/PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot";
import { PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot } from "@/components/student/PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot";
import { PrecalculusTopic15LeastPolynomialDegreePracticePilot } from "@/components/student/PrecalculusTopic15LeastPolynomialDegreePracticePilot";
import { PrecalculusTopic15LeastPolynomialDegreeWorkedPilot } from "@/components/student/PrecalculusTopic15LeastPolynomialDegreeWorkedPilot";
import { PrecalculusTopic15PolynomialInequalityPracticePilot } from "@/components/student/PrecalculusTopic15PolynomialInequalityPracticePilot";
import { PrecalculusTopic15PolynomialInequalityWorkedPilot } from "@/components/student/PrecalculusTopic15PolynomialInequalityWorkedPilot";
import { PrecalculusTopic16EquationEndBehaviorPracticePilot } from "@/components/student/PrecalculusTopic16EquationEndBehaviorPracticePilot";
import { PrecalculusTopic16EquationEndBehaviorWorkedPilot } from "@/components/student/PrecalculusTopic16EquationEndBehaviorWorkedPilot";
import { PrecalculusTopic12PracticePilot } from "@/components/student/PrecalculusTopic12PracticePilot";
import { PrecalculusTopic12WorkedPilot } from "@/components/student/PrecalculusTopic12WorkedPilot";
import {
  PrecalculusMasteryAdvantagePilot,
  type SavedPrecalculusPractice,
} from "@/components/student/PrecalculusMasteryAdvantagePilot";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { IntervalClassificationProps } from "@math-platform/math-content/schemas";

export default async function StudentDashboard() {
  const claims = await requireStudentSessionClaims("/student/dashboard");
  const dashboard = await fetchInternalQuery(internal.student.getDashboardData, {
    userId: claims.sub,
  });
  const misses: {
    nodeId: string;
    score: number;
    maxScore: number;
    attempt: number;
    alternate?: boolean;
    feedback: string;
  }[] = dashboard.independentMisses ?? [];
  // Only initialize the form on mount. A progress refresh must preserve the open attempt.
  const resumePractice = (state: { nodeId: string; practiceOnly?: boolean } | null) =>
    state?.practiceOnly === true &&
    misses.some((miss) => miss.nodeId === state.nodeId && !miss.alternate)
      ? { startOnFormB: true }
      : {};
  const [approvedTopic11Pilot, topic11Worked, topic11DeliveryState, savedPractice] =
    await Promise.all([
      fetchInternalQuery(internal.activities.getApprovedPrecalculusPilot, {}) as Promise<
        Array<{
          stableActivityId: string;
          mode: "worked_example" | "guided_practice" | "independent_practice";
          props: IntervalClassificationProps;
        }>
      >,
      fetchInternalQuery(internal.activities.getApprovedTopic11WorkedSource, {}),
      fetchInternalQuery(internal.activities.getTopic11LearnerDeliveryState, {
        learnerId: claims.sub,
      }),
      fetchInternalQuery(internal.activities.getSavedTopic11Practice, { learnerId: claims.sub }),
    ]);
  const savedRows = [savedPractice.guidedPractice, savedPractice.independentPractice].filter(
    (item): item is SavedPrecalculusPractice => item !== null,
  );
  const savedLesson = savedRows.length
    ? (await fetchInternalQuery(internal.course.getLessons, { learnerId: claims.sub })).find(
        (lesson: { topic: string }) => lesson.topic === "1.1",
      )
    : null;
  const topic11Guided = approvedTopic11Pilot.find((item) => item.mode === "guided_practice");
  const topic11Independent = approvedTopic11Pilot.find(
    (item) => item.mode === "independent_practice",
  );
  // oxlint-disable-next-line react-hooks-js/purity -- These server queries need one request time for KST decay.
  const now = Date.now();
  const [
    knowledgeState,
    physicalKnowledgeState,
    orderingKnowledgeState,
    pointwiseKnowledgeState,
    graphKnowledgeState,
    negativeRateContextKnowledgeState,
    quadraticNegativeRateIntervalKnowledgeState,
    topic12KnowledgeState,
    ratePatternClassificationKnowledgeState,
    concavityKnowledgeState,
    polynomialDegreeLeadingCoefficientKnowledgeState,
    polynomialExtremaKnowledgeState,
    rateSignAndTrendKnowledgeState,
    polynomialEndBehaviorKnowledgeState,
    realZerosAndMultiplicitiesKnowledgeState,
    leastPolynomialDegreeKnowledgeState,
    polynomialInequalityKnowledgeState,
    topic16EquationEndBehaviorKnowledgeState,
  ] = await Promise.all([
    fetchInternalQuery(internal.learningEvidence.getPrecalculusPilotKnowledgeState, {
      learnerId: claims.sub as `profiles:${string}`,
      now,
    }),
    fetchInternalQuery(internal.learningEvidence.getPrecalculusPhysicalContextKnowledgeState, {
      learnerId: claims.sub as `profiles:${string}`,
      now,
    }),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic12PointwiseRateOrderingKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic12PointwiseLeastRateKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic12GraphAverageRateKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic12NegativeRateContextKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic12QuadraticNegativeRateIntervalKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(internal.learningEvidence.getPrecalculusTopic12KnowledgeState, {
      learnerId: claims.sub as `profiles:${string}`,
      now,
    }),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic13RatePatternClassificationKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(internal.learningEvidence.getPrecalculusTopic13ConcavityKnowledgeState, {
      learnerId: claims.sub as `profiles:${string}`,
      now,
    }),
    fetchInternalQuery(
      internal.learningEvidence.getTopic14PolynomialDegreeLeadingCoefficientKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic14PolynomialExtremaKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic14RateSignAndTrendKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic14PolynomialEndBehaviorKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic15RealZerosAndMultiplicitiesKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic15LeastPolynomialDegreeKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic15PolynomialInequalityKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
    fetchInternalQuery(
      internal.learningEvidence.getPrecalculusTopic16PolynomialEquationEndBehaviorKnowledgeState,
      { learnerId: claims.sub as `profiles:${string}`, now },
    ),
  ]);

  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <section className="border border-subtle rounded-panel p-6 my-6">
        <h1>Your course</h1>
        <Link href="/student/lessons" className="underline">
          Open all published lessons
        </Link>
        <h2 className="mt-4">Assigned lessons</h2>
        {dashboard.assignments.length === 0 && <p>No lessons are assigned.</p>}
        <ul>
          {dashboard.assignments.map(
            (lesson: { id: string; topic: string; title: string; className: string }) => (
              <li key={lesson.id}>
                <Link className="underline" href={`/student/lessons/${lesson.topic}`}>
                  {lesson.className}: {lesson.topic} {lesson.title}
                </Link>
              </li>
            ),
          )}
        </ul>
        <h2 className="mt-4">Due reviews</h2>
        {dashboard.dueReviews.length === 0 && <p>No practice reviews are due.</p>}
        <ul>
          {dashboard.dueReviews.map(
            (review: { id: string; title: string; nodeId: string; mode: string }) => (
              <li key={review.id}>
                <a className="underline" href={`#${review.nodeId}-${review.mode}`}>
                  {review.title} ({review.mode.replaceAll("_", " ")})
                </a>
              </li>
            ),
          )}
        </ul>
        {misses.length > 0 && (
          <section aria-labelledby="independent-review">
            <h2 id="independent-review" className="mt-4">
              Independent practice to review
            </h2>
            <p>
              These results come from your last 100 submissions. Optional practice does not change
              your score. If you see your previous answer, select Start new attempt.
            </p>
            {misses.map((miss) => {
              const route = dashboardChecks.find(([id]) => id === miss.nodeId);
              if (!route) return null;
              const [nodeId, , topic, index] = route;
              return (
                <article key={nodeId} className="mt-3 rounded border border-subtle p-3">
                  <h3>{nodes.nodes.find((n) => n.id === nodeId)?.title}</h3>
                  <p>
                    Attempt {miss.attempt} · {miss.score}/{miss.maxScore}
                  </p>
                  {miss.alternate && <p>{formBLabel}</p>}
                  <p>{miss.feedback}</p>
                  <OptionalPracticeLink
                    earlierCheckRows={dashboard.earlierCheckRows}
                    targetNodeId={nodeId}
                    topic={topic}
                    index={index}
                    blocked={false}
                    savedScore={miss}
                  />
                  <a
                    className="inline-block mt-2 underline"
                    href={`#${nodeId}-independent_practice`}
                  >
                    Return to independent practice
                  </a>
                </article>
              );
            })}
          </section>
        )}
        {savedRows.length > 0 && (
          <section aria-labelledby="saved-topic11">
            <h2 id="saved-topic11" className="mt-4">
              Saved Topic 1.1 practice
            </h2>
            {savedLesson && (
              <Link className="underline" href="/student/lessons/1.1">
                1.1 {savedLesson.title}
              </Link>
            )}
            {savedRows.map((item) => (
              <article className="mt-3 rounded border border-subtle p-3" key={item.submissionId}>
                <h3>
                  {item.mode === "guided_practice" ? "Guided practice" : "Independent practice"}
                </h3>
                <p>Attempt {item.attemptOrdinal}</p>
                <p>
                  Saved score: {item.score}/{item.maxScore}
                </p>
                <p>{item.feedback}</p>
                <p>
                  {item.deliveryState === "delivered"
                    ? "Evidence delivered."
                    : item.deliveryState === "invalid_receipt"
                      ? "The saved evidence receipt is invalid."
                      : item.deliveryState === "delivery_unavailable"
                        ? "Evidence delivery is unavailable for this saved attempt."
                        : savedLesson
                          ? "Open Topic 1.1 to retry evidence delivery."
                          : "Evidence delivery is required."}
                </p>
              </article>
            ))}
          </section>
        )}
      </section>

      <div className="text-center py-20">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-panel mb-6"
          style={{ backgroundColor: "rgba(94, 106, 210, 0.15)" }}
        >
          <span className="text-3xl" aria-hidden="true">
            📚
          </span>
        </div>
        <h1 className="text-primary-text mb-4" style={{ fontSize: "32px", fontWeight: 510 }}>
          Student Dashboard
        </h1>
        <p className="text-secondary-text text-lg mb-8 max-w-md mx-auto">
          Review the Topic 1.1 through Topic 1.6 source examples. Complete Guided Practice. Then
          finish Independent Practice.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/curriculum" className="btn-secondary">
            View Curriculum
          </Link>
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
      <DashboardExample activityId={pilot.PRECALCULUS_PHYSICAL_CONTEXT_WORKED_ACTIVITY_ID}>
        <PrecalculusPhysicalContextWorkedPilot />
      </DashboardExample>
      <PrecalculusPhysicalContextPracticePilot
        knowledgeState={physicalKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusPhysicalContextPracticePilot
        knowledgeState={physicalKnowledgeState}
        mode="independent_practice"
        {...resumePractice(physicalKnowledgeState)}
      />
      {topic11DeliveryState === "needs_acknowledgement" && topic11Worked && (
        <PrecalculusTopic11DailyCurriculumPilot
          stableActivityId={topic11Worked.stableActivityId}
          activityProps={topic11Worked.props as IntervalClassificationProps}
        />
      )}
      {topic11DeliveryState === "awaiting_teacher_confirmation" && (
        <p role="status">
          Your acknowledgement is saved. Wait for your teacher to confirm the lesson before you
          start practice.
          {/* oxlint-disable-next-line next/no-html-link-for-pages -- Request current teacher state from the server on this same lesson URL. */}
          <a className="underline" href="/student/lessons/1.1">
            Check lesson status
          </a>
        </p>
      )}
      {topic11DeliveryState === "ready_for_practice" && topic11Guided && (
        <PrecalculusMasteryAdvantagePilot
          knowledgeState={knowledgeState}
          mode="guided_practice"
          seed={0}
          stableActivityId={topic11Guided.stableActivityId}
          activityProps={topic11Guided.props as IntervalClassificationProps}
        />
      )}
      {topic11DeliveryState === "ready_for_practice" && topic11Independent && (
        <PrecalculusMasteryAdvantagePilot
          knowledgeState={knowledgeState}
          mode="independent_practice"
          seed={2}
          stableActivityId={topic11Independent.stableActivityId}
          activityProps={topic11Independent.props as IntervalClassificationProps}
        />
      )}
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic12PointwiseOrderingWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12PointwiseOrderingPracticePilot
        knowledgeState={orderingKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12PointwiseOrderingPracticePilot
        knowledgeState={orderingKnowledgeState}
        mode="independent_practice"
        {...resumePractice(orderingKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic12PointwiseWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12PointwisePracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={pointwiseKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12PointwisePracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={pointwiseKnowledgeState}
        mode="independent_practice"
        {...resumePractice(pointwiseKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic12GraphWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12GraphPracticePilot
        knowledgeState={graphKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12GraphPracticePilot
        knowledgeState={graphKnowledgeState}
        mode="independent_practice"
        {...resumePractice(graphKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic12NegativeRateContextWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12NegativeRateContextPracticePilot
        knowledgeState={negativeRateContextKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12NegativeRateContextPracticePilot
        knowledgeState={negativeRateContextKnowledgeState}
        mode="independent_practice"
        {...resumePractice(negativeRateContextKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot
        knowledgeState={quadraticNegativeRateIntervalKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot
        knowledgeState={quadraticNegativeRateIntervalKnowledgeState}
        mode="independent_practice"
        {...resumePractice(quadraticNegativeRateIntervalKnowledgeState)}
      />
      <DashboardExample activityId={pilot.PRECALCULUS_TOPIC_12_WORKED_ACTIVITY_ID}>
        <PrecalculusTopic12WorkedPilot />
      </DashboardExample>
      <PrecalculusTopic12PracticePilot
        knowledgeState={topic12KnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic12PracticePilot
        knowledgeState={topic12KnowledgeState}
        mode="independent_practice"
        {...resumePractice(topic12KnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic13RatePatternClassificationWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic13RatePatternClassificationPracticePilot
        knowledgeState={ratePatternClassificationKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic13RatePatternClassificationPracticePilot
        knowledgeState={ratePatternClassificationKnowledgeState}
        mode="independent_practice"
        {...resumePractice(ratePatternClassificationKnowledgeState)}
      />
      <DashboardExample activityId={pilot.PRECALCULUS_TOPIC_13_CONCAVITY_WORKED_ACTIVITY_ID}>
        <PrecalculusTopic13ConcavityWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic13ConcavityPracticePilot
        knowledgeState={concavityKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic13ConcavityPracticePilot
        knowledgeState={concavityKnowledgeState}
        mode="independent_practice"
        {...resumePractice(concavityKnowledgeState)}
      />
      <DashboardExample
        activityId={
          pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_WORKED_ACTIVITY_ID
        }
      >
        <PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot
        knowledgeState={polynomialDegreeLeadingCoefficientKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot
        knowledgeState={polynomialDegreeLeadingCoefficientKnowledgeState}
        mode="independent_practice"
        {...resumePractice(polynomialDegreeLeadingCoefficientKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic14PolynomialExtremaWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic14PolynomialExtremaPracticePilot
        knowledgeState={polynomialExtremaKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic14PolynomialExtremaPracticePilot
        knowledgeState={polynomialExtremaKnowledgeState}
        mode="independent_practice"
        {...resumePractice(polynomialExtremaKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic14RateSignAndTrendWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic14RateSignAndTrendPracticePilot
        knowledgeState={rateSignAndTrendKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic14RateSignAndTrendPracticePilot
        knowledgeState={rateSignAndTrendKnowledgeState}
        mode="independent_practice"
        {...resumePractice(rateSignAndTrendKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic14PolynomialEndBehaviorWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic14PolynomialEndBehaviorPracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={polynomialEndBehaviorKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic14PolynomialEndBehaviorPracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={polynomialEndBehaviorKnowledgeState}
        mode="independent_practice"
        {...resumePractice(polynomialEndBehaviorKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot
        knowledgeState={realZerosAndMultiplicitiesKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot
        knowledgeState={realZerosAndMultiplicitiesKnowledgeState}
        mode="independent_practice"
        {...resumePractice(realZerosAndMultiplicitiesKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic15LeastPolynomialDegreeWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic15LeastPolynomialDegreePracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={leastPolynomialDegreeKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic15LeastPolynomialDegreePracticePilot
        earlierCheckRows={dashboard.earlierCheckRows}
        knowledgeState={leastPolynomialDegreeKnowledgeState}
        mode="independent_practice"
        {...resumePractice(leastPolynomialDegreeKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic15PolynomialInequalityWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic15PolynomialInequalityPracticePilot
        knowledgeState={polynomialInequalityKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic15PolynomialInequalityPracticePilot
        knowledgeState={polynomialInequalityKnowledgeState}
        mode="independent_practice"
        {...resumePractice(polynomialInequalityKnowledgeState)}
      />
      <DashboardExample
        activityId={pilot.PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_WORKED_ACTIVITY_ID}
      >
        <PrecalculusTopic16EquationEndBehaviorWorkedPilot />
      </DashboardExample>
      <PrecalculusTopic16EquationEndBehaviorPracticePilot
        knowledgeState={topic16EquationEndBehaviorKnowledgeState}
        mode="guided_practice"
      />
      <PrecalculusTopic16EquationEndBehaviorPracticePilot
        knowledgeState={topic16EquationEndBehaviorKnowledgeState}
        mode="independent_practice"
        {...resumePractice(topic16EquationEndBehaviorKnowledgeState)}
      />
    </div>
  );
}
