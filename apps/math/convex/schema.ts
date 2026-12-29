import { precalcProps, precalcGrading } from "./precalc/validators";
import { sharedStepValidator } from "./practice_submission";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import {
  srsCardStatePickValidator,
  srsCardStateLiteralValidator,
  srsEvidenceValidator,
  srsRatingValidator,
} from "./srs/validators";
import { sessionConfigValidator } from "./srs/sessions";
import {
  misconceptionLifecycleStatusValidator,
  misconceptionSeverityValidator,
} from "./misconceptionState";
import {
  placementEvidenceTypeValidator,
  srsComparisonSubjectValidator,
  srsDivergenceClassValidator,
  srsMigrationRunStatusValidator,
  srsReviewLoadStateValidator,
  srsRuntimeMigrationVersionValidator,
  srsRuntimeModeValidator,
} from "./srs/runtime_contract";

export const textContentValidator = v.object({
  markdown: v.string(),
});

export const calloutContentValidator = v.object({
  markdown: v.string(),
  calloutType: v.optional(v.string()),
});

export const activityContentValidator = v.object({
  activityId: v.string(),
  componentKey: v.string(),
});

export const videoContentValidator = v.object({
  videoUrl: v.string(),
  title: v.optional(v.string()),
});

export const imageContentValidator = v.object({
  imageUrl: v.string(),
  altText: v.optional(v.string()),
  caption: v.optional(v.string()),
});

export const mathContentSectionValidators = {
  text: textContentValidator,
  callout: calloutContentValidator,
  activity: activityContentValidator,
  video: videoContentValidator,
  image: imageContentValidator,
};

const graphingExplorerPropsValidator = v.object({
  title: v.optional(v.string()),
  variant: v.optional(
    v.union(
      v.literal("plot_from_equation"),
      v.literal("compare_functions"),
      v.literal("find_intercepts"),
      v.literal("graph_system"),
      v.literal("explore"),
      v.literal("find_zeros"),
      v.literal("compare"),
      v.literal("rate_of_change"),
    ),
  ),
  responseVariant: v.optional(
    v.union(
      v.literal("quadratic_features"),
      v.literal("table_graph"),
      v.literal("domain_range"),
      v.literal("maximum_value"),
      v.literal("symmetry_graph"),
      v.literal("compare_maximums"),
      v.literal("one_real_solution"),
      v.literal("two_real_solutions"),
      v.literal("estimated_root_intervals"),
    ),
  ),
  equation: v.string(),
  originalEquation: v.optional(v.string()),
  vertex: v.optional(v.array(v.number())),
  yIntercept: v.optional(v.array(v.number())),
  domain: v.optional(v.array(v.number())),
  range: v.optional(v.array(v.number())),
  sum: v.optional(v.number()),
  product: v.optional(v.number()),
  points: v.optional(v.array(v.array(v.number()))),
  comparisonEquation: v.optional(v.string()),
  comparisonQuestion: v.optional(v.string()),
  comparisonAnswer: v.optional(v.union(v.literal("first"), v.literal("second"))),
  linearEquation: v.optional(v.string()),
  // The IM3 pilot keeps the variant generator and grading contract in the
  // server-owned activity document. These fields are optional so existing
  // authored graphing activities remain valid during schema rollout.
  variantParameters: v.optional(v.record(v.string(), v.any())),
  answerSchema: v.optional(v.record(v.string(), v.any())),
  canonicalAnswers: v.optional(v.record(v.string(), v.any())),
  gradingRules: v.optional(
    v.array(
      v.object({
        partId: v.string(),
        ruleType: v.union(
          v.literal("numeric_tolerance"),
          v.literal("exact_match"),
          v.literal("expression_equivalence"),
        ),
        tolerance: v.optional(v.number()),
        maxScore: v.number(),
      }),
    ),
  ),
  replayPolicy: v.optional(v.string()),
  canonicalVariant: v.optional(
    v.object({
      a: v.number(),
      b: v.number(),
      c: v.number(),
    }),
  ),
});

const stepByStepSolverPropsValidator = v.object({
  problemType: v.union(
    v.literal("quadratic_formula"),
    v.literal("factoring"),
    v.literal("completing_the_square"),
    v.literal("square_root_property"),
    v.literal("graphing"),
    v.literal("expression"),
    v.literal("polynomial"),
    v.literal("rate_of_change"),
  ),
  equation: v.string(),
  steps: v.optional(
    v.array(
      v.object({
        id: v.string(),
        description: v.string(),
        expression: v.string(),
        explanation: v.optional(v.string()),
      }),
    ),
  ),
  hints: v.optional(v.array(v.string())),
});

const comprehensionQuizPropsValidator = v.object({
  activityId: v.optional(v.string()),
  questions: v.array(
    v.object({
      id: v.string(),
      type: v.optional(
        v.union(
          v.literal("multiple_choice"),
          v.literal("true_false"),
          v.literal("short_answer"),
          v.literal("select_all"),
        ),
      ),
      prompt: v.string(),
      options: v.optional(v.array(v.string())),
      correctAnswer: v.union(v.string(), v.array(v.string())),
      explanation: v.optional(v.string()),
    }),
  ),
});

const fillInTheBlankPropsValidator = v.object({
  activityId: v.optional(v.string()),
  template: v.string(),
  blanks: v.array(
    v.object({
      id: v.string(),
      correctAnswer: v.string(),
      isMath: v.optional(v.boolean()),
    }),
  ),
  wordBank: v.optional(v.array(v.object({ id: v.string(), text: v.string() }))),
});

const rateOfChangeCalculatorPropsValidator = v.object({
  sourceType: v.union(v.literal("table"), v.literal("function"), v.literal("graph")),
  data: v.record(v.string(), v.any()),
  interval: v.object({ start: v.number(), end: v.number() }),
});

const quadraticFormulaFields = {
  title: v.optional(v.string()),
  prompt: v.string(),
  equation: v.string(),
};

const quadraticFormulaPropsValidator = v.union(
  v.object({
    ...quadraticFormulaFields,
    presentationMode: v.literal("worked"),
    workedSteps: v.array(v.object({ description: v.string(), expression: v.optional(v.string()) })),
  }),
  v.object({
    ...quadraticFormulaFields,
    presentationMode: v.literal("guided"),
    fieldHelp: v.optional(
      v.object({
        discriminant: v.optional(v.string()),
        x1: v.optional(v.string()),
        x2: v.optional(v.string()),
      }),
    ),
  }),
  v.object({ ...quadraticFormulaFields, presentationMode: v.literal("independent") }),
);

const discriminantAnalyzerPropsValidator = v.object({
  equation: v.string(),
  coefficients: v.optional(v.object({ a: v.number(), b: v.number(), c: v.number() })),
});

const statisticalAxes = {
  xLabel: v.string(),
  yLabel: v.string(),
  minimum: v.optional(v.number()),
  maximum: v.optional(v.number()),
};
const discreteStatisticalAxes = {
  ...statisticalAxes,
  kind: v.literal("discrete-bar"),
  categories: v.array(v.union(v.number(), v.string())),
};
const histogramAxes = {
  ...statisticalAxes,
  kind: v.literal("histogram"),
  binEdges: v.array(v.number()),
};

const lesson11PracticePropsValidator = v.object({
  prompt: v.optional(v.string()),
  fields: v.optional(
    v.array(
      v.object({
        id: v.string(),
        label: v.string(),
        hint: v.optional(v.string()),
        options: v.optional(v.array(v.string())),
        reviewText: v.optional(v.literal(true)),
      }),
    ),
  ),
  graph: v.optional(
    v.object({
      domain: v.array(v.number()),
      range: v.array(v.number()),
      axisLabels: v.optional(v.array(v.string())),
      rayFromOrigin: v.optional(v.boolean()),
      sinusoidMidlineFieldId: v.optional(v.string()),
      trigBranches: v.optional(
        v.object({
          kind: v.union(v.literal("tangent"), v.literal("reciprocal")),
          poleFieldIds: v.array(v.string()),
          midlineFieldId: v.string(),
        }),
      ),
      radianTicks: v.optional(v.number()),
      xTickStep: v.optional(v.number()),
      trigModelFieldId: v.optional(v.string()),
      exactPointLabels: v.optional(v.boolean()),
      functions: v.optional(
        v.array(
          v.object({
            expression: v.string(),
            samplingBounds: v.optional(v.array(v.number())),
            label: v.optional(v.string()),
            color: v.optional(v.string()),
            orientation: v.optional(v.literal("horizontal")),
            dashed: v.optional(v.boolean()),
            shade: v.optional(v.union(v.literal("above"), v.literal("below"))),
          }),
        ),
      ),
      points: v.optional(
        v.array(
          v.object({
            x: v.number(),
            y: v.number(),
            label: v.optional(v.boolean()),
            type: v.optional(
              v.union(v.literal("test"), v.literal("openEndpoint"), v.literal("closedEndpoint")),
            ),
          }),
        ),
      ),
      instruction: v.optional(v.string()),
      fitDegree: v.optional(v.union(v.literal(1), v.literal(3), v.literal(4))),
      freePlot: v.optional(v.boolean()),
      discretePoints: v.optional(v.boolean()),
      coordinateEntry: v.optional(v.boolean()),
      findIntersections: v.optional(v.boolean()),
      intersectionDigits: v.optional(v.number()),
      horizontalTargetField: v.optional(v.string()),
      functionFields: v.optional(v.array(v.string())),
      restrictedFunctions: v.optional(
        v.array(
          v.object({
            fieldId: v.string(),
            domainFieldId: v.string(),
            kind: v.union(v.literal("polynomial"), v.literal("squareRoot")),
            showEndpoint: v.optional(v.boolean()),
          }),
        ),
      ),
      radicalFunctions: v.optional(
        v.array(
          v.object({
            fieldId: v.string(),
            domainFieldId: v.optional(v.string()),
            variable: v.optional(
              v.union(
                v.literal("x"),
                v.literal("d"),
                v.literal("t"),
                v.literal("b"),
                v.literal("n"),
                v.literal("v"),
              ),
            ),
          }),
        ),
      ),
      exponentialFunctions: v.optional(
        v.array(
          v.object({
            fieldId: v.string(),
            variable: v.optional(v.string()),
            domainFieldId: v.optional(v.string()),
            label: v.optional(v.string()),
          }),
        ),
      ),
      logarithmicFunctions: v.optional(v.array(v.object({ fieldId: v.string() }))),
      rationalFunctions: v.optional(
        v.array(
          v.object({
            fieldId: v.string(),
            variable: v.optional(v.string()),
            plot: v.optional(v.boolean()),
          }),
        ),
      ),
      rationalAsymptotes: v.optional(
        v.array(
          v.object({
            fieldId: v.string(),
            orientation: v.union(
              v.literal("vertical"),
              v.literal("horizontal"),
              v.literal("slant"),
            ),
            axis: v.optional(v.string()),
          }),
        ),
      ),
      rationalHoles: v.optional(v.array(v.object({ xFieldId: v.string(), yFieldId: v.string() }))),
      functionTables: v.optional(
        v.array(
          v.object({
            orientation: v.optional(v.literal("horizontal")),
            rows: v.array(v.object({ input: v.number(), fieldId: v.string() })),
          }),
        ),
      ),
      polygonSizes: v.optional(v.array(v.number())),
      plotInequality: v.optional(v.boolean()),
      interval: v.optional(
        v.object({
          domain: v.array(v.number()),
          endpoints: v.optional(v.array(v.number())),
          region: v.optional(v.union(v.literal("between"), v.literal("outside"))),
          closed: v.optional(v.boolean()),
        }),
      ),
    }),
  ),
  plot: v.optional(v.boolean()),
  pointCount: v.optional(v.number()),
  quadraticTable: v.optional(v.object({ a: v.number(), b: v.number(), c: v.number() })),
  verification: v.optional(v.string()),
  table: v.optional(
    v.object({
      rows: v.array(v.object({ input: v.string(), fieldId: v.string() })),
    }),
  ),
  zeroTool: v.optional(v.boolean()),
  angleDrawing: v.optional(
    v.object({ angleFieldId: v.string(), revolutionsFieldId: v.optional(v.string()) }),
  ),
  displayAngle: v.optional(v.object({ angle: v.number(), revolutions: v.optional(v.number()) })),
  chartBuilder: v.optional(
    v.union(
      v.object({ ...discreteStatisticalAxes, resultFieldIds: v.array(v.string()) }),
      v.object({ ...histogramAxes, resultFieldIds: v.array(v.string()) }),
    ),
  ),
  referenceChart: v.optional(
    v.union(
      v.object({ ...discreteStatisticalAxes, heights: v.array(v.number()) }),
      v.object({ ...histogramAxes, heights: v.array(v.number()) }),
    ),
  ),
  standardNormalTable: v.optional(v.boolean()),
  normalCdf: v.optional(
    v.object({
      mean: v.number(),
      standardDeviation: v.number(),
      lowerFieldId: v.string(),
      upperFieldId: v.optional(v.string()),
      regionFieldId: v.string(),
    }),
  ),
  normalRegion: v.optional(
    v.object({ lower: v.optional(v.number()), upper: v.optional(v.number()) }),
  ),
  populationStatistics: v.optional(v.array(v.object({ id: v.string(), label: v.string() }))),
  probabilitySimulation: v.optional(
    v.union(
      v.object({
        kind: v.literal("bernoulli"),
        outcome: v.string(),
        runLabel: v.string(),
        requiredFields: v.array(v.string()),
        runs: v.number(),
        probabilityField: v.string(),
        probabilityDivisor: v.optional(v.number()),
        trialsField: v.string(),
        eventLimitField: v.optional(v.string()),
      }),
      v.object({
        kind: v.literal("without-replacement"),
        outcome: v.string(),
        runLabel: v.string(),
        requiredFields: v.array(v.string()),
        runsField: v.string(),
        populationField: v.string(),
        groupField: v.string(),
        drawsField: v.string(),
      }),
    ),
  ),
  familyRegression: v.optional(
    v.object({
      families: v.array(
        v.union(
          v.literal("linear"),
          v.literal("quadratic"),
          v.literal("exponential"),
          v.literal("logarithmic"),
        ),
      ),
      evaluation: v.object({ axis: v.union(v.literal("x"), v.literal("y")), value: v.number() }),
      coefficientPlaces: v.optional(v.number()),
      repeatPoint: v.optional(v.object({ x: v.number(), y: v.number() })),
    }),
  ),
  regression: v.optional(
    v.object({
      points: v.array(v.object({ x: v.number(), y: v.number() })),
      forecastX: v.number(),
    }),
  ),
});

const activityPropsValidator = v.union(
  v.object({
    courseKey: v.union(v.literal("im1"), v.literal("im2")),
    lessonSlug: v.string(),
    prompt: v.string(),
  }),
  precalcProps,
  graphingExplorerPropsValidator,
  stepByStepSolverPropsValidator,
  comprehensionQuizPropsValidator,
  fillInTheBlankPropsValidator,
  rateOfChangeCalculatorPropsValidator,
  discriminantAnalyzerPropsValidator,
  quadraticFormulaPropsValidator,
  lesson11PracticePropsValidator,
);

const phaseSectionContentValidator = v.union(
  textContentValidator,
  calloutContentValidator,
  activityContentValidator,
  videoContentValidator,
  imageContentValidator,
);

const fsrsStateValidator = v.object({
  due: v.union(v.string(), v.number()),
  stability: v.number(),
  difficulty: v.number(),
  elapsed_days: v.number(),
  scheduled_days: v.number(),
  reps: v.number(),
  lapses: v.number(),
  learning_steps: v.optional(v.number()),
  state: v.number(),
  last_review: v.optional(v.union(v.string(), v.number(), v.null())),
});

const gradingConfigValidator = v.object({
  autoGrade: v.boolean(),
  passingScore: v.optional(v.number()),
  partialCredit: v.boolean(),
  partIds: v.optional(v.array(v.string())),
  rubric: v.optional(
    v.array(
      v.object({
        criteria: v.string(),
        points: v.number(),
        partId: v.optional(v.string()),
      }),
    ),
  ),
});

const submissionPartValidator = v.object({
  partId: v.string(),
  rawAnswer: v.any(),
  normalizedAnswer: v.optional(v.string()),
  isCorrect: v.optional(v.boolean()),
  score: v.optional(v.number()),
  maxScore: v.optional(v.number()),
  misconceptionTags: v.optional(v.array(v.string())),
  hintsUsed: v.optional(v.number()),
  revealStepsSeen: v.optional(v.number()),
  changedCount: v.optional(v.number()),
  firstInteractionAt: v.optional(v.string()),
  answeredAt: v.optional(v.string()),
  wallClockMs: v.optional(v.number()),
  activeMs: v.optional(v.number()),
});

const timingSummaryValidator = v.object({
  startedAt: v.string(),
  submittedAt: v.string(),
  wallClockMs: v.number(),
  activeMs: v.number(),
  idleMs: v.number(),
  pauseCount: v.number(),
  focusLossCount: v.number(),
  visibilityHiddenCount: v.number(),
  longestIdleMs: v.optional(v.number()),
  confidence: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
  confidenceReasons: v.optional(v.array(v.string())),
});

const submissionDataValidator = v.object({
  contractVersion: v.literal("practice.v1"),
  activityId: v.string(),
  mode: v.union(
    v.literal("worked_example"),
    v.literal("guided_practice"),
    v.literal("independent_practice"),
    v.literal("assessment"),
    v.literal("teaching"),
  ),
  status: v.union(
    v.literal("draft"),
    v.literal("submitted"),
    v.literal("graded"),
    v.literal("returned"),
  ),
  attemptNumber: v.number(),
  submittedAt: v.string(),
  answers: v.record(v.string(), v.any()),
  parts: v.array(submissionPartValidator),
  artifact: v.optional(v.record(v.string(), v.any())),
  interactionHistory: v.optional(v.array(v.any())),
  analytics: v.optional(v.record(v.string(), v.any())),
  studentFeedback: v.optional(v.string()),
  teacherSummary: v.optional(v.string()),
  timing: v.optional(timingSummaryValidator),
});

export const rationalReview = v.optional(
  v.union(v.literal("restrictions"), v.literal("cancellation"), v.literal("zeros")),
);

export const sharedStep = v.object({
  title: v.string(),
  earlierLesson: v.string(),
  responses: v.array(
    v.object({
      earlierLesson: v.optional(v.string()),
      stage: v.union(v.literal("step"), v.literal("retry"), v.literal("returnTask")),
      prompt: v.string(),
      choice: v.string(),
      correct: v.boolean(),
    }),
  ),
});

export default defineSchema({
  login_attempts: defineTable({
    clearedThrough: v.optional(v.number()),
    username: v.string(),
    requestCount: v.number(),
    windowStart: v.number(),
  })
    .index("by_username", ["username"])
    .index("by_window", ["windowStart"]),
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    settings: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_slug", ["slug"]),

  profiles: defineTable({
    organizationId: v.id("organizations"),
    username: v.string(),
    role: v.union(
      v.literal("student"),
      v.literal("teacher"),
      v.literal("admin"),
      v.literal("parent"),
    ),
    displayName: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    metadata: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_organization", ["organizationId"])
    .index("by_username", ["username"]),

  auth_credentials: defineTable({
    profileId: v.id("profiles"),
    username: v.string(),
    role: v.union(
      v.literal("student"),
      v.literal("teacher"),
      v.literal("admin"),
      v.literal("parent"),
    ),
    organizationId: v.id("organizations"),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    passwordHashIterations: v.number(),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_username", ["username"])
    .index("by_profile", ["profileId"]),

  courses: defineTable({
    courseKey: v.string(),
    title: v.string(),
    sequence: v.number(),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_courseKey", ["courseKey"]),

  // Preserve rows from the single-course app until the backfill is verified.
  classes: defineTable({
    courseKey: v.optional(v.string()),
    teacherId: v.id("profiles"),
    name: v.string(),
    description: v.optional(v.string()),
    academicYear: v.optional(v.string()),
    // The class starts at this module or unit. No value means the first one.
    startUnit: v.optional(v.number()),
    archived: v.boolean(),
    metadata: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_teacher", ["teacherId"])
    .index("by_teacher_course_archived", ["teacherId", "courseKey", "archived"])
    .index("by_course", ["courseKey"]),

  class_enrollments: defineTable({
    classId: v.id("classes"),
    studentId: v.id("profiles"),
    enrolledAt: v.number(),
    status: v.union(v.literal("active"), v.literal("withdrawn"), v.literal("completed")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_class", ["classId"])
    .index("by_student", ["studentId"])
    .index("by_class_and_status", ["classId", "status"])
    .index("by_class_and_student", ["classId", "studentId"]),

  parent_links: defineTable({
    parentId: v.id("profiles"),
    studentId: v.id("profiles"),
    organizationId: v.id("organizations"),
    status: v.union(v.literal("active"), v.literal("revoked"), v.literal("pending")),
    createdBy: v.id("profiles"),
    createdAt: v.number(),
    revokedAt: v.optional(v.number()),
    revokedBy: v.optional(v.id("profiles")),
    metadata: v.optional(v.record(v.string(), v.any())),
  })
    .index("by_parent", ["parentId"])
    .index("by_student", ["studentId"])
    .index("by_parent_and_student", ["parentId", "studentId"]),

  roster_imports: defineTable({
    classId: v.id("classes"),
    importedBy: v.id("profiles"),
    importedAt: v.number(),
    source: v.object({
      fileName: v.optional(v.string()),
      rowCount: v.number(),
    }),
    created: v.number(),
    updated: v.number(),
    skipped: v.number(),
    errors: v.array(
      v.object({
        rowIndex: v.number(),
        column: v.optional(
          v.union(v.literal("name"), v.literal("email"), v.literal("sisId"), v.literal("section")),
        ),
        code: v.union(
          v.literal("missing_required"),
          v.literal("invalid_email"),
          v.literal("duplicate_identifier"),
          v.literal("malformed_row"),
        ),
        message: v.string(),
      }),
    ),
    createdStudentIds: v.array(v.id("profiles")),
  }).index("by_class", ["classId"]),

  class_lessons: defineTable({
    classId: v.id("classes"),
    lessonId: v.id("lessons"),
    assignedAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_class_and_lesson", ["classId", "lessonId"])
    .index("by_lesson", ["lessonId"]),

  lessons: defineTable({
    courseKey: v.optional(v.string()),
    unitNumber: v.number(),
    title: v.string(),
    slug: v.string(),
    description: v.optional(v.string()),
    learningObjectives: v.optional(v.array(v.string())),
    orderIndex: v.number(),
    metadata: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_course_and_slug", ["courseKey", "slug"])
    .index("by_course_unit_order", ["courseKey", "unitNumber", "orderIndex"])
    .index("by_slug", ["slug"])
    .index("by_unit_and_order", ["unitNumber", "orderIndex"]),

  lesson_versions: defineTable({
    lessonId: v.id("lessons"),
    teacherId: v.optional(v.id("profiles")),
    version: v.number(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("review"),
      v.literal("approved"),
      v.literal("published"),
      v.literal("archived"),
    ),
    createdAt: v.number(),
  })
    .index("by_lesson", ["lessonId"])
    .index("by_status", ["status"])
    .index("by_lesson_and_version", ["lessonId", "version"])
    .index("by_teacher", ["teacherId"]),

  phase_versions: defineTable({
    lessonVersionId: v.id("lesson_versions"),
    phaseNumber: v.number(),
    title: v.optional(v.string()),
    estimatedMinutes: v.optional(v.number()),
    phaseType: v.union(
      v.literal("explore"),
      v.literal("vocabulary"),
      v.literal("learn"),
      v.literal("key_concept"),
      v.literal("worked_example"),
      v.literal("guided_practice"),
      v.literal("independent_practice"),
      v.literal("assessment"),
      v.literal("discourse"),
      v.literal("reflection"),
    ),
    metadata: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
  })
    .index("by_lesson_version", ["lessonVersionId"])
    .index("by_lesson_version_and_phase", ["lessonVersionId", "phaseNumber"]),

  phase_sections: defineTable({
    phaseVersionId: v.id("phase_versions"),
    sequenceOrder: v.number(),
    sectionType: v.union(
      v.literal("text"),
      v.literal("callout"),
      v.literal("activity"),
      v.literal("video"),
      v.literal("image"),
    ),
    content: phaseSectionContentValidator,
    createdAt: v.number(),
  })
    .index("by_phase_version", ["phaseVersionId"])
    .index("by_content_activityId", ["content.activityId"])
    .index("by_phase_version_and_sequence", ["phaseVersionId", "sequenceOrder"]),

  competency_standards: defineTable({
    code: v.string(),
    description: v.string(),
    studentFriendlyDescription: v.optional(v.string()),
    category: v.optional(v.string()),
    isActive: v.boolean(),
    createdAt: v.number(),
  }).index("by_code", ["code"]),

  lesson_standards: defineTable({
    lessonVersionId: v.id("lesson_versions"),
    standardId: v.id("competency_standards"),
    isPrimary: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_lesson_version", ["lessonVersionId"])
    .index("by_standard", ["standardId"])
    .index("by_lesson_version_and_standard", ["lessonVersionId", "standardId"]),

  activities: defineTable({
    componentKey: v.string(),
    displayName: v.string(),
    description: v.optional(v.string()),
    props: activityPropsValidator,
    gradingConfig: v.optional(v.union(gradingConfigValidator, precalcGrading)),
    standardId: v.optional(v.id("competency_standards")),
    stableActivityId: v.optional(v.string()),
    masteryNodeId: v.optional(v.string()),
    srsEligible: v.optional(v.boolean()),
    learningEvidenceMode: v.optional(v.literal("worked_example")),
    approval: v.optional(
      v.object({
        status: v.union(
          v.literal("unreviewed"),
          v.literal("approved"),
          v.literal("needs_changes"),
          v.literal("rejected"),
        ),
        contentHash: v.optional(v.string()),
        reviewedAt: v.optional(v.number()),
        reviewedBy: v.optional(v.id("profiles")),
        reviewId: v.optional(v.id("component_reviews")),
      }),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_standard", ["standardId"])
    .index("by_stable_activity_id", ["stableActivityId"]),

  precalc_teacher_ratings: defineTable({
    studentId: v.id("profiles"),
    teacherId: v.id("profiles"),
    standardId: v.id("competency_standards"),
    rating: v.union(v.literal(0), v.literal(1), v.literal(2), v.literal(3), v.literal(4)),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_student_and_teacher_and_standard", ["studentId", "teacherId", "standardId"]),

  student_competency: defineTable({
    studentId: v.id("profiles"),
    standardId: v.id("competency_standards"),
    masteryLevel: v.number(),
    evidenceActivityId: v.optional(v.id("activities")),
    lastUpdated: v.number(),
    createdAt: v.number(),
    updatedBy: v.optional(v.id("profiles")),
  })
    .index("by_student", ["studentId"])
    .index("by_standard", ["standardId"])
    .index("by_student_and_standard", ["studentId", "standardId"]),

  resources: defineTable({
    lessonId: v.optional(v.id("lessons")),
    phaseId: v.optional(v.id("phase_versions")),
    title: v.string(),
    description: v.optional(v.string()),
    resourceType: v.union(
      v.literal("dataset"),
      v.literal("pdf"),
      v.literal("excel"),
      v.literal("link"),
      v.literal("video"),
    ),
    filePath: v.optional(v.string()),
    externalUrl: v.optional(v.string()),
    metadata: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_lesson", ["lessonId"])
    .index("by_phase", ["phaseId"]),

  lesson_responses: defineTable({
    learnerId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
    response: v.string(),
    idempotencyKey: v.optional(v.string()),
    rationalReview,
    writtenReview: v.optional(v.string()),
    createdAt: v.number(),
    score: v.optional(v.number()),
    maxScore: v.optional(v.number()),
    feedback: v.optional(v.string()),
    gradedBy: v.optional(v.id("profiles")),
    gradedAt: v.optional(v.number()),
  })
    .index("by_learner", ["learnerId"])
    .index("by_learner_and_score", ["learnerId", "score"])
    .index("by_learner_and_phase", ["learnerId", "phaseId"])
    .index("by_learner_and_idempotency_key", ["learnerId", "idempotencyKey"]),

  student_progress: defineTable({
    userId: v.id("profiles"),
    phaseId: v.id("phase_versions"),
    status: v.union(
      v.literal("not_started"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("skipped"),
    ),
    startedAt: v.optional(v.number()),
    completedAt: v.optional(v.number()),
    timeSpentSeconds: v.optional(v.number()),
    idempotencyKey: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_phase", ["phaseId"])
    .index("by_user_and_phase", ["userId", "phaseId"])
    .index("by_user_and_idempotency_key", ["userId", "idempotencyKey"]),

  activity_submissions: defineTable({
    courseKey: v.optional(v.literal("precalc")),
    alternate: v.optional(v.literal(true)),
    stableActivityId: v.optional(v.string()),
    createIdempotencyKey: v.optional(v.string()),
    precalcSharedSteps: v.optional(v.array(sharedStep)),
    userId: v.id("profiles"),
    activityId: v.id("activities"),
    submissionData: submissionDataValidator,
    sharedSteps: v.optional(v.array(sharedStepValidator)),
    // New, individually graded questions after a missed step. Preserve the original score.
    stepChecks: v.optional(v.array(submissionDataValidator)),
    sharedStepAt: v.optional(v.number()),
    masteryContractVersion: v.optional(v.literal("learning-evidence.v1")),
    // Server-owned attempt identity. Existing rows remain valid during rollout.
    attemptOrdinal: v.optional(v.number()),
    // The allocated practice variant for one immutable quadratic-formula attempt.
    allocatedVariantKey: v.optional(v.string()),
    // The create request key makes a lost create response recoverable without
    // storing client grading claims.
    idempotencyKey: v.optional(v.string()),
    score: v.optional(v.number()),
    maxScore: v.optional(v.number()),
    feedback: v.optional(v.string()),
    submittedAt: v.number(),
    gradedAt: v.optional(v.number()),
    gradedBy: v.optional(v.id("profiles")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId_and_submissionData_status_and_score", [
      "userId",
      "submissionData.status",
      "score",
    ])
    .index("by_user", ["userId"])
    .index("by_user_and_course", ["userId", "courseKey"])
    .index("by_user_course_attempt_ordinal", ["userId", "courseKey", "attemptOrdinal"])
    .index("by_activity", ["activityId"])
    .index("by_user_and_activity", ["userId", "activityId"])
    .index("by_user_and_create_idempotency_key", ["userId", "createIdempotencyKey"])
    .index("by_user_activity_shared_step", ["userId", "activityId", "sharedStepAt"])
    .index("by_user_activity_attempt_ordinal", ["userId", "activityId", "attemptOrdinal"])
    .index("by_user_activity_idempotency_key", ["userId", "activityId", "idempotencyKey"]),

  learning_evidence: defineTable({
    learnerId: v.id("profiles"),
    submissionId: v.optional(v.id("activity_submissions")),
    contractVersion: v.literal("learning-evidence.v1"),
    nodeId: v.string(),
    activityId: v.string(),
    attemptOrdinal: v.number(),
    origin: v.union(v.literal("teacher_led"), v.literal("mastery_advantage")),
    mode: v.union(
      v.literal("worked_example"),
      v.literal("guided_practice"),
      v.literal("independent_practice"),
      v.literal("assessment"),
      v.literal("teaching"),
    ),
    occurredAt: v.number(),
    gradedEvidence: v.optional(
      v.object({
        isCorrect: v.optional(v.boolean()),
        score: v.optional(v.number()),
        maxScore: v.optional(v.number()),
      }),
    ),
    idempotencyKey: v.string(),
    createdAt: v.number(),
  })
    .index("by_learner", ["learnerId"])
    .index("by_learner_node_origin_mode_occurred_at", [
      "learnerId",
      "nodeId",
      "origin",
      "mode",
      "occurredAt",
    ])
    .index("by_learner_and_node", ["learnerId", "nodeId"])
    .index("by_learner_node_origin", ["learnerId", "nodeId", "origin"])
    .index("by_learner_node_origin_occurred_at", ["learnerId", "nodeId", "origin", "occurredAt"])
    .index("by_learner_and_idempotency_key", ["learnerId", "idempotencyKey"])
    .index("by_learner_and_submission_id", ["learnerId", "submissionId"])
    .index("by_learner_node_activity_origin_attempt", [
      "learnerId",
      "nodeId",
      "activityId",
      "origin",
      "attemptOrdinal",
    ]),

  // A receipt is the durable replay boundary for server-owned submissions.
  // Negative awaiting-exposure receipts are durable as well.
  learning_evidence_receipts: defineTable({
    learnerId: v.id("profiles"),
    submissionId: v.id("activity_submissions"),
    evidenceId: v.optional(v.id("learning_evidence")),
    persisted: v.boolean(),
    masteryApplied: v.boolean(),
    kstApplied: v.boolean(),
    decision: v.object({
      idempotency: v.union(v.literal("new"), v.literal("replay"), v.literal("conflict")),
      exposureState: v.union(v.literal("awaiting_teacher_exposure"), v.literal("introduced")),
      eligible: v.boolean(),
      reason: v.union(
        v.literal("node_not_enabled"),
        v.literal("idempotency_conflict"),
        v.literal("teacher_led"),
        v.literal("awaiting_teacher_exposure"),
        v.literal("ungraded_evidence"),
        v.literal("eligible"),
      ),
      masteryBearing: v.boolean(),
    }),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_learner_and_submission_id", ["learnerId", "submissionId"]),

  student_spreadsheet_responses: defineTable({
    studentId: v.id("profiles"),
    activityId: v.id("activities"),
    spreadsheetData: v.record(v.string(), v.any()),
    isCompleted: v.boolean(),
    attempts: v.number(),
    lastValidationResult: v.optional(
      v.object({
        isValid: v.boolean(),
        errors: v.optional(v.array(v.string())),
      }),
    ),
    submittedAt: v.optional(v.number()),
    draftData: v.optional(v.record(v.string(), v.any())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_activity", ["activityId"])
    .index("by_student_and_activity", ["studentId", "activityId"]),

  activity_completions: defineTable({
    studentId: v.id("profiles"),
    activityId: v.id("activities"),
    lessonId: v.id("lessons"),
    phaseNumber: v.number(),
    completedAt: v.number(),
    idempotencyKey: v.string(),
    completionData: v.optional(
      v.object({
        type: v.optional(v.string()),
        phaseType: v.optional(v.string()),
      }),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_activity", ["activityId"])
    .index("by_lesson", ["lessonId"])
    .index("by_idempotency_key", ["idempotencyKey"])
    .index("by_student_and_activity", ["studentId", "activityId"]),

  component_reviews: defineTable({
    componentKind: v.union(v.literal("example"), v.literal("activity"), v.literal("practice")),
    componentId: v.string(),
    componentKey: v.optional(v.string()),
    componentContentHash: v.string(),
    status: v.union(v.literal("approved"), v.literal("needs_changes"), v.literal("rejected")),
    comment: v.optional(v.string()),
    issueTags: v.optional(v.array(v.string())),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    placement: v.optional(
      v.object({
        lessonId: v.optional(v.string()),
        lessonVersionId: v.optional(v.string()),
        phaseId: v.optional(v.string()),
        phaseNumber: v.optional(v.number()),
        sectionId: v.optional(v.string()),
      }),
    ),
    createdBy: v.id("profiles"),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
    resolvedBy: v.optional(v.id("profiles")),
    resolutionReviewId: v.optional(v.id("component_reviews")),
  })
    .index("by_component", ["componentKind", "componentId"])
    .index("by_status", ["status"])
    .index("by_created_at", ["createdAt"])
    .index("by_resolved", ["resolvedAt"]),

  component_approvals: defineTable({
    componentKind: v.union(v.literal("example"), v.literal("activity"), v.literal("practice")),
    componentId: v.string(),
    componentKey: v.optional(v.string()),
    status: v.union(
      v.literal("unreviewed"),
      v.literal("approved"),
      v.literal("needs_changes"),
      v.literal("rejected"),
    ),
    contentHash: v.optional(v.string()),
    reviewedAt: v.optional(v.number()),
    reviewedBy: v.optional(v.id("profiles")),
    reviewId: v.optional(v.id("component_reviews")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_component", ["componentKind", "componentId"])
    .index("by_status", ["status"]),

  timing_baselines: defineTable({
    variantKey: v.string(),
    sampleCount: v.number(),
    medianActiveMs: v.number(),
    p25ActiveMs: v.optional(v.number()),
    p75ActiveMs: v.optional(v.number()),
    p90ActiveMs: v.optional(v.number()),
    lastComputedAt: v.string(),
    minSamplesMet: v.boolean(),
  })
    .index("by_variant", ["variantKey"])
    .index("by_last_computed", ["lastComputedAt"]),

  practice_variants: defineTable({
    courseKey: v.optional(v.string()),
    variantKey: v.string(),
    // Widen-only legacy identity retained until the post-cutover narrowing task.
    legacyProblemFamilyId: v.optional(v.string()),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    sourceTimestamp: v.optional(v.number()),
    componentKey: v.string(),
    displayName: v.string(),
    description: v.string(),
    objectiveIds: v.array(v.string()),
    difficulty: v.string(),
    metadata: v.optional(v.record(v.string(), v.any())),
  })
    .index("by_course_and_variantKey", ["courseKey", "variantKey"])
    .index("by_variantKey", ["variantKey"])
    .index("by_componentKey", ["componentKey"])
    .index("by_objectiveId", ["objectiveIds"]),

  practice_items: defineTable({
    practiceItemId: v.string(),
    activityId: v.id("activities"),
    variantKey: v.string(),
    legacyProblemFamilyId: v.optional(v.string()),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    sourceTimestamp: v.optional(v.number()),
    variantLabel: v.string(),
  })
    .index("by_activityId", ["activityId"])
    .index("by_variantKey", ["variantKey"]),

  objective_policies: defineTable({
    standardId: v.id("competency_standards"),
    policy: v.string(),
    courseKey: v.string(),
    priority: v.number(),
  })
    .index("by_standardId", ["standardId"])
    .index("by_standardId_and_courseKey", ["standardId", "courseKey"])
    .index("by_courseKey", ["courseKey"]),

  srs_cards: defineTable({
    studentId: v.id("profiles"),
    objectiveId: v.string(),
    // During the widened window every historical identity remains readable.
    // New writes populate all three fields; the v3.2 adapter resolves the
    // canonical key with variantKey > legacyProblemFamilyId > problemFamilyId.
    variantKey: v.optional(v.string()),
    legacyProblemFamilyId: v.optional(v.string()),
    problemFamilyId: v.optional(v.string()),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    sourceTimestamp: v.optional(v.number()),
    stability: v.number(),
    difficulty: v.number(),
    state: srsCardStateLiteralValidator,
    dueDate: v.string(),
    elapsedDays: v.number(),
    scheduledDays: v.number(),
    reps: v.number(),
    lapses: v.number(),
    lastReview: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_student_and_due", ["studentId", "dueDate"])
    .index("by_objective", ["objectiveId"])
    .index("by_student_and_objective", ["studentId", "objectiveId"])
    .index("by_variant", ["variantKey"])
    .index("by_student_and_variant", ["studentId", "variantKey"])
    .index("by_student_objective_and_variant", ["studentId", "objectiveId", "variantKey"])
    .index("by_legacy_problem_family", ["legacyProblemFamilyId"])
    .index("by_historic_problem_family", ["problemFamilyId"])
    .index("by_migration_version", ["migrationVersion"]),

  srs_review_log: defineTable({
    cardId: v.id("srs_cards"),
    studentId: v.id("profiles"),
    rating: srsRatingValidator,
    reviewId: v.optional(v.string()),
    submissionId: v.optional(v.string()),
    evidence: srsEvidenceValidator,
    stateBefore: srsCardStatePickValidator,
    stateAfter: srsCardStatePickValidator,
    // Widen-only: historical and administrative reset rows remain valid.
    paramsVersion: v.optional(v.string()),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    sourceTimestamp: v.optional(v.number()),
    reviewedAt: v.number(),
  })
    .index("by_card", ["cardId"])
    .index("by_student", ["studentId"])
    .index("by_student_and_reviewed_at", ["studentId", "reviewedAt"]),

  srs_sessions: defineTable({
    studentId: v.id("profiles"),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    plannedCards: v.number(),
    completedCards: v.number(),
    config: sessionConfigValidator,
    runtimeMode: v.optional(srsRuntimeModeValidator),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    reviewLoadState: v.optional(srsReviewLoadStateValidator),
  })
    .index("by_student", ["studentId"])
    .index("by_student_and_status", ["studentId", "completedAt"]),

  study_sessions: defineTable({
    attemptId: v.optional(v.string()),
    userId: v.id("profiles"),
    activityType: v.union(
      v.literal("flashcards"),
      v.literal("matching"),
      v.literal("speed_round"),
      v.literal("srs_review"),
      v.literal("practice_test"),
    ),
    curriculumScope: v.object({
      type: v.union(v.literal("all_units"), v.literal("module")),
      moduleNumber: v.optional(v.number()),
    }),
    results: v.object({
      itemsSeen: v.number(),
      itemsCorrect: v.number(),
      itemsIncorrect: v.number(),
      durationSeconds: v.number(),
    }),
    startedAt: v.number(),
    endedAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_attempt", ["userId", "attemptId"])
    .index("by_user_and_activity", ["userId", "activityType"])
    .index("by_user_and_started", ["userId", "startedAt"]),

  // Supplemental IM3 checks are practice only. Keep them separate from assessments.
  prerequisite_attempts: defineTable({
    userId: v.id("profiles"),
    courseKey: v.string(),
    pair: v.string(),
    stage: v.union(v.literal("check"), v.literal("practice"), v.literal("retry")),
    answers: v.array(v.string()),
    correct: v.array(v.boolean()),
    attemptId: v.string(),
    submittedAt: v.number(),
  })
    .index("by_user_and_attempt", ["userId", "attemptId"])
    .index("by_user_and_course", ["userId", "courseKey"])
    .index("by_user_and_course_and_pair_and_stage", ["userId", "courseKey", "pair", "stage"]),

  // One independent first answer to one question of a graph skill. All mastery is calculated
  // from these rows. The server selects the form, which is the seed of the question.
  // The version names the question generator.
  skill_answers: defineTable({
    studentId: v.id("profiles"),
    courseKey: v.string(),
    reason: v.union(
      v.literal("review"),
      v.literal("class"),
      v.literal("check"),
      v.literal("repair"),
      v.literal("return"),
      // The teacher gave a question on paper, because the student used all the questions.
      v.literal("teacher"),
    ),
    skillId: v.string(),
    // For a teacher question, "version" is 0 and "form" counts these questions for the skill.
    form: v.number(),
    version: v.number(),
    // Earlier paper results do not identify a specific question type.
    paperTask: v.optional(v.union(v.literal("first"), v.literal("second"))),
    // No answers: the student selected "I do not know this yet".
    answers: v.array(v.string()),
    correct: v.array(v.boolean()),
    submittedAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_student_and_skill", ["studentId", "skillId"])
    .index("by_student_and_course", ["studentId", "courseKey"]),

  im3_skill_attempts: defineTable({
    userId: v.id("profiles"),
    attemptId: v.string(),
    id: v.string(),
    form: v.number(),
    // Earlier attempts have the form but no generator version.
    version: v.optional(v.number()),
    answers: v.array(v.string()),
    correct: v.array(v.boolean()),
    submittedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_attempt", ["userId", "attemptId"])
    .index("by_user_and_id_and_form", ["userId", "id", "form"]),

  practice_test_results: defineTable({
    attemptId: v.optional(v.string()),
    userId: v.id("profiles"),
    moduleNumber: v.number(),
    lessonsTested: v.array(v.string()),
    questionCount: v.number(),
    score: v.number(),
    perLessonBreakdown: v.array(
      v.object({
        lessonId: v.string(),
        lessonTitle: v.string(),
        correct: v.number(),
        total: v.number(),
      }),
    ),
    completedAt: v.number(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_attempt", ["userId", "attemptId"])
    .index("by_user_and_module", ["userId", "moduleNumber"])
    .index("by_user_and_completed", ["userId", "completedAt"]),

  term_mastery: defineTable({
    userId: v.id("profiles"),
    termSlug: v.string(),
    masteryScore: v.number(),
    proficiencyBand: v.union(
      v.literal("new"),
      v.literal("learning"),
      v.literal("familiar"),
      v.literal("mastered"),
    ),
    seenCount: v.number(),
    correctCount: v.number(),
    incorrectCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_term", ["userId", "termSlug"]),

  due_reviews: defineTable({
    lastRatingId: v.optional(v.string()),
    appliedReviewIds: v.optional(v.array(v.string())),
    userId: v.id("profiles"),
    termSlug: v.string(),
    scheduledFor: v.number(),
    fsrsState: fsrsStateValidator,
    isDue: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_term", ["userId", "termSlug"])
    .index("by_user_and_due", ["userId", "isDue", "scheduledFor"]),

  study_preferences: defineTable({
    userId: v.id("profiles"),
    preferences: v.record(v.string(), v.any()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  placement_results: defineTable({
    studentId: v.id("profiles"),
    nodeId: v.string(),
    masteryEstimate: v.number(),
    confidence: v.union(v.literal("low"), v.literal("medium")),
    source: v.string(),
    evidenceType: v.optional(placementEvidenceTypeValidator),
    provenance: v.optional(v.string()),
    sourceTimestamp: v.optional(v.number()),
    migrationVersion: v.optional(srsRuntimeMigrationVersionValidator),
    synthesizedCardId: v.optional(v.id("srs_cards")),
    createdAt: v.number(),
  })
    .index("by_student", ["studentId"])
    .index("by_student_and_node", ["studentId", "nodeId"])
    .index("by_student_and_createdAt", ["studentId", "createdAt"])
    .index("by_migration_version", ["migrationVersion"]),

  // Only internal functions change these controls. Client arguments never
  // select a runtime mode or authorize cutover/rollback.
  srs_runtime_controls: defineTable({
    scope: v.literal("im3"),
    mode: srsRuntimeModeValidator,
    migrationVersion: srsRuntimeMigrationVersionValidator,
    approvedAt: v.optional(v.number()),
    updatedAt: v.number(),
  })
    .index("by_scope", ["scope"])
    .index("by_mode", ["mode"]),

  // Store stable fingerprints and divergence classes, never learner answers or
  // raw queue/recommendation payloads.
  srs_runtime_comparisons: defineTable({
    subject: srsComparisonSubjectValidator,
    classification: srsDivergenceClassValidator,
    explanationKey: v.string(),
    v2Fingerprint: v.string(),
    v3Fingerprint: v.string(),
    migrationVersion: srsRuntimeMigrationVersionValidator,
    observedAt: v.number(),
  })
    .index("by_subject_and_observed_at", ["subject", "observedAt"])
    .index("by_classification_and_observed_at", ["classification", "observedAt"]),

  // App-visible summary only; the migrations component owns cursors, retries,
  // and workers. This table makes execution status auditable without copying
  // any migration data payload.
  srs_migration_runs: defineTable({
    migrationName: v.string(),
    status: srsMigrationRunStatusValidator,
    dryRun: v.boolean(),
    processed: v.number(),
    changed: v.number(),
    failed: v.number(),
    cursor: v.optional(v.string()),
    startedAt: v.number(),
    updatedAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_migration_name", ["migrationName"])
    .index("by_status_and_updated_at", ["status", "updatedAt"]),

  chatbot_rate_limits: defineTable({
    userId: v.id("profiles"),
    requestCount: v.number(),
    windowStart: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  edge_calibration: defineTable({
    edgeId: v.string(),
    alpha: v.number(),
    beta: v.number(),
    lastUpdated: v.number(),
    status: v.union(v.literal("confirmed"), v.literal("refuted"), v.literal("untested")),
  }).index("by_edge", ["edgeId"]),

  calibration_review_queue: defineTable({
    edgeId: v.string(),
    contingencyTable: v.object({
      proficientAProficientB: v.number(),
      proficientANotProficientB: v.number(),
      notProficientAProficientB: v.number(),
      notProficientANotProficientB: v.number(),
    }),
    authoredWeight: v.number(),
    authoredConfidence: v.string(),
    calibratedWeight: v.number(),
    calibratedConfidence: v.string(),
    divergence: v.number(),
    flaggedAt: v.number(),
  })
    .index("by_edge", ["edgeId"])
    .index("by_flagged_at", ["flaggedAt"]),

  student_misconception_state: defineTable({
    studentId: v.string(),
    misconceptionId: v.string(),
    status: misconceptionLifecycleStatusValidator,
    severity: misconceptionSeverityValidator,
    cleanStreak: v.number(),
    firstDetectedAt: v.number(),
    lastUpdatedAt: v.number(),
    affectedSkills: v.array(v.string()),
  })
    .index("by_student_misconception", ["studentId", "misconceptionId"])
    .index("by_student_status", ["studentId", "status"]),
});
