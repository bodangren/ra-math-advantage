import { useState } from "react";
import { lesson11NumericInput } from "@/lib/activities/lesson-1-1-practice";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";

type Step = NonNullable<LessonPracticeReceipt["review"]>;

const rootTypes = [
  "Two distinct rational roots",
  "Two irrational real roots",
  "One repeated rational root",
  "Two nonreal conjugates",
] as const;

const extrema = ["Minimum", "Maximum"] as const;

const checks = {
  half: {
    title: "Check the signed half",
    prompt: "Find half the coefficient of x in x² − 10x + c.",
    fields: [["Signed half", -5]],
    hint: "Divide the coefficient by 2. Keep its sign.",
  },
  binomial: {
    title: "Expand a squared binomial",
    prompt: "Expand (x − 4)² as x² + bx + c.",
    fields: [
      ["Coefficient b", -8],
      ["Constant c", 16],
    ],
    hint: "Multiply (x − 4) by itself. Combine the two terms in x.",
  },
  move: {
    title: "Move the constant",
    prompt: "Write x² − 6x + 8 = 0 with only x² − 6x on the left.",
    fields: [["New right side", -8]],
    hint: "Subtract the constant from both sides.",
  },
  realBranches: {
    title: "Check both square roots",
    prompt: "Solve (x − 5)² = 16. Let u = x − 5. Find both values of u. Then find both roots x.",
    fields: [
      ["Positive value of u", 4],
      ["Negative value of u", -4],
      ["Smaller root", 1],
      ["Larger root", 9],
    ],
    hint: "Use both signs for √16. Add 5 to each value of u. The two values of x can have the same sign.",
  },
  substitute: {
    title: "Check by substitution",
    prompt: "Evaluate f(x) = x² − x − 6 at each input. A root gives zero.",
    fields: [
      ["f(−2)", 0],
      ["f(3)", 0],
      ["f(0)", -6],
    ],
    hint: "Put each input in parentheses. Square the input. Then subtract the input and subtract 6.",
  },
  vertexForm: {
    title: "Check the outside adjustment",
    prompt:
      "Start with y = 2(x² − 6x) + 5. Add 9 inside the parentheses. What must you add outside? Write the result as y = 2(x − h)² + k.",
    fields: [
      ["Adjustment outside", -18],
      ["Value of h", 3],
      ["Value of k", -13],
    ],
    hint: "The increase is 2 times 9. Subtract this increase from 5 to get k.",
  },
  axis: {
    title: "Find the axis of symmetry",
    prompt: "Find the axis of symmetry for y = −2(x + 5)² − 3.",
    fields: [["Axis x =", -5]],
    hint: "Find the x that makes x + 5 equal to zero.",
  },
  vertex: {
    title: "Find the vertex",
    prompt: "Find the vertex (h, k) of y = 4(x − 2)² − 9.",
    fields: [
      ["Vertex x-coordinate h", 2],
      ["Vertex y-coordinate k", -9],
    ],
    hint: "Find the x that makes the square zero. Find y at that x.",
  },
  extremum: {
    title: "Check for a maximum or minimum",
    prompt: "Does y = 2(x + 3)² − 5 have a maximum or a minimum?",
    fields: [["Extremum", "Minimum"]],
    hint: "A positive leading coefficient makes the parabola open up. A negative one makes it open down.",
  },
  extremumValue: {
    title: "Find the extremum value",
    prompt: "What is the minimum value of y = 2(x + 3)² − 5?",
    fields: [["Extremum value", -5]],
    hint: "Set the squared term to zero. Read the value of y at the vertex.",
  },
  discriminant: {
    title: "Check the discriminant",
    prompt: "Find D = b² − 4ac for 3x² − 2x − 4 = 0.",
    fields: [
      ["b²", 4],
      ["4ac", -48],
      ["Discriminant D", 52],
    ],
    hint: "Square the entire value of b. Keep the sign of c in 4ac. Subtract that product.",
  },
  negate: {
    title: "Check the sign of −b",
    prompt: "Find −b when b = −7.",
    fields: [["Value of −b", 7]],
    hint: "The opposite of a negative number is positive.",
  },
  denominator: {
    title: "Check the denominator",
    prompt: "Find the denominator of the quadratic formula for −3x² + 5x + 1 = 0.",
    fields: [
      ["Coefficient a", -3],
      ["Value of 2a", -6],
    ],
    hint: "Read the signed coefficient of x². Multiply it by 2.",
  },
  radical: {
    title: "Simplify the radical",
    prompt: "Write √180 as m√r. Use a positive square-free r.",
    fields: [
      ["Largest square factor", 36],
      ["Factor m", 6],
      ["Radicand r", 5],
    ],
    hint: "Find the largest perfect square that divides 180. Its square root is m. The remaining factor is r.",
  },
  quotient: {
    title: "Divide the first term",
    prompt: "The formula gives −b = −14 and 2a = 8. Find p = (−b)/(2a).",
    fields: [["Value of p", -7 / 4]],
    hint: "Divide the signed numerator by the denominator. Reduce the fraction.",
  },
  rootCoefficients: {
    title: "Check both coefficients",
    prompt: "Write (10 ± 6√5)/8 as p + k√5. Find both values of k.",
    fields: [
      ["Positive k", 3 / 4],
      ["Negative k", -3 / 4],
    ],
    hint: "Divide 6 by 8. Use opposite signs for the two coefficients.",
  },
  realCount: {
    title: "Count the distinct real roots",
    prompt: "Enter the number of distinct real roots for each discriminant D.",
    fields: [
      ["D = 0", 1],
      ["D = −12", 0],
      ["D = 25", 2],
      ["D = 13", 2],
    ],
    hint: "A positive D gives two real roots. Zero gives one repeated root. A negative D gives no real roots.",
  },
  rootType: {
    title: "Classify the roots",
    prompt: "Each quadratic has integer coefficients. Classify its roots from the discriminant D.",
    fields: [
      ["D = 0", "One repeated rational root"],
      ["D = −12", "Two nonreal conjugates"],
      ["D = 25", "Two distinct rational roots"],
      ["D = 13", "Two irrational real roots"],
    ],
    hint: "Zero gives a repeated root. A negative D gives nonreal conjugates. For positive D, a perfect square gives rational roots. Otherwise the roots are irrational.",
  },
  divide: {
    title: "Check division",
    prompt: "Divide 4x² − 12x + 20 = 0 by 4.",
    fields: [
      ["New coefficient of x", -3],
      ["New constant", 5],
    ],
    hint: "Divide each term by 4. Keep the sign of each term.",
  },
  constant: {
    title: "Check the constant",
    prompt: "Find c so that x² − 10x + c is a perfect square.",
    fields: [["Value of c", 25]],
    hint: "Square half the coefficient of x. Then check by expanding the binomial.",
  },
  balance: {
    title: "Check both sides",
    prompt: "Add 16 to each side of x² + 8x = −21. Write the result as (x + a)² = b.",
    fields: [
      ["Value of a", 4],
      ["Value of b", -5],
    ],
    hint: "Expand the square. Check that you added 16 to the right side too.",
  },
  shift: {
    title: "Check the real part",
    prompt: "Find the real part of the roots of (x + 6)² = −3.",
    fields: [["Real part of the roots", -6]],
    hint: "Isolate x after you take both square roots. Subtract 6 from each side.",
  },
  imaginary: {
    title: "Check the imaginary unit",
    prompt: "Write the principal square root of −12 as ki√r. Use a positive square-free r.",
    fields: [
      ["Value of i²", -1],
      ["Value of k", 2],
      ["Value of r", 3],
    ],
    hint: "Use i² = −1. Factor 12 as 4 × 3. Take the positive square root of 4.",
  },
  branches: {
    title: "Check both roots",
    prompt: "Solve u² = −16. Write each root as ki.",
    fields: [
      ["Positive value of k", 4],
      ["Negative value of k", -4],
    ],
    hint: "The two roots have opposite signs. Square each root to check it.",
  },
} as const;

const classifyRetry = {
  title: "Classify another quadratic",
  prompt:
    "Find D for 2x² − 6x + 1 = 0. Count the distinct real roots and classify them without solving.",
  fields: [
    ["Discriminant D", 28],
    ["Number of distinct real roots", 2],
    ["Root type", "Two irrational real roots"],
  ],
  hint: "Calculate (−6)² − 4(2)(1). Check the sign and whether the result is a perfect square.",
  feedback:
    "Correct. D = 28 is positive and is not a perfect square. There are two irrational real roots.",
} as const;

const realRetry = {
  title: "Solve another quadratic",
  prompt:
    "Solve 2x² − 6x − 5 = 0 with the quadratic formula. Write √D as m√r with r square-free. Give both roots as p + k√r. Use exact fractions.",
  fields: [
    ["Discriminant D", 76],
    ["Value of −b", 6],
    ["Value of 2a", 4],
    ["Factor m", 2],
    ["Radicand r", 19],
    ["Value of p", 3 / 2],
    ["Positive k", 1 / 2],
    ["Negative k", -1 / 2],
  ],
  hint: "Use D = (−6)² − 4(2)(−5). Remove the largest square factor. Divide both −b and ±m by 2a.",
  feedback: "Both roots are correct. The solutions are 3/2 ± √19/2.",
} as const;

const nonrealRetry = {
  title: "Solve another quadratic",
  prompt:
    "Solve 4x² + 6x + 5 = 0 with the quadratic formula. Write √D as mi√r with r square-free. Give both roots as p + ki√r. Use exact fractions.",
  fields: [
    ["Discriminant D", -44],
    ["Value of −b", -6],
    ["Value of 2a", 8],
    ["Factor m", 2],
    ["Radicand r", 11],
    ["Value of p", -3 / 4],
    ["Positive k", 1 / 4],
    ["Negative k", -1 / 4],
  ],
  hint: "Use D = 6² − 4(4)(5). Write √D as i√(−D). Divide both −b and ±m by 2a.",
  feedback: "Both roots are correct. The solutions are −3/4 ± i√11/4.",
} as const;

const squareRetry = {
  feedback: "Both roots are correct. The solutions are 2 + i√7 and 2 − i√7.",
  title: "Try another quadratic",
  prompt:
    "Solve 2x² − 8x + 22 = 0. Divide by 2. Move the constant. Complete the square. Write both roots as a + ki√r with a square-free r.",
  fields: [
    ["Number added to both sides", 4],
    ["Right side of the squared equation", -7],
    ["Real part", 2],
    ["Positive radicand", 7],
    ["Positive imaginary coefficient", 1],
    ["Negative imaginary coefficient", -1],
  ],
  hint: "Check (x − 2)² against the normalized equation. Use both signs for the imaginary term.",
} as const;

const trinomialRetry = {
  title: "Complete another trinomial",
  prompt: "Find p and c so that x² − 13x + c = (x + p)². Use exact fractions.",
  fields: [
    ["Signed term p", -13 / 2],
    ["Value of c", 169 / 4],
  ],
  hint: "Expand the square. Match 2p to the coefficient of x. Then square p.",
  feedback: "Correct. x² − 13x + 169/4 = (x − 13/2)².",
} as const;

const monicRetry = {
  title: "Solve by completing the square",
  prompt:
    "Solve x² + 4x − 21 = 0. Move the constant. Write the completed square as (x + p)² = q. Find both roots and check them.",
  fields: [
    ["Right side after moving the constant", 21],
    ["Number added to both sides", 4],
    ["Signed term p", 2],
    ["Right side of the squared equation", 25],
    ["Root from +√q", 3],
    ["Root from −√q", -7],
    ["Original left side at either root", 0],
  ],
  hint: "Add the square of half the coefficient of x to both sides. Subtract p from each square root. Substitute each result into the original equation.",
  feedback: "Correct. (x + 2)² = 25 gives x = 3 or x = −7.",
} as const;

const fractionRetry = {
  title: "Complete the square with fractions",
  prompt:
    "Solve 6x² − 5x − 4 = 0. Divide by 6 first. Then move the constant. Write the result as (x + p)² = q after you complete the square. Use exact fractions.",
  fields: [
    ["New coefficient of x", -5 / 6],
    ["New constant", -2 / 3],
    ["Signed term p", -5 / 12],
    ["Number added to both sides", 25 / 144],
    ["Right side of the squared equation", 121 / 144],
    ["Smaller root", -1 / 2],
    ["Larger root", 4 / 3],
    ["Original left side at the smaller root", 0],
    ["Original left side at the larger root", 0],
  ],
  hint: "Keep each sign when you divide. Add p² to both sides. Use a common denominator. Solve x + p = ±√q. Check both roots in the original equation.",
  feedback: "Correct. (x − 5/12)² = 121/144 gives x = −1/2 or x = 4/3.",
} as const;

const vertexRetry = {
  title: "Interpret another parabola",
  prompt:
    "Write y = −3x² − 24x − 37 as y = −3(x − h)² + k. Factor −3 from the first two terms. Complete the square. Find the vertex, axis of symmetry and extremum.",
  fields: [
    ["Number added inside", 16],
    ["Adjustment outside", 48],
    ["Vertex x-coordinate h", -4],
    ["Vertex y-coordinate k", 11],
    ["Axis x =", -4],
    ["Extremum", "Maximum"],
    ["Extremum value", 11],
  ],
  hint: "Multiply the inside change by −3. Add the opposite outside. Find the x that makes the square zero. Use the sign of −3 to find which way the parabola opens.",
  feedback: "Correct. y = −3(x + 4)² + 11 has vertex (−4, 11), axis x = −4 and maximum 11.",
} as const;

function retryFor(parts: LessonPracticeReceipt["parts"]) {
  const hasPart = (id: string) => parts.some(({ partId }) => partId === id);
  if (hasPart("positive-imaginary-root")) return nonrealRetry;
  if (hasPart("center")) return realRetry;
  if (hasPart("square-count")) return classifyRetry;
  if (hasPart("binomial")) return trinomialRetry;
  if (hasPart("add")) return monicRetry;
  if (hasPart("root-one")) return fractionRetry;
  if (hasPart("vertex-form")) return vertexRetry;
  return squareRetry;
}

// This optional self-check has no submission or credit path.
export function QuadraticReview({
  step,
  parts,
}: {
  step: Step;
  parts: LessonPracticeReceipt["parts"];
}) {
  const retry = retryFor(parts);
  const nonreal = retry === nonrealRetry;
  const [stage, setStage] = useState<"half" | "check" | "retry" | "done">(
    step === "constant" && retry !== squareRetry ? "half" : "check",
  );
  const [values, setValues] = useState<Record<string, string>>({});
  const [showHint, setShowHint] = useState(false);
  const task = stage === "half" ? checks.half : stage === "check" ? checks[step] : retry;
  const prompt =
    nonreal && stage === "check" && step === "radical"
      ? "Write the principal square root √(−180) as mi√r. Use a positive square-free r."
      : nonreal && stage === "check" && step === "rootCoefficients"
        ? "Write (10 ± 6i√5)/8 as p + ki√5. Find both values of k."
        : task.prompt;
  const complete = task.fields.every(([label]) => values[label]?.trim());

  function check() {
    if (!complete) return;
    if (
      !task.fields.every(([label, answer]) =>
        typeof answer === "number"
          ? lesson11NumericInput(values[label]) === answer
          : values[label] === answer,
      )
    ) {
      setShowHint(true);
      return;
    }
    setStage(stage === "half" ? "check" : stage === "check" ? "retry" : "done");
    setValues({});
    setShowHint(false);
  }

  return (
    <section className="space-y-3 rounded-lg border p-4" aria-label="Extra practice">
      <p className="text-sm text-muted-foreground">Extra practice does not change your score.</p>
      <h3 className="font-semibold" aria-live="polite">
        {stage === "done" ? retry.feedback : task.title}
      </h3>
      {stage !== "done" && (
        <>
          <p>{prompt}</p>
          {task.fields.map(([label, answer]) => (
            <label key={label} className="block">
              {label}
              {typeof answer === "string" ? (
                <select
                  aria-label={label}
                  className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
                  value={values[label] ?? ""}
                  onChange={(event) => setValues({ ...values, [label]: event.target.value })}
                >
                  <option value="">Select an answer</option>
                  {(answer === "Minimum" || answer === "Maximum" ? extrema : rootTypes).map(
                    (type) => (
                      <option key={type}>{type}</option>
                    ),
                  )}
                </select>
              ) : (
                <input
                  className="mt-1 block w-full max-w-xs rounded-md border bg-background p-2"
                  value={values[label] ?? ""}
                  onChange={(event) => setValues({ ...values, [label]: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      check();
                    }
                  }}
                />
              )}
            </label>
          ))}
          <button
            type="button"
            disabled={!complete}
            onClick={check}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
          >
            {stage === "retry" ? "Check solution" : "Check step"}
          </button>
          {showHint && <p role="status">{task.hint}</p>}
        </>
      )}
    </section>
  );
}
