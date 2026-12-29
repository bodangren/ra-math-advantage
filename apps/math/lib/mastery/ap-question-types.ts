import type { Result } from "./state";

/**
 * For an AP objective with one skill, distinguish two tasks within that skill.
 * The form is the original generator seed. Skipping a used form does not renumber it.
 * Lesson checks use the first task unless they explicitly require the other operation.
 */
export function secondTask(code: string, { question, version }: Result) {
  if (!question.startsWith("daily.")) {
    if (code === "1.11.C") return question.startsWith("math.im3.lesson.2.5.example-");
    return (
      code === "3.5.A" &&
      question.startsWith(
        "im3-skill.math.us-hs.skill.write-and-graph-sinusoidal-function-transformations.",
      )
    );
  }
  return secondDailyTask(code, Number(question.slice(6)), version ?? 0);
}

export function secondDailyTask(code: string, form: number, version: number) {
  switch (code) {
    case "1.2.A":
      return form % 3 !== 0; // Compare speed as well as signed rate.
    case "1.3.A": // Recover a missing value from a rate.
    case "2.6.A": // Recover intercepts from points at nonzero inputs.
      return version >= 5 && form % 3 === 1;
    case "1.5.B":
      return form % 3 === 2; // Evaluate at opposite inputs.
    case "1.10.A":
      return form % 4 === 2; // Compare multiplicities.
    case "1.11.B":
      return form % 4 === 3; // Divide by a quadratic.
    case "1.11.C":
      return form % 3 === 0; // Expand every term of the binomial power.
    case "1.12.A":
      return form % 5 === 4; // Compose the ordered changes into a rule for any function.
    case "1.13.A":
      return form % 3 === 2; // Compare unequal intervals.
    case "1.13.B":
      return Math.floor(form / 12) % 2 === 1; // Identify a change that invalidates a model.
    case "1.14.A": // Fit a cubic.
    case "1.14.B": // Exclude unavailable units from the denominator.
    case "1.14.C":
      return form % 3 === 2; // Convert the year to the model input.
    case "2.1.A":
      return form % 2 === 0; // The arithmetic check also asks for the domain.
    case "2.1.B":
      return form % 2 === 1; // Select a discrete domain.
    case "2.2.A":
      return form % 3 === 2; // Convert a divisor to a ratio.
    case "2.2.B":
      return form % 3 === 2; // Compare predictions.
    case "2.3.A":
      return form % 2 === 1; // Infer a rule from end behavior.
    case "2.4.A":
      return form % 3 === 2; // Replace a shift with a dilation.
    case "2.5.B":
      return form % 5 === 3; // Compare models.
    case "2.6.B":
      return form % 3 === 1; // Count shortages from residual signs.
    case "2.7.A":
      return form % 3 !== 0; // Compose three functions.
    case "2.7.C":
      return form % 2 === 1; // Compose an exponential and a quadratic.
    case "2.8.A":
      return form % 3 === 1; // Restrict the domain.
    case "2.13.B":
      return form % 4 === 1; // Invert a logarithm.
    case "2.14.A":
      return form % 2 === 1; // Normalize the reference ratio.
    case "2.15.A":
      return form % 3 === 1; // Compare slopes across unequal intervals.
    case "2.15.B":
      return form % 3 !== 1; // Interpolate or extrapolate on the log scale.
    case "3.1.A":
      return form % 4 === 2; // Plot smooth motion at quarter turns.
    case "3.1.B":
      return form % 2 === 1; // Identify equivalent inputs in a cycle with two peaks.
    case "3.4.A":
      return form % 4 === 1; // Reduce an angle and find both heights.
    case "3.5.A":
      return form % 4 !== 0; // Derive the period from extrema.
    case "3.7.A":
      return form % 5 === 1 || form % 5 === 4; // Convert a frequency to a period.
    case "3.8.A":
      return form % 2 === 0; // Build a slope table.
    case "3.8.B":
      return form % 3 === 2; // Count zeros and poles.
    case "3.8.C": // Reconstruct the transformation from a branch.
    case "3.13.A":
      return version >= 5 && form % 2 === 1; // Find a negative-radius representation.
    case "3.11.A":
      return form % 2 === 1; // Construct turning points and asymptotes.
    case "3.15.A":
      return form % 4 === 3; // Check for a pole crossing.
    case "4.1.A":
      return form % 5 === 2 || form % 5 === 4; // Find an extremum.
    case "4.2.A":
      return form % 4 >= 2; // Compare extrema on a bounded domain.
    case "4.3.A":
      return form % 4 === 1; // Compare two time intervals.
    case "4.5.A":
      return form % 4 === 3; // Test whether the relation is a function.
    case "4.5.B":
      return form % 2 === 1; // Estimate a tangent slope.
    case "4.8.A":
      return form % 3 === 1; // Recover Cartesian components.
    case "4.8.B":
      return form % 4 === 2; // Determine a return displacement.
    case "4.8.C":
      return form % 5 === 3; // Rescale a unit vector.
    case "4.9.A":
      return form % 5 === 0 || form % 5 === 3; // Start from velocity instead of positions.
    case "4.10.A":
      return form % 5 === 3; // Compare both product orders.
    case "4.11.A":
      return form % 3 === 2; // Verify an inverse by multiplication.
    case "4.11.B":
      return form % 3 === 1; // Solve for a singular matrix.
    case "4.12.A":
      return version >= 5 && form % 2 === 0; // Recover a matrix from basis images.
    case "4.13.B":
      return form % 4 === 3; // Compare composition orders.
    case "4.13.C":
      return form % 4 === 2; // Verify a proposed inverse.
    case "4.14.A":
      return form % 5 === 2; // Derive transition rates from counts.
    default:
      return false;
  }
}
