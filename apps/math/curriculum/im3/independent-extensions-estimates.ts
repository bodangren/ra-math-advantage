import { lesson82Examples } from "./lesson-8-2-revised";
import { lesson85Examples } from "./lesson-8-5-revised";
import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

// Preserve the field IDs used by the prerequisite checks. Omit the original worksheet numbers.
function fields(source: Lesson11Practice, answers: (string | number)[]) {
  return source.fields.map((field, i) => {
    const target = answers[i];
    const original = field.answer;
    const answer =
      target === undefined
        ? original
        : typeof target === "number" && typeof original === "object" && "tolerance" in original
          ? { value: target, tolerance: original.tolerance }
          : target;
    return { ...field, label: field.label.replace(/^#\d+ /, ""), answer };
  });
}

const serve = lesson82Examples[1].independent;
function mean(prompt: string, z: number, margin: number, lower: number, upper: number) {
  return {
    after: 2,
    practice: {
      prompt:
        prompt +
        " Use the normal model. Assume the observations are independent. Give the positive critical z-value to three decimal places. Find the margin of error and the two endpoints. Round each to the nearest hundredth.",
      fields: fields(lesson85Examples[1].independent, [z, margin, lower, upper]).map((field, i) =>
        i === 0
          ? { ...field, label: "Positive critical z-value" }
          : i === 1
            ? { ...field, label: "Margin of error in seconds" }
            : field,
      ),
    },
  };
}

function proportion(prompt: string, yes: number, total: number) {
  const p = yes / total;
  const margin = 1.96 * Math.sqrt((p * (1 - p)) / total);
  const round = (value: number) => Number(value.toFixed(3));
  return {
    after: 3,
    practice: {
      prompt:
        prompt +
        " Estimate the population proportion with 95% confidence. Check for at least five successes and five failures. Use z = 1.96 and the course formula without a finite-population correction. Identify that assumption. Keep the exact counts until the last step. Round the proportions, margin of error and interval endpoints to three decimal places.",
      fields: fields(lesson85Examples[2].independent, [
        round(p),
        round(1 - p),
        yes,
        total - yes,
        round(margin),
        round(p - margin),
        round(p + margin),
      ]),
    },
  };
}
export const estimateExtensions = {
  "8.2-4": {
    after: 2,
    practice: {
      prompt:
        "A volleyball simulator models a 42% chance of an ace on each serve. Use equally likely integers from 1 through 100. Start the ace outcomes at 1. Set up one run of 100 independent serves. Run the simulation. Record the number of aces and the experimental probability. Compare your result with the model. What can one run tell you?",
      // The server recomputes the three observed results from the submitted run.
      fields: fields(serve, [0.42, 42, 100, 40, 0.4, "Below the model"]),
      probabilitySimulation: serve.probabilitySimulation,
    },
  },
  "8.5-5": mean(
    "A random sample of 144 machine cycles has a mean time of 42.8 seconds. The population standard deviation is 2.4 seconds. Estimate the population mean time with 99% confidence.",
    2.576,
    0.52,
    42.28,
    43.32,
  ),
  "8.5-6": mean(
    "For a random sample of 225 packages, the mean sorting time is 19.7 seconds. The population standard deviation is 4.5 seconds. Estimate the population mean sorting time with 95% confidence.",
    1.96,
    0.59,
    19.11,
    20.29,
  ),
  "8.5-7": proportion(
    "A factory makes 8,000 parts. In a random sample of 187 parts, 76 have a blue mark. Count a blue mark as a success.",
    76,
    187,
  ),
  "8.5-8": proportion(
    "An orchard packs 12,000 apples. In a random sample of 310 apples, 207 meet the size requirement. Count an apple that meets the requirement as a success.",
    207,
    310,
  ),
};
