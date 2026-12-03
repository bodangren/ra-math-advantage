import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import type { ModelFamily, ModelFamilyRegression } from "@/lib/activities/model-family-regression";

type EvaluationConfig = { axis: "x" | "y"; value: number };

type Props = {
  candidates: ModelFamily[];
  fits: Partial<Record<ModelFamily, ModelFamilyRegression | null>>;
  chosenFamily?: ModelFamily;
  onFit: (family: ModelFamily) => void;
  onSelect: (family: ModelFamily) => void;
  evaluationConfig?: EvaluationConfig;
  computedResult?: number | null;
  onEvaluate?: () => void;
  coefficientPlaces?: number;
};

const familyLabels: Record<ModelFamily, string> = {
  linear: "Linear",
  quadratic: "Quadratic",
  exponential: "Exponential",
  logarithmic: "Logarithmic",
};

function rounded(value: number, places?: number) {
  return (
    places === undefined ? Number(value.toPrecision(6)).toString() : value.toFixed(places)
  ).replace(/e([+-]?\d+)/, "\\times 10^{$1}");
}

function displayEquation(fit: ModelFamilyRegression, places?: number) {
  if (fit.family === "exponential") {
    return `f(x)\\approx${rounded(fit.scale, places)}\\left(${rounded(fit.growth, places)}\\right)^x`;
  }
  if (fit.family === "logarithmic") {
    const sign = fit.slope < 0 ? "-" : "+";
    const intercept = rounded(fit.intercept, places);
    const slope = rounded(Math.abs(fit.slope), places);
    return `f(x)\\approx${intercept}${sign}${slope}\\ln(x)`;
  }
  const [constant = 0, linear = 0, quadratic = 0] = fit.coefficients;
  const terms = [
    { coefficient: quadratic, factor: "x^2" },
    { coefficient: linear, factor: "x" },
    { coefficient: constant, factor: "" },
  ].filter(({ coefficient }) => coefficient !== 0);
  const body = terms
    .map(({ coefficient, factor }, index) => {
      const sign = coefficient < 0 ? "-" : index === 0 ? "" : "+";
      return `${sign}${rounded(Math.abs(coefficient), places)}${factor ? `\\,${factor}` : ""}`;
    })
    .join("");
  return `f(x)\\approx${body || "0"}`;
}

function statistic(value: number | null | undefined) {
  return value == null || !Number.isFinite(value)
    ? "Unavailable"
    : Number(value.toPrecision(6)).toString();
}

export function ModelFamilyRegressionControls({
  candidates,
  fits,
  chosenFamily,
  onFit,
  onSelect,
  evaluationConfig,
  computedResult,
  onEvaluate,
  coefficientPlaces,
}: Props) {
  const selectedFit = chosenFamily ? fits[chosenFamily] : undefined;
  const comparedFits = candidates.every((family) => Object.hasOwn(fits, family));

  return (
    <fieldset className="w-full min-w-0 space-y-4">
      <legend className="font-medium">Regression models</legend>
      <p>
        {candidates.length === 1
          ? "Fit the logarithmic model. Then evaluate it at the requested value."
          : "Run each model fit. Then select a fitted model to use."}
      </p>
      <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2">
        {candidates.map((family) => {
          const fit = fits[family];
          const hasRun = Object.prototype.hasOwnProperty.call(fits, family);
          return (
            <section key={family} className="min-w-0 rounded-md border p-3 space-y-2">
              <h3 className="font-medium">{familyLabels[family]} model</h3>
              {fit ? (
                <>
                  <div
                    className="max-w-full overflow-x-auto"
                    aria-label={`${familyLabels[family]} equation`}
                  >
                    <LessonMarkdownRenderer
                      content={`$${displayEquation(fit, coefficientPlaces)}$`}
                    />
                  </div>
                  <p className="text-sm tabular-nums">
                    R² on original y-values: {statistic(fit.rSquaredOriginal)}
                  </p>
                  {fit.family === "exponential" ? (
                    <p className="text-sm tabular-nums">
                      R² on log y-values: {statistic(fit.rSquaredLog)}
                    </p>
                  ) : null}
                </>
              ) : hasRun ? (
                <p role="status">Fit unavailable for these data.</p>
              ) : (
                <p>Fit not run.</p>
              )}
              <button
                type="button"
                className="block min-h-11 underline"
                onClick={() => onFit(family)}
              >
                Run {familyLabels[family].toLowerCase()} fit
              </button>
              {fit && candidates.length > 1 && (
                <button
                  type="button"
                  className="block min-h-11 underline"
                  aria-pressed={chosenFamily === family}
                  disabled={!comparedFits}
                  onClick={() => onSelect(family)}
                >
                  {chosenFamily === family
                    ? "Selected model"
                    : `Select ${familyLabels[family]} model`}
                </button>
              )}
            </section>
          );
        })}
      </div>
      {chosenFamily && selectedFit && evaluationConfig && onEvaluate ? (
        <div className="space-y-2">
          <button type="button" className="block min-h-11 underline" onClick={onEvaluate}>
            {evaluationConfig.axis === "x"
              ? `Evaluate selected model at x = ${evaluationConfig.value}`
              : `Estimate where selected model reaches y = ${evaluationConfig.value}`}
          </button>
          {computedResult === null && <p role="status">No solution appears in the graph window.</p>}
          {computedResult != null ? (
            <p role="status">
              {evaluationConfig.axis === "x"
                ? `Predicted y-value at x = ${evaluationConfig.value}: ${statistic(computedResult)}`
                : `Estimated x-value where y = ${evaluationConfig.value}: ${statistic(computedResult)}`}
            </p>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  );
}
