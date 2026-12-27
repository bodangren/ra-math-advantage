import { Fragment, type ComponentType } from "react";
import type { FunctionReturnType } from "convex/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import * as pilot from "@/lib/precalc/learning-evidence/precalc-pilot";
import { LessonExample } from "./WorkedExampleLinks";
import { PrecalculusPhysicalContextPracticePilot } from "@/components/precalc/student/PrecalculusPhysicalContextPracticePilot";
import { PrecalculusPhysicalContextWorkedPilot } from "@/components/precalc/student/PrecalculusPhysicalContextWorkedPilot";
import { PrecalculusTopic12PointwisePracticePilot } from "@/components/precalc/student/PrecalculusTopic12PointwisePracticePilot";
import { PrecalculusTopic12PointwiseWorkedPilot } from "@/components/precalc/student/PrecalculusTopic12PointwiseWorkedPilot";
import { PrecalculusTopic12PointwiseOrderingPracticePilot } from "@/components/precalc/student/PrecalculusTopic12PointwiseOrderingPracticePilot";
import { PrecalculusTopic12PointwiseOrderingWorkedPilot } from "@/components/precalc/student/PrecalculusTopic12PointwiseOrderingWorkedPilot";
import { PrecalculusTopic12GraphPracticePilot } from "@/components/precalc/student/PrecalculusTopic12GraphPracticePilot";
import { PrecalculusTopic12GraphWorkedPilot } from "@/components/precalc/student/PrecalculusTopic12GraphWorkedPilot";
import { PrecalculusTopic12NegativeRateContextPracticePilot } from "@/components/precalc/student/PrecalculusTopic12NegativeRateContextPracticePilot";
import { PrecalculusTopic12NegativeRateContextWorkedPilot } from "@/components/precalc/student/PrecalculusTopic12NegativeRateContextWorkedPilot";
import { PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot } from "@/components/precalc/student/PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot";
import { PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot } from "@/components/precalc/student/PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot";
import { PrecalculusTopic13RatePatternClassificationPracticePilot } from "@/components/precalc/student/PrecalculusTopic13RatePatternClassificationPracticePilot";
import { PrecalculusTopic13RatePatternClassificationWorkedPilot } from "@/components/precalc/student/PrecalculusTopic13RatePatternClassificationWorkedPilot";
import { PrecalculusTopic13ConcavityPracticePilot } from "@/components/precalc/student/PrecalculusTopic13ConcavityPracticePilot";
import { PrecalculusTopic13ConcavityWorkedPilot } from "@/components/precalc/student/PrecalculusTopic13ConcavityWorkedPilot";
import { PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot";
import { PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot";
import { PrecalculusTopic14PolynomialExtremaPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialExtremaPracticePilot";
import { PrecalculusTopic14PolynomialExtremaWorkedPilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialExtremaWorkedPilot";
import { PrecalculusTopic14RateSignAndTrendPracticePilot } from "@/components/precalc/student/PrecalculusTopic14RateSignAndTrendPracticePilot";
import { PrecalculusTopic14RateSignAndTrendWorkedPilot } from "@/components/precalc/student/PrecalculusTopic14RateSignAndTrendWorkedPilot";
import { PrecalculusTopic14PolynomialEndBehaviorPracticePilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialEndBehaviorPracticePilot";
import { PrecalculusTopic14PolynomialEndBehaviorWorkedPilot } from "@/components/precalc/student/PrecalculusTopic14PolynomialEndBehaviorWorkedPilot";
import { PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot } from "@/components/precalc/student/PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot";
import { PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot } from "@/components/precalc/student/PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot";
import { PrecalculusTopic15LeastPolynomialDegreePracticePilot } from "@/components/precalc/student/PrecalculusTopic15LeastPolynomialDegreePracticePilot";
import { PrecalculusTopic15LeastPolynomialDegreeWorkedPilot } from "@/components/precalc/student/PrecalculusTopic15LeastPolynomialDegreeWorkedPilot";
import { PrecalculusTopic15PolynomialInequalityPracticePilot } from "@/components/precalc/student/PrecalculusTopic15PolynomialInequalityPracticePilot";
import { PrecalculusTopic15PolynomialInequalityWorkedPilot } from "@/components/precalc/student/PrecalculusTopic15PolynomialInequalityWorkedPilot";
import { PrecalculusTopic16EquationEndBehaviorPracticePilot } from "@/components/precalc/student/PrecalculusTopic16EquationEndBehaviorPracticePilot";
import { PrecalculusTopic16EquationEndBehaviorWorkedPilot } from "@/components/precalc/student/PrecalculusTopic16EquationEndBehaviorWorkedPilot";
import { PrecalculusTopic12PracticePilot } from "@/components/precalc/student/PrecalculusTopic12PracticePilot";
import { PrecalculusTopic12WorkedPilot } from "@/components/precalc/student/PrecalculusTopic12WorkedPilot";

type StateQuery =
  typeof internal.precalc.learningEvidence.getPrecalculusPhysicalContextKnowledgeState;
type State = FunctionReturnType<StateQuery>;
type PracticeProps = {
  knowledgeState?: State;
  mode: "guided_practice" | "independent_practice";
  startOnFormB?: boolean;
  earlierCheckRows?: readonly number[];
};

export async function loadTopicPractice(
  topic: string,
  learnerId: string,
  hasExampleIndex: boolean,
) {
  if (!/^1\.[1-6]$/.test(topic)) return { practice: null };

  const evidence = internal.precalc.learningEvidence;
  const args = { learnerId, now: Date.now() };
  const selected =
    topic === "1.1"
      ? fetchInternalQuery(evidence.getPrecalculusPilotKnowledgeState, args)
      : undefined;
  const review: Promise<{
    independentMisses?: { nodeId: string; alternate?: boolean }[];
    earlierCheckRows?: number[];
  }> = fetchInternalQuery(internal.precalc.student.getDashboardData, {
    userId: learnerId,
    lessonTopic: topic,
  });

  async function sequence(
    query: StateQuery,
    activityId: string,
    Worked: ComponentType,
    Practice: ComponentType<PracticeProps>,
  ) {
    const [state, { independentMisses, earlierCheckRows }] = await Promise.all([
      fetchInternalQuery(query, args) as Promise<State>,
      review,
    ]);
    // Only choose a form when the practice mounts. A refresh must preserve the open attempt.
    const alternate =
      state?.practiceOnly &&
      independentMisses?.some((miss) => miss.nodeId === state.nodeId && !miss.alternate);
    return (
      <Fragment key={activityId}>
        <LessonExample activityId={activityId} hasExampleIndex={hasExampleIndex}>
          <Worked />
        </LessonExample>
        <Practice
          knowledgeState={state}
          earlierCheckRows={earlierCheckRows}
          mode="guided_practice"
        />
        <Practice
          knowledgeState={state}
          earlierCheckRows={earlierCheckRows}
          mode="independent_practice"
          {...(alternate && { startOnFormB: true })}
        />
      </Fragment>
    );
  }

  const sequences = [];
  switch (topic) {
    case "1.1":
      sequences.push(
        sequence(
          evidence.getPrecalculusPhysicalContextKnowledgeState,
          pilot.PRECALCULUS_PHYSICAL_CONTEXT_WORKED_ACTIVITY_ID,
          PrecalculusPhysicalContextWorkedPilot,
          PrecalculusPhysicalContextPracticePilot,
        ),
      );
      break;
    case "1.2":
      sequences.push(
        sequence(
          evidence.getPrecalculusTopic12PointwiseRateOrderingKnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_POINTWISE_RATE_ORDERING_WORKED_ACTIVITY_ID,
          PrecalculusTopic12PointwiseOrderingWorkedPilot,
          PrecalculusTopic12PointwiseOrderingPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic12PointwiseLeastRateKnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_POINTWISE_LEAST_RATE_WORKED_ACTIVITY_ID,
          PrecalculusTopic12PointwiseWorkedPilot,
          PrecalculusTopic12PointwisePracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic12GraphAverageRateKnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_GRAPH_AVERAGE_RATE_WORKED_ACTIVITY_ID,
          PrecalculusTopic12GraphWorkedPilot,
          PrecalculusTopic12GraphPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic12NegativeRateContextKnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_NEGATIVE_RATE_CONTEXT_WORKED_ACTIVITY_ID,
          PrecalculusTopic12NegativeRateContextWorkedPilot,
          PrecalculusTopic12NegativeRateContextPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic12QuadraticNegativeRateIntervalKnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_QUADRATIC_NEGATIVE_RATE_INTERVAL_WORKED_ACTIVITY_ID,
          PrecalculusTopic12QuadraticNegativeRateIntervalWorkedPilot,
          PrecalculusTopic12QuadraticNegativeRateIntervalPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic12KnowledgeState,
          pilot.PRECALCULUS_TOPIC_12_WORKED_ACTIVITY_ID,
          PrecalculusTopic12WorkedPilot,
          PrecalculusTopic12PracticePilot,
        ),
      );
      break;
    case "1.3":
      sequences.push(
        sequence(
          evidence.getPrecalculusTopic13RatePatternClassificationKnowledgeState,
          pilot.PRECALCULUS_TOPIC_13_RATE_PATTERN_CLASSIFICATION_WORKED_ACTIVITY_ID,
          PrecalculusTopic13RatePatternClassificationWorkedPilot,
          PrecalculusTopic13RatePatternClassificationPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic13ConcavityKnowledgeState,
          pilot.PRECALCULUS_TOPIC_13_CONCAVITY_WORKED_ACTIVITY_ID,
          PrecalculusTopic13ConcavityWorkedPilot,
          PrecalculusTopic13ConcavityPracticePilot,
        ),
      );
      break;
    case "1.4":
      sequences.push(
        sequence(
          evidence.getTopic14PolynomialDegreeLeadingCoefficientKnowledgeState,
          pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_DEGREE_LEADING_COEFFICIENT_WORKED_ACTIVITY_ID,
          PrecalculusTopic14PolynomialDegreeLeadingCoefficientWorkedPilot,
          PrecalculusTopic14PolynomialDegreeLeadingCoefficientPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic14PolynomialExtremaKnowledgeState,
          pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_EXTREMA_WORKED_ACTIVITY_ID,
          PrecalculusTopic14PolynomialExtremaWorkedPilot,
          PrecalculusTopic14PolynomialExtremaPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic14RateSignAndTrendKnowledgeState,
          pilot.PRECALCULUS_TOPIC_14_RATE_SIGN_AND_TREND_WORKED_ACTIVITY_ID,
          PrecalculusTopic14RateSignAndTrendWorkedPilot,
          PrecalculusTopic14RateSignAndTrendPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic14PolynomialEndBehaviorKnowledgeState,
          pilot.PRECALCULUS_TOPIC_14_POLYNOMIAL_END_BEHAVIOR_WORKED_ACTIVITY_ID,
          PrecalculusTopic14PolynomialEndBehaviorWorkedPilot,
          PrecalculusTopic14PolynomialEndBehaviorPracticePilot,
        ),
      );
      break;
    case "1.5":
      sequences.push(
        sequence(
          evidence.getPrecalculusTopic15RealZerosAndMultiplicitiesKnowledgeState,
          pilot.PRECALCULUS_TOPIC_15_REAL_ZEROS_AND_MULTIPLICITIES_WORKED_ACTIVITY_ID,
          PrecalculusTopic15RealZerosAndMultiplicitiesWorkedPilot,
          PrecalculusTopic15RealZerosAndMultiplicitiesPracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic15LeastPolynomialDegreeKnowledgeState,
          pilot.PRECALCULUS_TOPIC_15_LEAST_POLYNOMIAL_DEGREE_WORKED_ACTIVITY_ID,
          PrecalculusTopic15LeastPolynomialDegreeWorkedPilot,
          PrecalculusTopic15LeastPolynomialDegreePracticePilot,
        ),
        sequence(
          evidence.getPrecalculusTopic15PolynomialInequalityKnowledgeState,
          pilot.PRECALCULUS_TOPIC_15_POLYNOMIAL_INEQUALITY_WORKED_ACTIVITY_ID,
          PrecalculusTopic15PolynomialInequalityWorkedPilot,
          PrecalculusTopic15PolynomialInequalityPracticePilot,
        ),
      );
      break;
    case "1.6":
      sequences.push(
        sequence(
          evidence.getPrecalculusTopic16PolynomialEquationEndBehaviorKnowledgeState,
          pilot.PRECALCULUS_TOPIC_16_POLYNOMIAL_EQUATION_END_BEHAVIOR_WORKED_ACTIVITY_ID,
          PrecalculusTopic16EquationEndBehaviorWorkedPilot,
          PrecalculusTopic16EquationEndBehaviorPracticePilot,
        ),
      );
      break;
  }
  const [selectedState, practice] = await Promise.all([selected, Promise.all(sequences)]);
  return { selectedState, practice };
}
