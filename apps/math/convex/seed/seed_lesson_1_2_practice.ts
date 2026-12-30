import { lessonDescriptions } from "../../lib/curriculum/student-language";
import {
  currentPractice,
  currentSolver,
  currentText,
  withMath,
  priorRationalExponents43,
  rationalExponents43,
  radicalQuiz,
  priorRadicalQuiz,
  exponentialQuiz,
  priorExponentialQuiz,
  revisedRadicalText,
} from "./discourseCorrections";
import { lesson12Examples } from "../../curriculum/im3/lesson-1-2-revised";
import { lesson13Examples } from "../../curriculum/im3/lesson-1-3-revised";
import { lesson14Examples } from "../../curriculum/im3/lesson-1-4-revised";
import { lesson15Examples } from "../../curriculum/im3/lesson-1-5-revised";
import { lesson16Examples } from "../../curriculum/im3/lesson-1-6-revised";
import { lesson17Examples } from "../../curriculum/im3/lesson-1-7-revised";
import { lesson18Examples } from "../../curriculum/im3/lesson-1-8-revised";
import { lesson21Examples } from "../../curriculum/im3/lesson-2-1-revised";
import { lesson22Examples } from "../../curriculum/im3/lesson-2-2-revised";
import { lesson23Examples } from "../../curriculum/im3/lesson-2-3-revised";
import { lesson24Examples } from "../../curriculum/im3/lesson-2-4-revised";
import { lesson25Examples } from "../../curriculum/im3/lesson-2-5-revised";
import { lesson31Examples } from "../../curriculum/im3/lesson-3-1-revised";
import { lesson32Examples, quadraticFormLearn } from "../../curriculum/im3/lesson-3-2-revised";
import { lesson33Examples } from "../../curriculum/im3/lesson-3-3-revised";
import { lesson34Examples } from "../../curriculum/im3/lesson-3-4-revised";
import { lesson35Examples } from "../../curriculum/im3/lesson-3-5-revised";
import { lesson41Examples } from "../../curriculum/im3/lesson-4-1-revised";
import { lesson42Examples } from "../../curriculum/im3/lesson-4-2-revised";
import { lesson43Examples } from "../../curriculum/im3/lesson-4-3-revised";
import { lesson44Examples } from "../../curriculum/im3/lesson-4-4-revised";
import { lesson45Examples } from "../../curriculum/im3/lesson-4-5-revised";
import { lesson46Examples } from "../../curriculum/im3/lesson-4-6-revised";
import { lesson51Examples } from "../../curriculum/im3/lesson-5-1-revised";
import { lesson52Examples } from "../../curriculum/im3/lesson-5-2-revised";
import { lesson53Examples } from "../../curriculum/im3/lesson-5-3-revised";
import { lesson54Examples } from "../../curriculum/im3/lesson-5-4-revised";
import { lesson55Examples } from "../../curriculum/im3/lesson-5-5-revised";
import { lesson61Examples } from "../../curriculum/im3/lesson-6-1-revised";
import { lesson62EqualityLearn, lesson62Examples } from "../../curriculum/im3/lesson-6-2-revised";
import { lesson63Examples } from "../../curriculum/im3/lesson-6-3-revised";
import { lesson64Examples, lesson64NaturalLogLearn } from "../../curriculum/im3/lesson-6-4-revised";
import { lesson65Examples } from "../../curriculum/im3/lesson-6-5-revised";
import { lesson71Examples } from "../../curriculum/im3/lesson-7-1-revised";
import { lesson72Examples } from "../../curriculum/im3/lesson-7-2-revised";
import { lesson73Examples, lesson73ReciprocalLearn } from "../../curriculum/im3/lesson-7-3-revised";
import { lesson74Examples, lesson74AsymptoteLearn } from "../../curriculum/im3/lesson-7-4-revised";
import { lesson75Examples } from "../../curriculum/im3/lesson-7-5-revised";
import { lesson93Examples } from "../../curriculum/im3/lesson-9-3-revised";
import { lesson94Examples } from "../../curriculum/im3/lesson-9-4-revised";
import { previousTrigPrompt, previousTrigWorked } from "./trigCorrections";
import {
  lesson95Examples,
  priorDiscussion95,
  discussion95,
  priorReciprocals95,
  reciprocals95,
} from "../../curriculum/im3/lesson-9-5-revised";
import { lesson96Examples } from "../../curriculum/im3/lesson-9-6-revised";
import { lesson97Examples } from "../../curriculum/im3/lesson-9-7-revised";
import { lesson92Examples } from "../../curriculum/im3/lesson-9-2-revised";
import { lesson91Examples } from "../../curriculum/im3/lesson-9-1-revised";
import { lesson85Examples } from "../../curriculum/im3/lesson-8-5-revised";
import { lesson84Examples } from "../../curriculum/im3/lesson-8-4-revised";
import { lesson83Examples } from "../../curriculum/im3/lesson-8-3-revised";
import { lesson82Examples } from "../../curriculum/im3/lesson-8-2-revised";
import { lesson81Examples } from "../../curriculum/im3/lesson-8-1-revised";
import { lesson76Examples } from "../../curriculum/im3/lesson-7-6-revised";
import { independentExtensions } from "../../curriculum/im3/independent-extensions";
import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";
import {
  LESSON11_COMPONENT,
  publicLesson11Practice,
  type Lesson11PublicProps,
} from "../../lib/activities/lesson-1-1-practice";
import previousPracticeText from "./previous-practice-text.json";
import { convexToJson, v, type Value } from "convex/values";
import { internalMutation, type MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

import { configureAuthoredIndependentCredit } from "./authored_practice_credit";
import { lessonByCourseAndSlug } from "../lib/courses";

type Example = Lesson11Example;
type Mode = "worked" | "guided" | "independent";

function sameStoredContent(left: unknown, right: unknown) {
  return (
    JSON.stringify(convexToJson(left as Value)) === JSON.stringify(convexToJson(right as Value))
  );
}

function matchesDiscourseQuiz(activity: Doc<"activities"> | null, props: typeof radicalQuiz) {
  if (!activity) return false;
  const { _id, _creationTime, createdAt: _createdAt, updatedAt: _updatedAt, ...stored } = activity;
  return sameStoredContent(stored, {
    componentKey: "comprehension-quiz",
    displayName: "Discourse - comprehension-quiz",
    description: "Activity for Discourse",
    props,
    gradingConfig: { autoGrade: true, partialCredit: true },
  });
}

function phaseType(mode: Mode): "worked_example" | "guided_practice" | "independent_practice" {
  if (mode === "worked") return "worked_example";
  return mode === "guided" ? "guided_practice" : "independent_practice";
}

function phaseTitle(mode: Mode, number: number) {
  const label = mode === "worked" ? "Worked" : mode === "guided" ? "Guided" : "Independent";
  return `${label} Example ${number}`;
}

function workedProps(example: Example): Record<string, unknown> | undefined {
  const { workedGraph, workedChart, workedNormalRegion, workedAngle } = example;
  if (!workedGraph && !workedChart && !workedNormalRegion && !workedAngle) return undefined;
  const { expectedPoints: _expectedPoints, ...graph } = workedGraph ?? {};
  return {
    ...(workedGraph ? { graph } : {}),
    ...(workedChart ? { referenceChart: workedChart } : {}),
    ...(workedNormalRegion ? { normalRegion: workedNormalRegion } : {}),
    ...(workedAngle ? { displayAngle: workedAngle } : {}),
  };
}

function practiceProps(example: Example, mode: "guided" | "independent") {
  return publicLesson11Practice(example[mode]) as Record<string, unknown>;
}

// These two wording changes supply the scale of a similar triangle. The scored fields stay the same.
const lesson92SideLengths = {
  guided: {
    previous: String.raw`In a right triangle, angle $A$ is acute and $\tan A=\frac{8}{15}$. Identify the opposite and adjacent leg lengths from the ratio. Find the hypotenuse. Then find the five remaining trigonometric functions.`,
    clarified: String.raw`In a right triangle, angle $A$ is acute and $\tan A=\frac{8}{15}$. The adjacent leg is $15$ units long. Give the opposite and adjacent leg lengths. Find the hypotenuse. Then find the five remaining trigonometric functions.`,
  },
  independent: {
    previous: String.raw`In a right triangle, angle $B$ is acute and $\sin B=\frac{4}{9}$. Find the other leg. Then find the five remaining trigonometric functions. Give exact values.`,
    clarified: String.raw`In a right triangle, angle $B$ is acute and $\sin B=\frac{4}{9}$. The hypotenuse is $9$ units long. Find the adjacent leg. Then find the five remaining trigonometric functions. Give exact values.`,
  },
} as const;

async function upsertActivity(
  ctx: MutationCtx,
  example: Example,
  mode: Mode,
  now: number,
  lessonKey: string,
): Promise<Id<"activities">> {
  const stableActivityId = `math.im3.lesson.${lessonKey}.example-${example.number}.${mode}`;
  const matches = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
    .take(2);
  if (matches.length > 1)
    throw new Error(`Duplicate Lesson ${lessonKey} activity ${stableActivityId}`);

  const props =
    mode === "worked"
      ? (workedProps(example) ?? { prompt: example.worked })
      : practiceProps(example, mode);
  const authored = {
    componentKey: LESSON11_COMPONENT,
    displayName: phaseTitle(mode, example.number),
    description: example.title,
    props,
    stableActivityId,
    srsEligible: false,
    ...(mode === "worked" ? { learningEvidenceMode: "worked_example" as const } : {}),
    gradingConfig: { autoGrade: mode !== "worked", partialCredit: true },
  };
  const existing = matches[0];
  if (!existing) {
    return await ctx.db.insert("activities", { ...authored, createdAt: now, updatedAt: now });
  }
  if (
    existing.componentKey === LESSON11_COMPONENT &&
    existing.srsEligible === false &&
    sameStoredContent(existing.props, props)
  ) {
    if (
      mode === "independent" &&
      independentExtensions[`${lessonKey}-${example.number}`] &&
      (!existing.gradingConfig ||
        !sameStoredContent(existing.gradingConfig, authored.gradingConfig))
    )
      throw new Error(`Conflicting grading for ${stableActivityId}`);
    return existing._id;
  }
  // The published copy has the earlier prompt and labels of a corrected exercise.
  const published: Record<string, unknown> = {
    ...props,
    ...(previousPracticeText as Record<string, object>)[`${lessonKey}-${example.number} ${mode}`],
  };
  let previousProps;
  // Restore only the previous directions. The full activity comparison below protects other edits.
  if (mode === "independent" && typeof published.prompt === "string") {
    let previous = published.prompt;
    if (lessonKey === "4.5" && example.number === 5) {
      previous = published.prompt.replace(
        "Enter the area setup. Multiply the base by the height. Enter and simplify the four products before dividing by 2. Multiply the first base term by each height term in order. Repeat with the second base term. Divide the sum by 2 for the area.",
        "Enter the area setup, expand the product, and simplify. Enter the four product terms in order.",
      );
    }
    if (lessonKey === "4.5" && example.number === 6) {
      previous = published.prompt.replace(
        "Multiply by the full denominator or by its remaining radical factor after you extract all square factors. Use the same multiplier in each step. Show the product, denominator, cancellation, exact final form and real domain.",
        "Show the radical multiplier, product, denominator, cancellation, exact final form, and the real domain.",
      );
    }
    if (previous !== published.prompt) previousProps = { ...published, prompt: previous };
  }
  if (
    lessonKey === "2.4" &&
    example.number === 2 &&
    mode !== "worked" &&
    typeof published.prompt === "string"
  ) {
    const previous = published.prompt.replace(
      "Enter the first quotient term and the first product to subtract. Enter the row after you subtract and bring down the constant. Enter the second quotient term and the second product to subtract. Give the remainder, the expanded quotient and the excluded value of the variable.",
      "Enter the first quotient term, the product you subtract, the new row after subtraction, and the second quotient term. Then enter the expanded quotient, remainder, and restriction from the original divisor.",
    );
    if (previous !== published.prompt) previousProps = { ...published, prompt: previous };
  }
  if (lessonKey === "9.2" && example.number === 2 && mode !== "worked") {
    const { previous, clarified } = lesson92SideLengths[mode];
    if (published.prompt === clarified) previousProps = { ...published, prompt: previous };
  }
  if (lessonKey === "6.1" && example.number === 4 && mode !== "worked") {
    const prompt =
      mode === "guided"
        ? String.raw`The guitar value is $y=400(1.0065)^x$. Here $x$ is years, and $400$ dollars is the initial cost. Solve for $x$ when $y$ is known. Enter the equation after division and the inverse equation.`
        : String.raw`Maria invests $1000 in a savings account that pays 4% interest compounded annually. The account value after $x$ years is $A=1000(1.04^x)$. Solve for $x$ when the account value $A$ is known. Enter the equation after division and the inverse equation.`;
    previousProps = { ...published, prompt };
  }
  if (lessonKey === "6.5" && example.number === 3 && mode !== "worked") {
    const prompt =
      mode === "guided"
        ? String.raw`Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. For #4a, a fossil has lost 95% of its Carbon-14. For #4b, an animal skeleton has 95% remaining. Set the initial amount to 1. For each part, solve for $t$ and give the half-life interval in years. Round the age to the nearest year. Substitute that rounded age to verify the percent remaining, to the nearest tenth of a percent.`
        : String.raw`An ancient wooden tool has 22% of its original Carbon-14. Carbon-14 has decay constant $k=0.00012$ per year and half-life about 5730 years. Set the initial amount to 1. Solve for the age to the nearest year. Give the lower and upper half-life bounds in years. Substitute the rounded age and give the percent remaining to the nearest tenth of a percent.`;
    previousProps = { ...published, prompt };
  }
  let earliestProps;
  if (lessonKey.startsWith("9.") && mode !== "worked" && typeof published.prompt === "string") {
    const key = `${lessonKey}-${example.number}`;
    const prompt = previousTrigPrompt(key, mode, published.prompt);
    if (prompt !== published.prompt) {
      previousProps = { ...published, prompt };
      if (key === "9.5-4" || (key === "9.5-5" && mode === "guided")) {
        const graph = publicLesson11Practice(example[mode]).graph;
        previousProps = { ...previousProps, graph: { ...graph, axisLabels: ["x", "y"] } };
      }
      // These two tasks also had an earlier published version.
      if (key === "9.2-7" && mode === "independent") {
        earliestProps = {
          ...published,
          prompt: prompt.replace(
            " The tree stands upright on level ground. Parts (a) and (b) show the shadow at two different times.",
            "",
          ),
        };
      }
      if (key === "9.3-4" && mode === "independent") {
        earliestProps = {
          ...published,
          prompt: prompt.replace(
            "At time $t=0$, a point on the rim is closest to the machine edge. Its distance from the edge is $10$ inches.",
            "A marked point starts $10$ inches from the machine edge.",
          ),
        };
      }
    }
  }
  if (mode !== "worked") {
    const beforeLabelChange = (id: string, current: string, previous: string) => {
      const fields = (published as Lesson11PublicProps).fields;
      if (!fields?.some((f) => f.id === id && f.label === current)) return;
      return {
        ...published,
        fields: fields.map((f) => (f.id === id ? { ...f, label: previous } : f)),
      };
    };
    if (lessonKey === "6.2" && example.number === 2) {
      const id = mode === "guided" ? "guided-7-quadratic" : "independent-12-quadratic";
      const current =
        mode === "guided"
          ? "Quadratic equation with zero on one side. Divide both sides by 2."
          : "Quadratic equation with zero on one side";
      earliestProps = beforeLabelChange(id, current, "Quadratic equation in standard form");
      previousProps = beforeLabelChange(id, current, current.replace("one side", "the right"));
    }
    if (lessonKey === "6.4" && example.number === 5 && mode === "independent")
      previousProps = beforeLabelChange(
        "independent-37-candidates",
        "Both algebraic candidates in exact form",
        "Algebraic candidates",
      );
    if (lessonKey === "7.4" && example.number === 2 && mode === "independent")
      previousProps = beforeLabelChange(
        "independent-7-at-6",
        "Model cost at 6 parts (cents per part)",
        "Cost for the sixth part (cents per part)",
      );
  }
  const { _id, _creationTime, createdAt: _createdAt, updatedAt: _updatedAt, ...stored } = existing;
  // An earlier copy differs only in the wording that currentPractice corrects.
  const current = { ...stored, props: currentPractice(lessonKey, stored.props) };
  if (
    [props, published, previousProps, earliestProps].some(
      (earlier) =>
        earlier &&
        sameStoredContent(current, { ...authored, props: currentPractice(lessonKey, earlier) }),
    )
  ) {
    await ctx.db.patch(_id, { props, updatedAt: now });
    return _id;
  }
  throw new Error(
    `Lesson ${lessonKey} activity ${stableActivityId} conflicts with authored content`,
  );
}

/** Add a published v2 that preserves v1 phases and expands its five Worked phases. */
export async function seedLesson12PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 2,
    title: "Solving Quadratic Equations by Graphing",
    examples: lesson12Examples,
  });
}

/** Add a published v2 for a lesson with source Worked phases. */
export async function seedLesson13PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 3,
    title: "Complex Numbers",
    examples: lesson13Examples,
  });
}

/** Add a published v2 for Lesson 1.4 with source Worked phases. */
export async function seedLesson14PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 4,
    title: "Solving Quadratic Equations by Factoring",
    examples: lesson14Examples,
  });
}

export async function seedLesson15PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 5,
    title: "Solving Quadratic Equations by Completing the Square",
    examples: lesson15Examples,
  });
}

export async function seedLesson16PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 6,
    title: "Using the Quadratic Formula and the Discriminant",
    examples: lesson16Examples,
  });
}

export async function seedLesson17PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 7,
    title: "Quadratic Inequalities",
    examples: lesson17Examples,
  });
}

export async function seedLesson18PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    lessonNumber: 8,
    title: "Solving Linear-Nonlinear Systems",
    examples: lesson18Examples,
  });
}

export async function seedLesson21PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 2,
    lessonNumber: 1,
    title: "Polynomial Functions",
    examples: lesson21Examples,
  });
}

export async function seedLesson22PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 2,
    lessonNumber: 2,
    title: "Analyzing Graphs of Polynomial Functions",
    examples: lesson22Examples,
  });
}

export async function seedLesson23PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 2,
    lessonNumber: 3,
    title: "Operations with Polynomials",
    examples: lesson23Examples,
  });
}

export async function seedLesson24PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 2,
    lessonNumber: 4,
    title: "Dividing Polynomials",
    examples: lesson24Examples,
  });
}

export async function seedLesson25PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 2,
    lessonNumber: 5,
    title: "Powers of Binomials",
    examples: lesson25Examples,
  });
}

export async function seedLesson31PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 3,
    lessonNumber: 1,
    title: "Solving Polynomial Equations by Graphing",
    examples: lesson31Examples,
  });
}

export async function seedLesson32PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 3,
    lessonNumber: 2,
    title: "Solving Polynomial Equations Algebraically",
    examples: lesson32Examples,
    revisedLearn: quadraticFormLearn,
  });
}

export async function seedLesson33PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 3,
    lessonNumber: 3,
    title: "Proving Polynomial Identities",
    examples: lesson33Examples,
  });
}

export async function seedLesson34PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 3,
    lessonNumber: 4,
    title: "The Remainder and Factor Theorems",
    examples: lesson34Examples,
  });
}

export async function seedLesson35PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 3,
    lessonNumber: 5,
    title: "Roots and Zeros",
    examples: lesson35Examples,
  });
}

export async function seedLesson41PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 1,
    title: "Operations on Functions",
    examples: lesson41Examples,
  });
}

export async function seedLesson42PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 2,
    title: "Inverse Relations and Functions",
    examples: lesson42Examples,
  });
}

export async function seedLesson43PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 3,
    title: "nth Roots and Rational Exponents",
    examples: lesson43Examples,
  });
}

export async function seedLesson44PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 4,
    title: "Graphing Radical Functions",
    examples: lesson44Examples,
  });
}

export async function seedLesson45PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 5,
    title: "Operations with Radical Expressions",
    examples: lesson45Examples,
  });
}

export async function seedLesson46PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 4,
    lessonNumber: 6,
    title: "Solving Radical Equations",
    examples: lesson46Examples,
  });
}

export async function seedLesson51PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 5,
    lessonNumber: 1,
    title: "Graphing Exponential Functions",
    examples: lesson51Examples,
  });
}

export async function seedLesson52PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 5,
    lessonNumber: 2,
    title: "Solving Exponential Equations and Inequalities",
    examples: lesson52Examples,
  });
}

export async function seedLesson53PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 5,
    lessonNumber: 3,
    title: "Special Exponential Functions",
    examples: lesson53Examples,
  });
}

export async function seedLesson54PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 5,
    lessonNumber: 4,
    title: "Geometric Sequences and Series",
    examples: lesson54Examples,
  });
}

export async function seedLesson55PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 5,
    lessonNumber: 5,
    title: "Modeling Data",
    examples: lesson55Examples,
  });
}

export async function seedLesson61PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 6,
    lessonNumber: 1,
    title: "Logarithms and Logarithmic Functions",
    examples: lesson61Examples,
  });
}

export async function seedLesson62PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 6,
    lessonNumber: 2,
    title: "Properties of Logarithms",
    examples: lesson62Examples,
    revisedLearn: { title: "Learn: Logarithmic Equations", markdown: lesson62EqualityLearn },
  });
}

export async function seedLesson63PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 6,
    lessonNumber: 3,
    title: "Common Logarithms",
    examples: lesson63Examples,
  });
}

export async function seedLesson64PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 6,
    lessonNumber: 4,
    title: "Natural Logarithms",
    examples: lesson64Examples,
    revisedLearn: {
      title: "Learn: Simplifying Expressions with Natural Logarithms",
      markdown: lesson64NaturalLogLearn,
    },
  });
}

export async function seedLesson65PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 6,
    lessonNumber: 5,
    title: "Using Exponential and Logarithmic Functions",
    examples: lesson65Examples,
  });
}

export async function seedLesson71PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 1,
    title: "Multiplying and Dividing Rational Expressions",
    examples: lesson71Examples,
  });
}

export async function seedLesson72PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 2,
    title: "Adding and Subtracting Rational Expressions",
    examples: lesson72Examples,
  });
}

export async function seedLesson73PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 3,
    title: "Graphing Reciprocal Functions",
    examples: lesson73Examples,
    revisedLearn: {
      title: "Learn: Graphing Reciprocal Functions",
      markdown: lesson73ReciprocalLearn,
    },
  });
}

export async function seedLesson74PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 4,
    title: "Graphing Rational Functions",
    examples: lesson74Examples,
    revisedLearn: {
      title: "Learn: Graphing Rational Functions with Oblique Asymptotes",
      markdown: lesson74AsymptoteLearn,
    },
  });
}

export async function seedLesson75PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 5,
    title: "Variation",
    examples: lesson75Examples,
  });
}

export async function seedLesson76PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 7,
    lessonNumber: 6,
    title: "Solving Rational Equations and Inequalities",
    examples: lesson76Examples,
  });
}

export async function seedLesson81PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 8,
    lessonNumber: 1,
    title: "Random Sampling",
    examples: lesson81Examples,
    revisedLearn: {
      title: "Learn: Randomness and Bias",
      markdown: `## Randomness and Bias

Statistics uses data to answer questions about a population.

### Types of samples

- **Simple random**. Every sample of the same size has the same chance of selection.
- **Systematic**. Start at a randomly chosen position. Then select every member at a fixed interval.
- **Self-selected**. Members volunteer.
- **Convenience**. Select members who are easy to reach.
- **Stratified**. Divide the population into groups. Take a random sample from each group.

### Bias and precision

A sample frame can leave out members of the target population. Volunteers or nonrespondents can also differ from other members in ways that affect the result. These differences can cause bias. A small sample gives a less precise estimate. Its size alone does not establish bias.`,
    },
  });
}

export async function seedLesson82PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 8,
    lessonNumber: 2,
    title: "Using Statistical Experiments",
    examples: lesson82Examples,
  });
}

export async function seedLesson83PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 8,
    lessonNumber: 3,
    title: "Analyzing Population Data",
    examples: lesson83Examples,
  });
}

export async function seedLesson84PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 8,
    lessonNumber: 4,
    title: "Normal Distributions",
    examples: lesson84Examples,
  });
}

export async function seedLesson85PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 8,
    lessonNumber: 5,
    title: "Estimating Population Parameters",
    examples: lesson85Examples,
  });
}

export async function seedLesson91PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 1,
    title: "Angles and Angle Measure",
    examples: lesson91Examples,
  });
}

export async function seedLesson92PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 2,
    title: "Trigonometric Functions of General Angles",
    examples: lesson92Examples,
  });
}

export async function seedLesson93PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 3,
    title: "Circular and Periodic Functions",
    examples: lesson93Examples,
  });
}

export async function seedLesson94PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 4,
    title: "Graphing Sine and Cosine Functions",
    examples: lesson94Examples,
  });
}

export async function seedLesson95PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 5,
    title: "Graphing Other Trigonometric Functions",
    examples: lesson95Examples,
  });
}

export async function seedLesson96PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 6,
    title: "Translations of Trigonometric Graphs",
    examples: lesson96Examples,
  });
}

export async function seedLesson97PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  return seedLessonPracticeV2(ctx, lessonId, now, {
    moduleNumber: 9,
    lessonNumber: 7,
    title: "Inverse Trigonometric Functions",
    examples: lesson97Examples,
  });
}

// Lesson 1.1 and the later lessons keep the original question at section 1.
export async function seedOptionalSections(
  ctx: MutationCtx,
  lessonKey: string,
  examples: readonly Example[],
  example: Example,
  phaseId: Id<"phase_versions">,
  nextOrder: number,
  now: number,
) {
  const extensions = Object.entries(independentExtensions)
    .filter(([key]) => key.startsWith(lessonKey + "-"))
    .map(([key, extension]) => ({ ...extension, number: Number(key.split("-")[1]) }))
    .sort((a, b) => a.number - b.number);
  for (const { number, after } of extensions) {
    if (
      !Number.isSafeInteger(number) ||
      number <= examples.length ||
      number > 99 ||
      !examples.some((e) => e.number === after)
    )
      throw new Error(`Conflicting Lesson ${lessonKey} extension ${number} after ${after}`);
  }
  const sections = [];
  for (const extension of extensions) {
    if (extension.after !== example.number) continue;
    const extra = { ...example, number: extension.number, independent: extension.practice };
    const extraId = await upsertActivity(ctx, extra, "independent", now, lessonKey);
    const sequenceOrder: number = nextOrder + sections.length;
    const links = await ctx.db
      .query("phase_sections")
      .withIndex("by_content_activityId", (q) => q.eq("content.activityId", extraId))
      .take(2);
    if (
      links.some((link) => link.phaseVersionId !== phaseId || link.sequenceOrder !== sequenceOrder)
    )
      throw new Error(`Conflicting Lesson ${lessonKey} extension section for ${extra.number}`);
    await configureAuthoredIndependentCredit(ctx, extraId, lessonKey, extra.number);
    sections.push({
      sequenceOrder,
      sectionType: "activity" as const,
      content: { componentKey: LESSON11_COMPONENT, activityId: extraId },
    });
  }
  return sections;
}

async function seedLessonPracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now: number,
  config: {
    moduleNumber?: number;
    lessonNumber: number;
    title: string;
    examples: readonly Example[];
    revisedLearn?: { title: string; markdown: string };
  },
): Promise<Id<"lesson_versions">> {
  const moduleNumber = config.moduleNumber ?? 1;
  const lessonKey = `${moduleNumber}.${config.lessonNumber}`;
  const lessonLabel = `Lesson ${lessonKey}`;
  const metadataKey = `lesson${moduleNumber}${config.lessonNumber}Example`;
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
    .collect();
  const existing = versions.find((version) => version.version === 2);
  if (versions.filter((version) => version.version === 2).length > 1) {
    throw new Error(`${lessonLabel} has duplicate version 2 records`);
  }
  const lessonVersionId =
    existing?._id ??
    (await ctx.db.insert("lesson_versions", {
      lessonId,
      version: 2,
      title: config.title,
      description: lessonDescriptions[lessonKey],
      status: "published",
      createdAt: now,
    }));
  if (existing && existing.status !== "published") {
    throw new Error(`${lessonLabel} version 2 exists but is not published`);
  }

  const legacy = versions.find(
    (version) => version.version === 1 && version.status === "published",
  );
  if (!legacy) throw new Error(`${lessonLabel} legacy published version is missing`);
  const sourcePhases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", legacy._id))
    .collect();
  sourcePhases.sort((a, b) => a.phaseNumber - b.phaseNumber);
  // Lesson 1.7's fifth textbook example was absent from version 1.
  const plannedPhases = sourcePhases.flatMap((phase) =>
    lessonKey === "1.7" &&
    phase.phaseType === "worked_example" &&
    phase.title === "Worked Example 4"
      ? [
          phase,
          {
            phaseType: "worked_example" as const,
            title: "Worked Example 5",
            estimatedMinutes: phase.estimatedMinutes,
          },
        ]
      : [phase],
  );
  const workedCount = plannedPhases.filter((phase) => phase.phaseType === "worked_example").length;
  if (workedCount !== config.examples.length) {
    throw new Error(
      `${lessonLabel} has ${workedCount} Worked phases; expected ${config.examples.length}`,
    );
  }

  let nextPhaseNumber = 1;
  for (const sourcePhase of plannedPhases) {
    if (sourcePhase.phaseType === "worked_example") {
      const match = /^Worked Example (\d+)$/.exec(sourcePhase.title ?? "");
      const number = Number(match?.[1]);
      const example = config.examples.find((candidate) => candidate.number === number);
      if (!example)
        throw new Error(`${lessonLabel} source Worked phase '${sourcePhase.title}' is invalid`);
      for (const mode of ["worked", "guided", "independent"] as const) {
        const activityId =
          mode === "worked" && !workedProps(example)
            ? null
            : await upsertActivity(ctx, example, mode, now, lessonKey);
        const phaseNumber = nextPhaseNumber++;
        const title = phaseTitle(mode, number);
        const matches = await ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version_and_phase", (q) =>
            q.eq("lessonVersionId", lessonVersionId).eq("phaseNumber", phaseNumber),
          )
          .take(2);
        if (matches.length > 1) throw new Error(`Duplicate ${lessonLabel} v2 phase ${phaseNumber}`);
        const phaseId =
          matches[0]?._id ??
          (await ctx.db.insert("phase_versions", {
            lessonVersionId,
            phaseNumber,
            title,
            estimatedMinutes: sourcePhase.estimatedMinutes,
            phaseType: phaseType(mode),
            metadata: { [metadataKey]: number },
            createdAt: now,
          }));
        if (
          matches[0] &&
          (matches[0].title !== title ||
            matches[0].phaseType !== phaseType(mode) ||
            matches[0].metadata?.[metadataKey] !== number)
        ) {
          throw new Error(`${lessonLabel} v2 phase ${phaseNumber} conflicts with authored content`);
        }
        if (mode === "independent" && activityId) {
          await configureAuthoredIndependentCredit(ctx, activityId, lessonKey, number);
        }

        const sections =
          mode === "worked"
            ? [
                {
                  sequenceOrder: 1,
                  sectionType: "text" as const,
                  content: { markdown: `## ${example.title}\n\n${example.worked}` },
                },
                ...(activityId
                  ? [
                      {
                        sequenceOrder: 2,
                        sectionType: "activity" as const,
                        content: { componentKey: LESSON11_COMPONENT, activityId },
                      },
                    ]
                  : []),
                ...(example.workedAfterGraph
                  ? [
                      {
                        sequenceOrder: activityId ? 3 : 2,
                        sectionType: "text" as const,
                        content: { markdown: example.workedAfterGraph },
                      },
                    ]
                  : []),
              ]
            : [
                {
                  sequenceOrder: 1,
                  sectionType: "activity" as const,
                  content: { componentKey: LESSON11_COMPONENT, activityId: activityId! },
                },
              ];
        // Keep the written reasoning separate from the existing graded response.
        const check = example.teacherCheck?.[mode];
        if (check) {
          sections.push({
            sequenceOrder: sections.length + 1,
            sectionType: "text" as const,
            content: { markdown: check },
          });
        }
        // Keep the original activity at section 1. Extra work does not create a phase.
        if (mode === "independent") {
          sections.push(
            ...(await seedOptionalSections(
              ctx,
              lessonKey,
              config.examples,
              example,
              phaseId,
              sections.length + 1,
              now,
            )),
          );
        }
        for (const section of sections) {
          const found = await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version_and_sequence", (q) =>
              q.eq("phaseVersionId", phaseId).eq("sequenceOrder", section.sequenceOrder),
            )
            .take(2);
          if (found.length > 1)
            throw new Error(`Duplicate section in ${lessonLabel} v2 phase ${phaseNumber}`);
          if (!found[0]) {
            await ctx.db.insert("phase_sections", {
              phaseVersionId: phaseId,
              ...section,
              createdAt: now,
            });
          } else if (
            found[0].sectionType !== section.sectionType ||
            !sameStoredContent(found[0].content, section.content)
          ) {
            const markdown = "markdown" in section.content ? section.content.markdown : undefined;
            if (
              typeof markdown === "string" &&
              found[0].sectionType === "text" &&
              "markdown" in found[0].content &&
              currentText(lessonKey, found[0].content.markdown) === markdown
            ) {
              await ctx.db.patch(found[0]._id, { content: { markdown } });
              continue;
            }
            if (
              (moduleNumber === 9 || (lessonKey === "6.5" && number === 3)) &&
              mode === "worked" &&
              section.sequenceOrder === 1 &&
              found[0].sectionType === "text" &&
              "markdown" in section.content &&
              typeof section.content.markdown === "string"
            ) {
              const previous =
                moduleNumber === 6
                  ? section.content.markdown.replace(
                      String.raw`A charcoal sample contains 18.6% of its original Carbon-14. Estimate its age. Use two separately rounded values. Use a half-life of 5,730 years to find the lower and upper bounds. Use $k=0.00012$ per year to calculate the age.`,
                      String.raw`Carbon-14 has decay constant $k=0.00012$ per year and a half-life of about 5730 years. A charcoal sample contains 18.6% of its original Carbon-14. Estimate its age.`,
                    )
                  : previousTrigWorked(`${lessonKey}-${number}`, section.content.markdown);
              if (
                "markdown" in found[0].content &&
                currentText(lessonKey, found[0].content.markdown) === previous
              ) {
                await ctx.db.patch(found[0]._id, {
                  content: { markdown: section.content.markdown },
                });
                continue;
              }
            }
            throw new Error(
              `${lessonLabel} v2 phase ${phaseNumber} section conflicts with authored content`,
            );
          }
        }
      }
      continue;
    }

    const phaseNumber = nextPhaseNumber++;
    const matches = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", lessonVersionId).eq("phaseNumber", phaseNumber),
      )
      .take(2);
    if (matches.length > 1) throw new Error(`Duplicate ${lessonLabel} v2 phase ${phaseNumber}`);
    const phaseId =
      matches[0]?._id ??
      (await ctx.db.insert("phase_versions", {
        lessonVersionId,
        phaseNumber,
        title: sourcePhase.title,
        estimatedMinutes: sourcePhase.estimatedMinutes,
        phaseType: sourcePhase.phaseType,
        createdAt: now,
      }));
    if (
      matches[0] &&
      (matches[0].title !== sourcePhase.title || matches[0].phaseType !== sourcePhase.phaseType)
    ) {
      throw new Error(`${lessonLabel} v2 phase ${phaseNumber} conflicts with legacy pedagogy`);
    }
    const sections = await ctx.db
      .query("phase_sections")
      .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", sourcePhase._id))
      .collect();
    for (const section of sections) {
      const revision = config.revisedLearn;
      const sourceContent =
        revision &&
        sourcePhase.title === revision.title &&
        section.sectionType === "text" &&
        section.sequenceOrder === 1
          ? { markdown: revision.markdown }
          : section.content;
      let content = sourceContent;
      const found = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) =>
          q.eq("phaseVersionId", phaseId).eq("sequenceOrder", section.sequenceOrder),
        )
        .take(2);
      if (found.length > 1)
        throw new Error(`Duplicate section in ${lessonLabel} v2 phase ${phaseNumber}`);
      // Update only an exact legacy copy. Keep version 1 and its saved quiz answers intact.
      if (
        lessonKey === "4.3" &&
        sourcePhase.phaseType === "learn" &&
        sourcePhase.title === "Learn: Rational Exponents" &&
        section.sequenceOrder === 1 &&
        section.sectionType === "text" &&
        sameStoredContent(content, { markdown: priorRationalExponents43 })
      ) {
        content = { markdown: rationalExponents43 };
      }
      if (
        lessonKey === "4.6" &&
        section.sequenceOrder === 1 &&
        section.sectionType === "text" &&
        "markdown" in content
      ) {
        const markdown = revisedRadicalText(sourcePhase.title, content.markdown);
        if (markdown !== content.markdown) content = { markdown };
      }
      if (section.sectionType === "text" && "markdown" in content) {
        const markdown = currentText(lessonKey, content.markdown);
        if (markdown !== content.markdown) content = { markdown };
      }
      if (
        ["1.1", "1.5", "7.1"].includes(lessonKey) &&
        "activityId" in content &&
        content.componentKey === "step-by-step-solver"
      ) {
        const id = ctx.db.normalizeId("activities", content.activityId);
        const activity = id ? await ctx.db.get(id) : null;
        const props = activity && currentSolver(activity.props);
        if (props && !sameStoredContent(activity.props, props))
          await ctx.db.patch(activity._id, { props, updatedAt: now });
      }
      if (lessonKey === "9.5" && section.sequenceOrder === 1 && section.sectionType === "text") {
        if (
          sourcePhase.phaseType === "discourse" &&
          sameStoredContent(content, { markdown: priorDiscussion95 })
        ) {
          content = { markdown: discussion95 };
        }
        if (
          sourcePhase.title === "Learn: Graphing Reciprocal Trigonometric Functions" &&
          sameStoredContent(content, { markdown: priorReciprocals95 })
        ) {
          content = { markdown: reciprocals95 };
        }
      }
      if (section.sectionType === "text" && "markdown" in content) {
        const markdown = withMath(content.markdown);
        if (markdown !== content.markdown) content = { markdown };
      }
      if (
        (lessonKey === "4.6" || lessonKey === "5.2") &&
        sourcePhase.phaseType === "discourse" &&
        section.sequenceOrder === 2 &&
        section.sectionType === "activity" &&
        "activityId" in content &&
        content.componentKey === "comprehension-quiz"
      ) {
        const id = ctx.db.normalizeId("activities", content.activityId);
        const activity = id ? await ctx.db.get(id) : null;
        const prior = lessonKey === "4.6" ? priorRadicalQuiz : priorExponentialQuiz;
        const props = lessonKey === "4.6" ? radicalQuiz : exponentialQuiz;
        if (activity && matchesDiscourseQuiz(activity, prior)) {
          const current = found[0]?.content;
          if (!current || sameStoredContent(current, section.content)) {
            const activityId = await ctx.db.insert("activities", {
              componentKey: activity.componentKey,
              displayName: activity.displayName,
              description: activity.description,
              props,
              gradingConfig: activity.gradingConfig,
              createdAt: now,
              updatedAt: now,
            });
            content = { ...content, activityId };
          } else if ("activityId" in current && current.componentKey === "comprehension-quiz") {
            const currentId = ctx.db.normalizeId("activities", current.activityId);
            const corrected = currentId ? await ctx.db.get(currentId) : null;
            if (matchesDiscourseQuiz(corrected, props)) content = current;
          }
        }
      }
      if (
        found[0] &&
        found[0].sectionType === section.sectionType &&
        content !== sourceContent &&
        sameStoredContent(found[0].content, sourceContent)
      ) {
        await ctx.db.patch(found[0]._id, { content });
        continue;
      }
      if (!found[0]) {
        await ctx.db.insert("phase_sections", {
          phaseVersionId: phaseId,
          sequenceOrder: section.sequenceOrder,
          sectionType: section.sectionType,
          content,
          createdAt: now,
        });
      } else if (
        found[0].sectionType !== section.sectionType ||
        !sameStoredContent(found[0].content, content)
      ) {
        throw new Error(
          `${lessonLabel} v2 phase ${phaseNumber} conflicts with legacy section content`,
        );
      }
    }
  }

  const standards = await ctx.db
    .query("lesson_standards")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", legacy._id))
    .collect();
  for (const standard of standards) {
    const found = await ctx.db
      .query("lesson_standards")
      .withIndex("by_lesson_version_and_standard", (q) =>
        q.eq("lessonVersionId", lessonVersionId).eq("standardId", standard.standardId),
      )
      .unique();
    if (!found) {
      await ctx.db.insert("lesson_standards", {
        lessonVersionId,
        standardId: standard.standardId,
        isPrimary: standard.isPrimary,
        createdAt: now,
      });
    }
  }
  return lessonVersionId;
}

export const seedLesson12Practice = internalMutation({
  args: {},
  returns: v.object({ lessonVersionId: v.id("lesson_versions"), phaseCount: v.number() }),
  handler: async (ctx) => {
    const lesson = await lessonByCourseAndSlug(ctx, "im3", "module-1-lesson-2");
    if (!lesson) throw new Error("Seed Lesson 1.2 before seeding its v2 practice");
    const lessonVersionId = await seedLesson12PracticeV2(ctx, lesson._id);
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersionId))
      .collect();
    return { lessonVersionId, phaseCount: phases.length };
  },
});
