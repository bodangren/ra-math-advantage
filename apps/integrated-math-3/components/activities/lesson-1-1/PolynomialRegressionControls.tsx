import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import type { PolynomialRegression } from "@/lib/activities/polynomial-regression";

export const polynomialDegrees = [1, 2, 3, 4] as const;
export type PolynomialDegree = (typeof polynomialDegrees)[number];

type Props = {
  fits: Partial<Record<PolynomialDegree, PolynomialRegression>>;
  degree?: PolynomialDegree;
  forecastX: number;
  showEstimate: boolean;
  onFit: (degree: PolynomialDegree) => void;
  onEstimate: () => void;
};

function equation(coefficients: number[]) {
  return coefficients
    .map((coefficient, power) => {
      const magnitude = Number(Math.abs(coefficient).toPrecision(8))
        .toString()
        .replace(/e([+-]?\d+)/, "\\times 10^{$1}");
      const term = power === 0 ? "" : power === 1 ? "x" : `x^{${power}}`;
      return `${coefficient < 0 ? "-" : "+"}${magnitude}${term}`;
    })
    .reverse()
    .join("")
    .replace(/^\+/, "");
}

export function PolynomialRegressionControls({
  fits,
  degree,
  forecastX,
  showEstimate,
  onFit,
  onEstimate,
}: Props) {
  const fit = degree && fits[degree];
  return (
    <fieldset className="space-y-3">
      <legend className="font-medium">Polynomial regression</legend>
      <table className="w-full max-w-lg border-collapse text-left">
        <thead>
          <tr>
            <th scope="col">Model degree</th>
            <th scope="col">R²</th>
            <th scope="col">Run fit</th>
          </tr>
        </thead>
        <tbody>
          {polynomialDegrees.map((option) => (
            <tr key={option} className="border-b">
              <th scope="row">{option}</th>
              <td className="tabular-nums">{fits[option]?.rSquared?.toFixed(5) ?? "—"}</td>
              <td>
                <button
                  type="button"
                  className="underline py-2"
                  aria-pressed={degree === option}
                  onClick={() => onFit(option)}
                >
                  Fit degree {option}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {fit && (
        <>
          <p>Selected degree {degree}</p>
          <LessonMarkdownRenderer content={`$f(x)\\approx${equation(fit.coefficients)}$`} />
          <button type="button" className="underline" onClick={onEstimate}>
            Evaluate at x = {forecastX}
          </button>
          {showEstimate && (
            <p role="status">
              Prediction at x = {forecastX}: {Number(fit.evaluate(forecastX).toPrecision(10))}
            </p>
          )}
        </>
      )}
    </fieldset>
  );
}
