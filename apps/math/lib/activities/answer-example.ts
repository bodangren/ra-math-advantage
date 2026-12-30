// The stored fields do not say which notation they need. Read it from the label.
// A question, a count or a label with its own instruction needs no example.
const noExample =
  /\?|∘|\b(?:enter|choose|separated|coordinates?|value|number|count|feature|index|bound|year|excluded|sign|prediction|discrete|midpoint|equals|inequality|inside|physical|context(?:ual)?)\b/i;

const examples: readonly (readonly [RegExp, string])[] = [
  [/\binterval(?:,|$)|\binterval notation\b/i, "Example: [-12, 15)"],
  [/\binterval containing\b/i, "Example: (12, 15)"],
  [/\b(?:domain|range)\b/i, "Examples: x >= 15, x != 15 or [15, inf)"],
  [/^vertex(?: as \(h, k\))?$|\bas a point$/i, "Example: (15, -12)"],
  [/\bhorizontal asymptote\b/i, "Example: y = 15"],
  [/\bvertical asymptote\b|^axis of symmetry\b/i, "Example: x = 15"],
  [/\bfactored\b.*\b(?:zero form|equation)\b/i, "Example: (x + 15)(x - 12) = 0"],
  [/\bfactored (?:numerator|denominator|expression|form)\b/i, "Example: (x + 15)(x - 12)"],
  [/\bfactor (?:the|both) (?:\w+ )?(?:numerator|denominator)/i, "Example: (x + 15)(x - 12)"],
  [/\bequation\b.*\bzero (?:form|on the right)\b/i, "Example: x^2 + 15x - 12 = 0"],
  [/\blogarithmic equation\b/i, "Example: log_5(25) = 2"],
  [/\bexponential equation\b/i, "Example: 5^2 = 25"],
];

/** Show the notation for one answer. The example never shows the answer. */
export function answerExample(label: string, prompt = "") {
  if (noExample.test(label)) return;
  const example = examples.find(([pattern]) => pattern.test(label))?.[1];
  // A task about t or V does not accept x. Do not show x or y there.
  const otherVariable = prompt.includes("$") && !/(?<![a-z])x(?![a-z])/i.test(prompt);
  if (otherVariable && example && /^Example: [xy] = /.test(example)) return;
  if (!example?.startsWith("Examples:")) return example;
  // The domain and range of a list of terms are sets of numbers.
  if (/\bterms\b/i.test(prompt)) return "Example: {12, 15, 18}";
  if (otherVariable || /interval notation/i.test(prompt) || /\b(?:feasible|real)\b/i.test(label))
    return "Example: [15, inf)";
  return /\brange\b/i.test(label) ? example.replaceAll("x ", "y ") : example;
}

/** Show one help line when a step needs a power or a root and the prompt does not explain it. */
export function needsPowerHelp(labels: string[], prompt = "") {
  return (
    !/sqrt\(|\buse \^/i.test(prompt) &&
    labels.some((label) =>
      /\b(?:equation|rule|expression|form|factor(?:ed)?|polynomial|radical)\b/i.test(label),
    )
  );
}

/** Tell the student not to round, unless the exercise has its own rule. */
export function needsExactHelp(labels: string[], prompt = "") {
  return (
    labels.length > 0 &&
    !/exact|round|nearest|decimal|approximat|estimat|calculator|technology|thousandth|hundredth|tenth/i.test(
      [prompt, ...labels].join(" "),
    )
  );
}
