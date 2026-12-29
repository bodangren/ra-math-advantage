import type { LessonCheck } from "@math-platform/lesson-renderer/components";
type Recovery = Omit<LessonCheck, "entry">;
const plotting = "AP Precalculus, Topic 3.14";
const position = "AP Precalculus, Topic 3.13";
const magnitude = "Integrated Math 1, Lesson 1.5";
const family: Recovery = {
  title: "Distinguish an offset from an angular multiplier",
  earlierLesson: plotting,
  step: {
    prompt: "In r = 3 + 5 cos θ, which number shifts the signed radius values upward?",
    choices: ["3", "5", "8"],
    answer: "3",
    explanation: "The added constant shifts every signed value by 3.",
  },
  retry: {
    prompt: "Which rule gives a rose with no offset and an even angular multiplier?",
    choices: ["r = 4 cos(3θ)", "r = 3 cos(4θ)", "r = 3 + 4 cos θ"],
    answer: "r = 3 cos(4θ)",
    explanation: "The 4 multiplies the angle. The 3 scales the output.",
  },
  returnTask: {
    prompt: "How many petals does r = −5 sin(6θ) have?",
    choices: ["6", "10", "12"],
    answer: "12",
    explanation: "An even multiplier of 6 gives two sets of six petals.",
    choiceChecks: {
      "6": "Do the negative radii draw new petals for an even multiplier?",
      "10": "Which number multiplies the angle inside sine?",
    },
  },
};
const radius: Recovery = {
  title: "Evaluate the cosine before applying the scale",
  earlierLesson: "AP Precalculus, Topic 3.4",
  step: {
    prompt: "At x = π/2, what is cos(2x)?",
    choices: ["−1", "0", "1"],
    answer: "−1",
    explanation: "Double the input to get π. The unit point lies at the left extreme.",
  },
  retry: {
    prompt: "Find −3 cos(3x) at x = π/3.",
    choices: ["−3", "3", "0"],
    answer: "3",
    explanation: "The cosine is −1. Multiply by −3.",
  },
  returnTask: {
    prompt: "What is 4 + 7 cos(2x) at x = π/2?",
    choices: ["4", "11", "−3"],
    answer: "−3",
    explanation: "At argument π the cosine is −1. Subtract 7 from 4.",
    choiceChecks: {
      "4": "Did you multiply the input by 2 before evaluating cosine?",
      "11": "What is the horizontal coordinate of the unit point at π?",
    },
  },
};
export const rayPracticeNote =
  "Questions 1–8 check a negative radius. Questions 9–12 check a positive radius. If you need another check, use a new problem with the same sign.";

const positiveRay: Recovery = {
  title: "Keep a positive radius on the input ray",
  earlierLesson: position,
  step: {
    prompt: "The polar point is (4, π/3). Which ray contains it?",
    choices: ["π/3", "4π/3", "5π/3"],
    answer: "π/3",
    explanation: "A positive radius keeps the point on the ray at the given angle.",
  },
  retry: {
    prompt: "The polar point is (5, 3π/4). Which ray contains it?",
    choices: ["π/4", "7π/4", "3π/4"],
    answer: "3π/4",
    explanation: "Move five units along the ray at 3π/4. The radius is positive.",
  },
  returnTask: {
    prompt: "Give the ray angle in [0, 2π) for the polar point (7, 7π/6).",
    choices: ["π/6", "7π/6", "5π/6"],
    answer: "7π/6",
    explanation: "The radius is positive. The angle 7π/6 is already in the required interval.",
    choiceChecks: {
      "π/6": "Which sign of the radius calls for a half turn?",
      "5π/6": "Does a positive radius reflect a point across the horizontal axis?",
    },
  },
};
const ray: Recovery = {
  title: "Locate a negative radius on the opposite ray",
  earlierLesson: position,
  step: {
    prompt: "Which rectangular point represents (−4, 0) in polar coordinates?",
    choices: ["(4, 0)", "(−4, 0)", "(0, −4)"],
    answer: "(−4, 0)",
    explanation: "Face right at angle zero. Move four units in the opposite direction.",
  },
  retry: {
    prompt: "The polar point is (−3, π/2). What is the ray angle for radius 3 in [0, 2π)?",
    choices: ["π/2", "π", "3π/2"],
    answer: "3π/2",
    explanation: "Add a half turn. The point is below the pole.",
  },
  returnTask: {
    prompt: "Give the positive-radius ray angle in [0, 2π) for (−8, 7π/6).",
    choices: ["π/6", "7π/6", "5π/6"],
    answer: "π/6",
    explanation: "Add π, then remove 2π. The result is π/6.",
    choiceChecks: {
      "7π/6": "What happens to the direction when you change the radius sign?",
      "5π/6": "Is this a half turn or a reflection across the horizontal axis?",
    },
  },
};
const pole: Recovery = {
  title: "Find the next zero of a signed radius",
  earlierLesson: plotting,
  step: {
    prompt: "What condition puts a polar point at the pole?",
    choices: ["θ = 0", "r = 0", "r = 1"],
    answer: "r = 0",
    explanation: "The distance from the pole must be zero.",
  },
  retry: {
    prompt: "For r = 1 + 2 cos θ, what must cos θ equal at the pole?",
    choices: ["−1/2", "0", "1/2"],
    answer: "−1/2",
    explanation: "Subtract 1 and divide by 2 in the equation 0 = 1 + 2 cos θ.",
  },
  returnTask: {
    prompt: "For r = 6 cos(3θ), what is the first pole visit after θ = π/3?",
    choices: ["π/6", "π/2", "3π/2"],
    answer: "π/2",
    explanation: "The argument starts at π. Its next cosine zero is 3π/2. Divide by 3.",
    choiceChecks: {
      "π/6": "Is this angle later than π/3?",
      "3π/2": "How does the cosine argument compare with the input angle?",
    },
  },
};
const quadrant: Recovery = {
  title: "Track a small increase in the plotted angle",
  earlierLesson: position,
  step: {
    prompt:
      "A point at positive radius starts on the positive horizontal axis. A small increase in angle takes it into which quadrant?",
    choices: ["I", "II", "IV"],
    answer: "I",
    explanation: "Increasing the angle moves the ray counterclockwise into quadrant I.",
  },
  retry: {
    prompt: "A positive radius has angle just above π. Which quadrant contains the point?",
    choices: ["II", "III", "IV"],
    answer: "III",
    explanation: "The ray has just passed the negative horizontal axis.",
  },
  returnTask: {
    prompt:
      "The radius stays negative while θ increases slightly from π/2. Which quadrant does the point enter?",
    choices: ["I", "II", "IV"],
    answer: "IV",
    explanation: "The input ray enters quadrant II. Its opposite enters quadrant IV.",
    choiceChecks: {
      I: "What is the sign of the height when a positive sine multiplies a negative radius?",
      II: "Which quadrant lies opposite the input ray?",
    },
  },
};
const passes: Recovery = {
  title: "Check for a repeated trace after a half turn",
  earlierLesson: plotting,
  step: {
    prompt: "Which pair gives the same point as (2, π/6)?",
    choices: ["(2, 7π/6)", "(−2, 7π/6)", "(−2, π/6)"],
    answer: "(−2, 7π/6)",
    explanation: "Reverse both the ray and the sign of the radius.",
  },
  retry: {
    prompt: "For r = 5 sin(3θ), how does r change when θ increases by π?",
    choices: ["Changes sign", "Stays fixed", "Always becomes zero"],
    answer: "Changes sign",
    explanation: "The argument increases by 3π, which reverses the sine.",
  },
  returnTask: {
    prompt: "For r = 3 sin(2θ), a point has nonzero radius. Where is the point at θ + π?",
    choices: ["Same point", "Opposite point", "Pole"],
    answer: "Opposite point",
    explanation: "The sine argument increases by 2π. The radius stays fixed and the ray reverses.",
    choiceChecks: {
      "Same point": "Does the signed radius reverse when the ray reverses?",
      Pole: "Can adding a whole turn to the sine argument make a nonzero sine zero?",
    },
  },
};
const trend: Recovery = {
  title: "Compare the magnitudes of two signed radii",
  earlierLesson: magnitude,
  step: {
    prompt: "What is |−7|?",
    choices: ["−7", "0", "7"],
    answer: "7",
    explanation: "The distance from zero is seven.",
  },
  retry: {
    prompt: "Which signed value has the greater magnitude?",
    choices: ["−9", "−4", "Equal"],
    answer: "−9",
    explanation: "Compare 9 and 4 after taking absolute values.",
  },
  returnTask: {
    prompt: "A radius rises steadily from −10 to −3. What happens to distance?",
    choices: ["Falls", "Rises", "Stays fixed"],
    answer: "Falls",
    explanation: "The magnitude falls from 10 to 3.",
    choiceChecks: {
      Rises: "As a negative value moves toward zero, does its magnitude grow?",
      "Stays fixed": "Are the two absolute values equal?",
    },
  },
};
const rate: Recovery = {
  title: "Divide signed output change by angle change",
  earlierLesson: "AP Precalculus, Topic 1.3",
  step: {
    prompt: "A value changes from −5 to 3. What is its signed change?",
    choices: ["−8", "8", "−2"],
    answer: "8",
    explanation: "Subtract the initial value from the final value.",
  },
  retry: {
    prompt: "A function drops 12 units between inputs 2 and 5. Find the average rate.",
    choices: ["−12", "−4", "4"],
    answer: "−4",
    explanation: "Divide −12 by the interval width of 3.",
  },
  returnTask: {
    prompt:
      "A signed radius changes from 6 to −4 as θ changes from 3 to 8 radians. Find its average rate.",
    choices: ["−2", "−10", "−2/5"],
    answer: "−2",
    explanation: "The signed change is −10 over 5 radians.",
    choiceChecks: {
      "−10": "What is the width of the angle interval?",
      "−2/5": "Did you preserve the sign of the final radius?",
    },
  },
};
const distance: Recovery = {
  title: "Subtract distances after evaluating both absolute values",
  earlierLesson: magnitude,
  step: {
    prompt: "Find |−3| − |−6|.",
    choices: ["−3", "3", "9"],
    answer: "−3",
    explanation: "The difference is 3 − 6.",
  },
  retry: {
    prompt: "What is |b| − |a| for a = −5 and b = 2?",
    choices: ["7", "3", "−3"],
    answer: "−3",
    explanation: "Evaluate each magnitude first. Then subtract 5 from 2.",
  },
  returnTask: {
    prompt:
      "A radius changes from −8 to 5 in 3 radians. Find the average rate of change of distance.",
    choices: ["13/3", "−1", "1"],
    answer: "−1",
    explanation: "Subtract 8 from 5 and divide by 3.",
    choiceChecks: {
      "13/3": "Are you subtracting signed radii or distances?",
      "1": "Which endpoint has the greater distance?",
    },
  },
};
const estimate: Recovery = {
  title: "Use the secant slope from the given starting point",
  earlierLesson: "Integrated Math 1, Lesson 5.1",
  step: {
    prompt: "A line passes through (2, 5) with slope 3. What is its output at 3?",
    choices: ["8", "9", "14"],
    answer: "8",
    explanation: "One input step adds 3 to 5.",
  },
  retry: {
    prompt: "A line has slope −4 and passes through (3, 7). Find its output at 3.5.",
    choices: ["3", "5", "9"],
    answer: "5",
    explanation: "Multiply −4 by 0.5. Add −2 to 7.",
  },
  returnTask: {
    prompt: "A line joins (2, −3) to (6, 5). Estimate the signed output at 3 on this line.",
    choices: ["−1", "2", "3"],
    answer: "−1",
    explanation: "The slope is 8/4 = 2. Add 2 to −3.",
    choiceChecks: {
      "2": "What starting height must you add to the change?",
      "3": "Did you use the change in input from 2 to 3 or the full input?",
    },
  },
};
const farthest: Recovery = {
  title: "Check both endpoints and every radial turning point",
  earlierLesson: "AP Precalculus, Topic 3.15",
  step: {
    prompt: "Which signed radius is farthest from the pole?",
    choices: ["−8", "0", "6"],
    answer: "−8",
    explanation: "Compare magnitudes. Eight exceeds six.",
  },
  retry: {
    prompt: "A negative radius has a strict local minimum. What does distance have there?",
    choices: ["Local minimum", "Local maximum", "Zero"],
    answer: "Local maximum",
    explanation: "For a negative radius, distance is its opposite.",
  },
  returnTask: {
    prompt: "A radius decreases from 4 to −9, then increases to 6. Where is distance greatest?",
    choices: ["Start", "At the turn", "End"],
    answer: "At the turn",
    explanation: "The distances are 4, 9 and 6 at the three candidates.",
    choiceChecks: {
      Start: "Is the first endpoint farther away than the negative minimum?",
      End: "Which is larger, the greatest radius or the magnitude of the least radius?",
    },
  },
};
export function polarRecovery(row: number, part: string, attempt = 1): Recovery | undefined {
  if (row === 925) {
    if (part === "family") return family;
    if (["radius", "r1", "r2", "r3"].includes(part)) return radius;
    if (part === "ray") return (attempt - 1) % 12 >= 8 ? positiveRay : ray;
    if (part === "quadrant") return quadrant;
    if (part === "pole") return pole;
    if (part === "passes") return passes;
  }
  if (row === 926) {
    if (part === "trend") return trend;
    if (part === "rate") return rate;
    if (part === "distance") return distance;
    if (part === "estimate") return estimate;
    if (part === "farthest") return farthest;
  }
  return undefined;
}
