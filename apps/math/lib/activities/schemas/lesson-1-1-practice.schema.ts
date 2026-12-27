import { z } from "zod";

const pointSchema = z.object({ x: z.number(), y: z.number() }).strict();

const statisticalAxes = {
  xLabel: z.string(),
  yLabel: z.string(),
  minimum: z.number().optional(),
  maximum: z.number().optional(),
};
const discreteStatisticalAxes = {
  ...statisticalAxes,
  kind: z.literal("discrete-bar"),
  categories: z
    .array(z.union([z.number(), z.string()]))
    .min(1)
    .max(20),
};
const histogramAxes = {
  ...statisticalAxes,
  kind: z.literal("histogram"),
  binEdges: z.array(z.number()).min(2).max(21),
};

export const lesson11PracticePropsSchema = z
  .object({
    prompt: z.string().optional(),
    fields: z
      .array(
        z
          .object({
            id: z.string(),
            label: z.string(),
            hint: z.string().optional(),
            options: z.array(z.string().min(1)).min(2).max(8).optional(),
            reviewText: z.literal(true).optional(),
          })
          .strict(),
      )
      .optional(),
    graph: z
      .object({
        domain: z.tuple([z.number(), z.number()]),
        range: z.tuple([z.number(), z.number()]),
        rayFromOrigin: z.boolean().optional(),
        sinusoidMidlineFieldId: z.string().optional(),
        trigBranches: z
          .object({
            kind: z.enum(["tangent", "reciprocal"]),
            poleFieldIds: z.array(z.string()).min(2).max(3),
            midlineFieldId: z.string(),
          })
          .strict()
          .optional(),
        radianTicks: z.number().int().min(1).max(12).optional(),
        xTickStep: z.number().positive().optional(),
        trigModelFieldId: z.string().optional(),
        axisLabels: z.tuple([z.string(), z.string()]).optional(),
        exactPointLabels: z.boolean().optional(),
        functions: z
          .array(
            z
              .object({
                expression: z.string(),
                label: z.string().optional(),
                samplingBounds: z.tuple([z.number(), z.number()]).optional(),
                color: z.string().optional(),
                orientation: z.literal("horizontal").optional(),
                dashed: z.boolean().optional(),
                shade: z.enum(["above", "below"]).optional(),
              })
              .strict(),
          )
          .optional(),
        points: z
          .array(
            pointSchema
              .extend({
                label: z.boolean().optional(),
                type: z.enum(["test", "openEndpoint", "closedEndpoint"]).optional(),
              })
              .strict(),
          )
          .optional(),
        instruction: z.string().optional(),
        fitDegree: z.union([z.literal(1), z.literal(3), z.literal(4)]).optional(),
        freePlot: z.boolean().optional(),
        discretePoints: z.boolean().optional(),
        coordinateEntry: z.boolean().optional(),
        findIntersections: z.boolean().optional(),
        intersectionDigits: z.number().int().min(0).max(6).optional(),
        horizontalTargetField: z.string().optional(),
        functionFields: z.array(z.string()).optional(),
        restrictedFunctions: z
          .array(
            z
              .object({
                fieldId: z.string(),
                domainFieldId: z.string(),
                kind: z.enum(["polynomial", "squareRoot"]),
                showEndpoint: z.boolean().optional(),
              })
              .strict(),
          )
          .optional(),
        radicalFunctions: z
          .array(
            z
              .object({
                fieldId: z.string(),
                domainFieldId: z.string().optional(),
                variable: z.enum(["x", "d", "t", "b", "n", "v"]).optional(),
              })
              .strict(),
          )
          .optional(),
        exponentialFunctions: z
          .array(
            z
              .object({
                fieldId: z.string(),
                variable: z
                  .string()
                  .regex(/^[a-z]$/)
                  .optional(),
                domainFieldId: z.string().optional(),
                label: z.string().optional(),
              })
              .strict(),
          )
          .optional(),
        logarithmicFunctions: z.array(z.object({ fieldId: z.string() }).strict()).optional(),
        rationalFunctions: z
          .array(
            z
              .object({
                fieldId: z.string(),
                variable: z
                  .string()
                  .regex(/^[A-Za-z]$/)
                  .optional(),
                plot: z.boolean().optional(),
              })
              .strict(),
          )
          .optional(),
        rationalAsymptotes: z
          .array(
            z
              .object({
                fieldId: z.string(),
                orientation: z.enum(["vertical", "horizontal", "slant"]),
                axis: z
                  .string()
                  .regex(/^[A-Za-z]$/)
                  .optional(),
              })
              .strict(),
          )
          .optional(),
        rationalHoles: z
          .array(z.object({ xFieldId: z.string(), yFieldId: z.string() }).strict())
          .optional(),
        functionTables: z
          .array(
            z
              .object({
                orientation: z.literal("horizontal").optional(),
                rows: z.array(z.object({ input: z.number(), fieldId: z.string() }).strict()),
              })
              .strict(),
          )
          .optional(),
        polygonSizes: z.tuple([z.number().int().min(3), z.number().int().min(3)]).optional(),
        plotInequality: z.boolean().optional(),
        interval: z
          .object({
            domain: z.tuple([z.number(), z.number()]),
            endpoints: z.array(z.number()).max(2).optional(),
            region: z.enum(["between", "outside"]).optional(),
            closed: z.boolean().optional(),
          })
          .strict()
          .optional(),
      })
      .strict()
      .optional(),
    quadraticTable: z.object({ a: z.number(), b: z.number(), c: z.number() }).strict().optional(),
    plot: z.boolean().optional(),
    pointCount: z.number().optional(),
    verification: z.string().optional(),
    table: z
      .object({
        rows: z.array(z.object({ input: z.string(), fieldId: z.string() }).strict()),
      })
      .strict()
      .optional(),
    zeroTool: z.boolean().optional(),
    angleDrawing: z
      .object({ angleFieldId: z.string(), revolutionsFieldId: z.string().optional() })
      .strict()
      .optional(),
    displayAngle: z
      .object({ angle: z.number(), revolutions: z.number().int().optional() })
      .strict()
      .optional(),
    chartBuilder: z
      .union([
        z.object({ ...discreteStatisticalAxes, resultFieldIds: z.array(z.string()) }).strict(),
        z.object({ ...histogramAxes, resultFieldIds: z.array(z.string()) }).strict(),
      ])
      .optional(),
    referenceChart: z
      .union([
        z.object({ ...discreteStatisticalAxes, heights: z.array(z.number()) }).strict(),
        z.object({ ...histogramAxes, heights: z.array(z.number()) }).strict(),
      ])
      .optional(),
    standardNormalTable: z.boolean().optional(),
    normalCdf: z
      .object({
        mean: z.number(),
        standardDeviation: z.number().positive(),
        lowerFieldId: z.string(),
        upperFieldId: z.string().optional(),
        regionFieldId: z.string(),
      })
      .strict()
      .optional(),
    normalRegion: z
      .object({ lower: z.number().optional(), upper: z.number().optional() })
      .strict()
      .optional(),
    populationStatistics: z
      .array(z.object({ id: z.string(), label: z.string() }).strict())
      .min(1)
      .max(2)
      .optional(),
    probabilitySimulation: z
      .discriminatedUnion("kind", [
        z
          .object({
            kind: z.literal("bernoulli"),
            outcome: z.string().min(1),
            runLabel: z.string().min(1),
            requiredFields: z.array(z.string()).min(1),
            runs: z.number().int().min(1).max(1000),
            probabilityField: z.string().min(1),
            probabilityDivisor: z.number().positive().optional(),
            trialsField: z.string().min(1),
            eventLimitField: z.string().min(1).optional(),
          })
          .strict(),
        z
          .object({
            kind: z.literal("without-replacement"),
            outcome: z.string().min(1),
            runLabel: z.string().min(1),
            requiredFields: z.array(z.string()).min(1),
            runsField: z.string().min(1),
            populationField: z.string().min(1),
            groupField: z.string().min(1),
            drawsField: z.string().min(1),
          })
          .strict(),
      ])
      .optional(),
    familyRegression: z
      .object({
        families: z
          .array(z.enum(["linear", "quadratic", "exponential", "logarithmic"]))
          .min(1)
          .max(4),
        evaluation: z.object({ axis: z.enum(["x", "y"]), value: z.number() }).strict(),
        coefficientPlaces: z.number().int().min(0).max(8).optional(),
        repeatPoint: pointSchema.optional(),
      })
      .strict()
      .optional(),
    regression: z
      .object({
        points: z.array(pointSchema).min(5),
        forecastX: z.number(),
      })
      .strict()
      .optional(),
  })
  .strict();

export type Lesson11PracticeProps = z.infer<typeof lesson11PracticePropsSchema>;
