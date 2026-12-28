import { canonicalCcssCode } from "../../../lib/courses/ccss";
import { internalMutation } from "../../_generated/server";
import { lesson1_1Slug, lesson1_1Version } from "./seed_lesson_1_1";
import { lesson1_2Slug, lesson1_2Version } from "./seed_lesson_1_2";
import { lesson1_3Slug, lesson1_3Version } from "./seed_lesson_1_3";
import { lesson1_4Slug, lesson1_4Version } from "./seed_lesson_1_4";
import { lesson1_5Slug, lesson1_5Version } from "./seed_lesson_1_5";
import { lesson1_6Slug, lesson1_6Version } from "./seed_lesson_1_6";
import { lesson1_7Slug, lesson1_7Version } from "./seed_lesson_1_7";
import { lesson1_8Slug, lesson1_8Version } from "./seed_lesson_1_8";
import { lesson1_9Slug, lesson1_9Version } from "./seed_lesson_1_9";
import { lesson1_10Slug, lesson1_10Version } from "./seed_lesson_1_10";
import { lesson1_11Slug, lesson1_11Version } from "./seed_lesson_1_11";
import { transformationsSlug, transformationsVersion } from "./seed_lesson_1_12";
import { modelSelectionSlug, modelSelectionVersion } from "./seed_lesson_1_13";
import { lesson1_14Slug, lesson1_14Version } from "./seed_lesson_1_14";
import { lesson2_1Slug, lesson2_1Version } from "./seed_lesson_2_1";
import { lesson2_2Slug, lesson2_2Version } from "./seed_lesson_2_2";
import { lesson2_3Slug, lesson2_3Version } from "./seed_lesson_2_3";
import { lesson2_4Slug, lesson2_4Version } from "./seed_lesson_2_4";
import { exponentialModelingSlug, exponentialModelingVersion } from "./seed_lesson_2_5";
import { lesson2_7Slug, lesson2_7Version } from "./seed_lesson_2_7";
import { lesson2_8Slug, lesson2_8Version } from "./seed_lesson_2_8";
import { logExpressionsSlug, logExpressionsVersion } from "./seed_lesson_2_9";
import { lesson2_10Slug, lesson2_10Version } from "./seed_lesson_2_10";
import { lesson2_11Slug, lesson2_11Version } from "./seed_lesson_2_11";
import { lesson2_12Slug, lesson2_12Version } from "./seed_lesson_2_12";
import { lesson2_13Slug, lesson2_13Version } from "./seed_lesson_2_13";
import { lesson2_14Slug, lesson2_14Version } from "./seed_lesson_2_14";
import { lesson2_15Slug, lesson2_15Version } from "./seed_lesson_2_15";
import { periodicSlug, periodicVersion } from "./seed_lesson_3_1";
import { lesson3_2Slug, lesson3_2Version } from "./seed_lesson_3_2";
import { lesson3_3Slug, lesson3_3Version } from "./seed_lesson_3_3";
import { sineCosineSlug, sineCosineVersion } from "./seed_lesson_3_4";
import { lesson3_5Slug, lesson3_5Version } from "./seed_lesson_3_5";
import { lesson3_6Slug, lesson3_6Version } from "./seed_lesson_3_6";
import { lesson3_7Slug, lesson3_7Version } from "./seed_lesson_3_7";
import { lesson3_8Slug, lesson3_8Version } from "./seed_lesson_3_8";
import { inverseTrigSlug, inverseTrigVersion } from "./seed_lesson_3_9";
import { lesson3_10Slug, lesson3_10Version } from "./seed_lesson_3_10";
import { lesson3_11Slug, lesson3_11Version } from "./seed_lesson_3_11";
import { lesson3_12Slug, lesson3_12Version } from "./seed_lesson_3_12";
import { lesson3_13Slug, lesson3_13Version } from "./seed_lesson_3_13";
import { lesson3_14Slug, lesson3_14Version } from "./seed_lesson_3_14";
import { lesson3_15Slug, lesson3_15Version } from "./seed_lesson_3_15";
import { lesson4_1Slug, lesson4_1Version } from "./seed_lesson_4_1";
import { lesson4_2Slug, lesson4_2Version } from "./seed_lesson_4_2";
import { lesson4_3Slug, lesson4_3Version } from "./seed_lesson_4_3";
import { parametricLinesSlug, parametricLinesVersion } from "./seed_lesson_4_4";
import { lesson4_5Slug, lesson4_5Version } from "./seed_lesson_4_5";
import { lesson4_6Slug, lesson4_6Version } from "./seed_lesson_4_6";
import { lesson4_7Slug, lesson4_7Version } from "./seed_lesson_4_7";
import { vectorsSlug, vectorsVersion } from "./seed_lesson_4_8";
import { vectorFunctionsSlug, vectorFunctionsVersion } from "./seed_lesson_4_9";
import { matrixOperationsSlug, matrixOperationsVersion } from "./seed_lesson_4_10";
import { determinantSlug, determinantVersion } from "./seed_lesson_4_11";
import { linearTransformationsSlug, linearTransformationsVersion } from "./seed_lesson_4_12";
import { matrixApplicationsSlug, matrixApplicationsVersion } from "./seed_lesson_4_13";
import { transitionModelSlug, transitionModelVersion } from "./seed_lesson_4_14";

// Keep each edition with its own lesson links. Topic 2.6 still uses version 2.
const revisedVersions: Record<string, number> = {
  [lesson1_1Slug]: lesson1_1Version,
  [lesson1_2Slug]: lesson1_2Version,
  [lesson1_3Slug]: lesson1_3Version,
  [lesson1_4Slug]: lesson1_4Version,
  [lesson1_5Slug]: lesson1_5Version,
  [lesson1_6Slug]: lesson1_6Version,
  [lesson1_7Slug]: lesson1_7Version,
  [lesson1_8Slug]: lesson1_8Version,
  [lesson1_9Slug]: lesson1_9Version,
  [lesson1_10Slug]: lesson1_10Version,
  [lesson1_11Slug]: lesson1_11Version,
  [transformationsSlug]: transformationsVersion,
  [modelSelectionSlug]: modelSelectionVersion,
  [lesson1_14Slug]: lesson1_14Version,
  [lesson2_1Slug]: lesson2_1Version,
  [lesson2_2Slug]: lesson2_2Version,
  [lesson2_3Slug]: lesson2_3Version,
  [lesson2_4Slug]: lesson2_4Version,
  [exponentialModelingSlug]: exponentialModelingVersion,
  [lesson2_7Slug]: lesson2_7Version,
  [lesson2_8Slug]: lesson2_8Version,
  [logExpressionsSlug]: logExpressionsVersion,
  [lesson2_10Slug]: lesson2_10Version,
  [lesson2_11Slug]: lesson2_11Version,
  [lesson2_12Slug]: lesson2_12Version,
  [lesson2_13Slug]: lesson2_13Version,
  [lesson2_14Slug]: lesson2_14Version,
  [lesson2_15Slug]: lesson2_15Version,
  [periodicSlug]: periodicVersion,
  [lesson3_2Slug]: lesson3_2Version,
  [lesson3_3Slug]: lesson3_3Version,
  [sineCosineSlug]: sineCosineVersion,
  [lesson3_5Slug]: lesson3_5Version,
  [lesson3_6Slug]: lesson3_6Version,
  [lesson3_7Slug]: lesson3_7Version,
  [lesson3_8Slug]: lesson3_8Version,
  [inverseTrigSlug]: inverseTrigVersion,
  [lesson3_10Slug]: lesson3_10Version,
  [lesson3_11Slug]: lesson3_11Version,
  [lesson3_12Slug]: lesson3_12Version,
  [lesson3_13Slug]: lesson3_13Version,
  [lesson3_14Slug]: lesson3_14Version,
  [lesson3_15Slug]: lesson3_15Version,
  [lesson4_1Slug]: lesson4_1Version,
  [lesson4_2Slug]: lesson4_2Version,
  [lesson4_3Slug]: lesson4_3Version,
  [parametricLinesSlug]: parametricLinesVersion,
  [lesson4_5Slug]: lesson4_5Version,
  [lesson4_6Slug]: lesson4_6Version,
  [lesson4_7Slug]: lesson4_7Version,
  [vectorsSlug]: vectorsVersion,
  [vectorFunctionsSlug]: vectorFunctionsVersion,
  [matrixOperationsSlug]: matrixOperationsVersion,
  [determinantSlug]: determinantVersion,
  [linearTransformationsSlug]: linearTransformationsVersion,
  [matrixApplicationsSlug]: matrixApplicationsVersion,
  [transitionModelSlug]: transitionModelVersion,
};

interface LessonStandardLink {
  lessonSlug: string;
  standardCode: string;
  isPrimary: boolean;
}

const unit1LessonStandards: LessonStandardLink[] = [
  // 1-1 Change in Tandem
  { lessonSlug: "1-1-change-in-tandem", standardCode: "HSF-IF.B.4", isPrimary: true },
  // 1-2 Rates of Change
  { lessonSlug: "1-2-rates-of-change", standardCode: "HSF-IF.B.6", isPrimary: true },
  { lessonSlug: "1-2-rates-of-change", standardCode: "HSF-IF.B.4", isPrimary: false },
  // 1-3 Rates of Change: Linear & Quadratic
  {
    lessonSlug: "1-3-rates-of-change-linear-quadratic",
    standardCode: "HSF-IF.B.6",
    isPrimary: true,
  },
  // 1-4 Polynomial Functions and Rates of Change
  { lessonSlug: "1-4-polynomial-functions-rates", standardCode: "HSF-IF.C.7c", isPrimary: true },
  // 1-5 Polynomial Functions: Complex Zeros
  {
    lessonSlug: "1-5-polynomial-functions-complex-zeros",
    standardCode: "HSA-APR.B.3",
    isPrimary: true,
  },
  {
    lessonSlug: "1-5-polynomial-functions-complex-zeros",
    standardCode: "HSN-CN.C.9",
    isPrimary: false,
  },
  // 1-6 Polynomial Functions: End Behavior
  {
    lessonSlug: "1-6-polynomial-functions-end-behavior",
    standardCode: "HSF-IF.C.7c",
    isPrimary: true,
  },
  // 1-7 Rational Functions: End Behavior
  {
    lessonSlug: "1-7-rational-functions-end-behavior",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  {
    lessonSlug: "1-7-rational-functions-end-behavior",
    standardCode: "HSA-APR.D.6",
    isPrimary: false,
  },
  // 1-8 Rational Functions: Zeros
  { lessonSlug: "1-8-rational-functions-zeros", standardCode: "HSF-IF.C.7d", isPrimary: true },
  { lessonSlug: "1-8-rational-functions-zeros", standardCode: "HSA-SSE.A.2", isPrimary: false },
  // 1-9 Rational Functions: Vertical Asymptotes
  {
    lessonSlug: "1-9-rational-functions-vertical-asymptotes",
    standardCode: "HSF-IF.C.7d",
    isPrimary: true,
  },
  // 1-10 Rational Functions: Holes
  { lessonSlug: "1-10-rational-functions-holes", standardCode: "HSF-IF.C.7d", isPrimary: true },
  // 1-11 Equivalent Representations
  { lessonSlug: "1-11-equivalent-representations", standardCode: "HSA-APR.D.6", isPrimary: true },
  { lessonSlug: "1-11-equivalent-representations", standardCode: "HSF-IF.C.7d", isPrimary: false },
  { lessonSlug: "1-11-equivalent-representations", standardCode: "HSA-APR.C.5", isPrimary: false },
  // 1-12 Transformations of Functions
  { lessonSlug: "1-12-transformations-of-functions", standardCode: "HSF-BF.B.3", isPrimary: true },
  // 1-13 Function Model Selection
  { lessonSlug: "1-13-function-model-selection", standardCode: "HSS-ID.B.6", isPrimary: true },
  { lessonSlug: "1-13-function-model-selection", standardCode: "HSF-IF.B.6", isPrimary: false },
  // 1-14 Function Model Construction
  { lessonSlug: "1-14-function-model-construction", standardCode: "HSS-ID.B.6", isPrimary: true },
  { lessonSlug: "1-14-function-model-construction", standardCode: "HSF-BF.A.1", isPrimary: false },
];

const unit2LessonStandards: LessonStandardLink[] = [
  // 2-1 Arithmetic & Geometric Sequences
  { lessonSlug: "2-1-arithmetic-geometric-sequences", standardCode: "HSF-LE.A.2", isPrimary: true },
  {
    lessonSlug: "2-1-arithmetic-geometric-sequences",
    standardCode: "HSF-LE.A.1",
    isPrimary: false,
  },
  // 2-2 Linear & Exponential Change
  { lessonSlug: "2-2-linear-exponential-change", standardCode: "HSF-LE.A.1", isPrimary: true },
  { lessonSlug: "2-2-linear-exponential-change", standardCode: "HSF-LE.B.5", isPrimary: false },
  // 2-3 Exponential Functions
  { lessonSlug: "2-3-exponential-functions", standardCode: "HSF-IF.C.7e", isPrimary: true },
  { lessonSlug: "2-3-exponential-functions", standardCode: "HSF-LE.A.1", isPrimary: false },
  // 2-4 Exponential Manipulation
  { lessonSlug: "2-4-exponential-manipulation", standardCode: "HSA-SSE.B.3c", isPrimary: true },
  { lessonSlug: "2-4-exponential-manipulation", standardCode: "HSF-BF.B.3", isPrimary: false },
  // 2-5 Exponential Modeling
  { lessonSlug: "2-5-exponential-modeling", standardCode: "HSF-LE.A.2", isPrimary: true },
  { lessonSlug: "2-5-exponential-modeling", standardCode: "HSF-LE.B.5", isPrimary: false },
  // 2-6 Model Validation
  { lessonSlug: "2-6-model-validation", standardCode: "HSS-ID.B.6", isPrimary: true },
  { lessonSlug: "2-6-model-validation", standardCode: "HSF-LE.A.1", isPrimary: false },
  { lessonSlug: "2-6-model-validation", standardCode: "HSF-BF.A.1", isPrimary: false },
  // 2-7 Composition of Functions
  { lessonSlug: "2-7-composition-of-functions", standardCode: "HSF-BF.A.1", isPrimary: true },
  { lessonSlug: "2-7-composition-of-functions", standardCode: "HSF-IF.A.2", isPrimary: false },
  // 2-8 Inverse Functions
  { lessonSlug: "2-8-inverse-functions", standardCode: "HSF-BF.B.4", isPrimary: true },
  // 2-9 Logarithmic Expressions
  { lessonSlug: "2-9-logarithmic-expressions", standardCode: "HSF-BF.B.5", isPrimary: true },
  // 2-10 Logarithmic Functions
  { lessonSlug: "2-10-logarithmic-functions", standardCode: "HSF-IF.C.7e", isPrimary: true },
  { lessonSlug: "2-10-logarithmic-functions", standardCode: "HSF-BF.B.4", isPrimary: false },
  // 2-11 Logarithmic Properties
  { lessonSlug: "2-11-logarithmic-properties", standardCode: "HSF-BF.B.3", isPrimary: true },
  { lessonSlug: "2-11-logarithmic-properties", standardCode: "HSF-IF.C.7e", isPrimary: false },
  // 2-12 Logarithmic Equations
  { lessonSlug: "2-12-logarithmic-equations", standardCode: "HSF-BF.B.5", isPrimary: true },
  { lessonSlug: "2-12-logarithmic-equations", standardCode: "HSF-BF.B.3", isPrimary: false },
  // 2-13 Exp/Log Equations & Inequalities
  {
    lessonSlug: "2-13-exp-log-equations-inequalities",
    standardCode: "HSF-BF.B.5",
    isPrimary: true,
  },
  {
    lessonSlug: "2-13-exp-log-equations-inequalities",
    standardCode: "HSF-BF.B.4",
    isPrimary: false,
  },
  {
    lessonSlug: "2-13-exp-log-equations-inequalities",
    standardCode: "HSF-LE.A.4",
    isPrimary: false,
  },
  // 2-14 Logarithmic Modeling
  { lessonSlug: "2-14-logarithmic-modeling", standardCode: "HSF-BF.A.1", isPrimary: true },
  // 2-15 Semi-Log Plots
  { lessonSlug: "2-15-semi-log-plots", standardCode: "HSF-LE.A.2", isPrimary: true },
  { lessonSlug: "2-15-semi-log-plots", standardCode: "HSF-LE.A.1", isPrimary: false },
];

const unit3LessonStandards: LessonStandardLink[] = [
  // 3-1 Periodic Phenomena
  { lessonSlug: "3-1-periodic-phenomena", standardCode: "HSF-IF.B.4", isPrimary: true },
  { lessonSlug: "3-1-periodic-phenomena", standardCode: "HSF-IF.A.2", isPrimary: false },
  // 3-2 Basic Trig Functions
  { lessonSlug: "3-2-basic-trig-functions", standardCode: "HSF-TF.A.2", isPrimary: true },
  { lessonSlug: "3-2-basic-trig-functions", standardCode: "HSF-TF.A.1", isPrimary: false },
  // 3-3 Trig Functions & the Unit Circle
  { lessonSlug: "3-3-trig-functions-unit-circle", standardCode: "HSF-TF.A.3", isPrimary: true },
  { lessonSlug: "3-3-trig-functions-unit-circle", standardCode: "HSF-TF.C.8", isPrimary: false },
  // 3-4 Graphs & Transformations
  { lessonSlug: "3-4-graphs-transformations", standardCode: "HSF-IF.C.7e", isPrimary: true },
  { lessonSlug: "3-4-graphs-transformations", standardCode: "HSF-BF.B.3", isPrimary: false },
  // 3-5 Sinusoidal Transformations
  { lessonSlug: "3-5-sinusoidal-transformations", standardCode: "HSF-IF.C.7e", isPrimary: true },
  { lessonSlug: "3-5-sinusoidal-transformations", standardCode: "HSF-BF.B.3", isPrimary: false },
  // 3-6 Sinusoidal Applications
  { lessonSlug: "3-6-sinusoidal-applications", standardCode: "HSF-TF.B.5", isPrimary: true },
  { lessonSlug: "3-6-sinusoidal-applications", standardCode: "HSF-IF.B.4", isPrimary: false },
  // 3-7 Sinusoidal Modeling
  { lessonSlug: "3-7-sinusoidal-modeling", standardCode: "HSF-TF.B.5", isPrimary: true },
  { lessonSlug: "3-7-sinusoidal-modeling", standardCode: "HSF-BF.A.1", isPrimary: false },
  // 3-8 Tangent Function
  { lessonSlug: "3-8-tangent-function", standardCode: "HSF-BF.B.3", isPrimary: true },
  { lessonSlug: "3-8-tangent-function", standardCode: "HSF-TF.A.2", isPrimary: false },
  // 3-9 Inverse Trig Functions
  { lessonSlug: "3-9-inverse-trig-functions", standardCode: "HSF-TF.B.6", isPrimary: true },
  { lessonSlug: "3-9-inverse-trig-functions", standardCode: "HSF-BF.B.4", isPrimary: false },
  // 3-10 Trig Equations & Inequalities
  { lessonSlug: "3-10-trig-equations-inequalities", standardCode: "HSF-TF.B.7", isPrimary: true },
  { lessonSlug: "3-10-trig-equations-inequalities", standardCode: "HSF-TF.A.3", isPrimary: false },
  { lessonSlug: "3-10-trig-equations-inequalities", standardCode: "HSF-TF.A.4", isPrimary: false },
  { lessonSlug: "3-10-trig-equations-inequalities", standardCode: "HSA-SSE.A.2", isPrimary: false },
  // 3-11 Other Trig Functions
  { lessonSlug: "3-11-other-trig-functions", standardCode: "HSF-BF.B.3", isPrimary: true },
  // 3-12 Equivalent Trig Representations
  {
    lessonSlug: "3-12-equivalent-trig-representations",
    standardCode: "HSA-SSE.A.2",
    isPrimary: true,
  },
  {
    lessonSlug: "3-12-equivalent-trig-representations",
    standardCode: "HSF-TF.C.8",
    isPrimary: false,
  },
  {
    lessonSlug: "3-12-equivalent-trig-representations",
    standardCode: "HSF-TF.C.9",
    isPrimary: false,
  },
  // 3-13 Polar Coordinates
  { lessonSlug: "3-13-polar-coordinates", standardCode: "HSN-CN.B.4", isPrimary: true },
  // 3-14 Polar Functions
  { lessonSlug: "3-14-polar-functions", standardCode: "HSF-IF.B.5", isPrimary: true },
  { lessonSlug: "3-14-polar-functions", standardCode: "HSF-IF.A.2", isPrimary: false },
  // 3-15 Polar Representations
  { lessonSlug: "3-15-polar-representations", standardCode: "HSF-IF.B.6", isPrimary: true },
  { lessonSlug: "3-15-polar-representations", standardCode: "HSF-IF.B.4", isPrimary: false },
];

const unit4LessonStandards: LessonStandardLink[] = [
  // 4-1 Parametric Functions
  { lessonSlug: "4-1-parametric-functions", standardCode: "HSF-IF.A.2", isPrimary: true },
  // 4-2 Parametric Motion Modeling
  { lessonSlug: "4-2-parametric-motion-modeling", standardCode: "HSF-IF.B.4", isPrimary: true },
  // 4-3 Rates of Change in Parametric
  { lessonSlug: "4-3-rates-of-change-parametric", standardCode: "HSF-IF.B.6", isPrimary: true },
  { lessonSlug: "4-3-rates-of-change-parametric", standardCode: "HSF-IF.B.4", isPrimary: false },
  // 4-4 Parametric Circles & Lines
  { lessonSlug: "4-4-parametric-circles-lines", standardCode: "HSF-BF.A.1", isPrimary: true },
  // 4-5 Implicit Functions
  { lessonSlug: "4-5-implicit-functions", standardCode: "HSA-REI.D.10", isPrimary: true },
  // 4-6 Conic Sections
  { lessonSlug: "4-6-conic-sections", standardCode: "HSG-GPE.A.1", isPrimary: true },
  // 4-7 Parametrization
  { lessonSlug: "4-7-parametrization", standardCode: "HSA-REI.D.10", isPrimary: true },
  { lessonSlug: "4-7-parametrization", standardCode: "HSF-BF.B.4", isPrimary: false },
  { lessonSlug: "4-7-parametrization", standardCode: "HSG-GPE.A.1", isPrimary: false },
  // 4-8 Vectors
  { lessonSlug: "4-8-vectors", standardCode: "HSN-VM.A.1", isPrimary: true },
  { lessonSlug: "4-8-vectors", standardCode: "HSN-VM.B.4", isPrimary: false },
  { lessonSlug: "4-8-vectors", standardCode: "HSN-VM.B.5", isPrimary: false },
  // 4-9 Vector-Valued Functions
  { lessonSlug: "4-9-vector-valued-functions", standardCode: "HSN-VM.A.3", isPrimary: true },
  { lessonSlug: "4-9-vector-valued-functions", standardCode: "HSN-VM.A.2", isPrimary: false },
  { lessonSlug: "4-9-vector-valued-functions", standardCode: "HSN-VM.B.4", isPrimary: false },
  { lessonSlug: "4-9-vector-valued-functions", standardCode: "HSN-VM.B.5", isPrimary: false },
  // 4-10 Matrix Operations
  { lessonSlug: "4-10-matrix-operations", standardCode: "HSN-VM.C.8", isPrimary: true },
  { lessonSlug: "4-10-matrix-operations", standardCode: "HSN-VM.C.6", isPrimary: false },
  { lessonSlug: "4-10-matrix-operations", standardCode: "HSN-VM.C.7", isPrimary: false },
  { lessonSlug: "4-10-matrix-operations", standardCode: "HSN-VM.C.9", isPrimary: false },
  // 4-11 The Inverse and Determinant of a Matrix
  { lessonSlug: "4-11-matrix-transformations", standardCode: "HSN-VM.C.10", isPrimary: true },
  // 4-12 Linear Transformations and Matrices
  { lessonSlug: "4-12-matrix-systems", standardCode: "HSN-VM.C.11", isPrimary: true },
  { lessonSlug: "4-12-matrix-systems", standardCode: "HSN-VM.C.12", isPrimary: false },
  // 4-13 Matrix Applications
  { lessonSlug: "4-13-matrix-applications", standardCode: "HSN-VM.C.11", isPrimary: true },
  { lessonSlug: "4-13-matrix-applications", standardCode: "HSN-VM.C.10", isPrimary: false },
  // 4-14 Matrices Modeling Contexts
  { lessonSlug: "4-14-matrix-inverses", standardCode: "HSN-VM.C.11", isPrimary: true },
  { lessonSlug: "4-14-matrix-inverses", standardCode: "HSN-VM.C.6", isPrimary: false },
  { lessonSlug: "4-14-matrix-inverses", standardCode: "HSN-VM.C.10", isPrimary: false },
];

export const seedLessonStandards = internalMutation({
  args: {},
  handler: async (ctx) => {
    const allLinks = [
      ...unit1LessonStandards,
      ...unit2LessonStandards,
      ...unit3LessonStandards,
      ...unit4LessonStandards,
    ];

    const results: {
      lessonSlug: string;
      standardCode: string;
      success: boolean;
      error?: string;
    }[] = [];

    for (const link of allLinks) {
      try {
        const lesson = await ctx.db
          .query("lessons")
          .withIndex("by_course_and_slug", (q) =>
            q.eq("courseKey", "precalc").eq("slug", link.lessonSlug),
          )
          .unique();

        if (!lesson) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Lesson not found: ${link.lessonSlug}`,
          });
          continue;
        }

        const version = revisedVersions[link.lessonSlug] ?? 2;
        const lessonVersion = await ctx.db
          .query("lesson_versions")
          .withIndex("by_lesson_and_version", (q) =>
            q.eq("lessonId", lesson._id).eq("version", version),
          )
          .unique();

        if (!lessonVersion) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Lesson version not found: ${link.lessonSlug}`,
          });
          continue;
        }

        const standard = await ctx.db
          .query("competency_standards")
          .withIndex("by_code", (q) => q.eq("code", canonicalCcssCode(link.standardCode)))
          .unique();

        if (!standard) {
          results.push({
            lessonSlug: link.lessonSlug,
            standardCode: link.standardCode,
            success: false,
            error: `Standard not found: ${link.standardCode}`,
          });
          continue;
        }

        const existing = await ctx.db
          .query("lesson_standards")
          .withIndex("by_lesson_version_and_standard", (q) =>
            q.eq("lessonVersionId", lessonVersion._id).eq("standardId", standard._id),
          )
          .unique();

        if (!existing) {
          await ctx.db.insert("lesson_standards", {
            lessonVersionId: lessonVersion._id,
            standardId: standard._id,
            isPrimary: link.isPrimary,
            createdAt: Date.now(),
          });
        } else if (existing.isPrimary !== link.isPrimary) {
          await ctx.db.patch(existing._id, { isPrimary: link.isPrimary });
        }

        results.push({
          lessonSlug: link.lessonSlug,
          standardCode: link.standardCode,
          success: true,
        });
      } catch (error) {
        results.push({
          lessonSlug: link.lessonSlug,
          standardCode: link.standardCode,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return results;
  },
});
