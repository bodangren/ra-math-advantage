import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { wavesRecovery } from "./waves-recovery";
import { tangentRecovery } from "./tangent-recovery";
import { compositionRecovery } from "./composition-recovery";
type Recovery = Omit<LessonCheck, "entry">;

const period: Recovery = {
  title: "Compare a tangent period with the input scale",
  earlierLesson: "Integrated Math 3, Lesson 9.5",
  step: {
    prompt: "How many degrees separate consecutive zeros of y = tan θ?",
    choices: ["90", "180", "360"],
    answer: "180",
    explanation: "Opposite rays have the same slope. A half turn repeats the slope.",
  },
  retry: {
    prompt: "What is the period in degrees of y = tan(3θ)?",
    choices: ["60", "120", "540"],
    answer: "60",
    explanation: "The argument must advance by 180°. Divide by 3.",
  },
  returnTask: {
    prompt: "Find the least positive period of y = tan(−4θ) in radians.",
    choices: ["−π/4", "π/2", "π/4"],
    answer: "π/4",
    explanation: "Divide the parent period π by the magnitude of −4.",
    choiceChecks: {
      "−π/4": "Can a least positive length be negative?",
      "π/2": "How far must a ray turn to repeat its slope?",
    },
  },
};
const height: Recovery = {
  title: "Apply the vertical shift after the stretch",
  earlierLesson: "Integrated Math 3, Lesson 9.6",
  step: {
    prompt: "If tan θ = 1, what is tan θ − 4?",
    choices: ["−3", "−4", "5"],
    answer: "−3",
    explanation: "Subtract 4 from the original height 1.",
  },
  retry: {
    prompt: "At tan θ = −1, find 3 tan θ + 7.",
    choices: ["18", "10", "4"],
    answer: "4",
    explanation: "Scale −1 by 3. Add 7 to −3.",
  },
  returnTask: {
    prompt: "At tan θ = −1, find −2 tan θ − 5.",
    choices: ["−7", "−3", "12"],
    answer: "−3",
    explanation: "The two negative factors give 2. Shift down 5.",
    choiceChecks: {
      "−7": "What sign results from multiplying two negative numbers?",
      "12": "Does the vertical stretch apply to the final shift?",
    },
  },
};
const interval: Recovery = {
  title: "Choose the principal interval for an inverse angle",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "Which angle can arccos return?",
    choices: ["−π/3", "2π/3", "5π/3"],
    answer: "2π/3",
    explanation: "Inverse cosine returns an angle from 0 to π inclusive.",
  },
  retry: {
    prompt: "Which angle can arcsin return?",
    choices: ["−π/2", "π", "−π"],
    answer: "−π/2",
    explanation: "Inverse sine includes both endpoints of [−π/2, π/2].",
  },
  returnTask: {
    prompt: "Which angle can arctan return?",
    choices: ["π/2", "−π/2", "−π/3"],
    answer: "−π/3",
    explanation: "The tangent has no finite value at either vertical ray.",
    choiceChecks: {
      "π/2": "What is the horizontal coordinate at the positive vertical ray?",
      "−π/2": "Can a finite slope describe a ray pointing straight down?",
    },
  },
};
const principal: Recovery = {
  title: "Select the matching angle in the principal interval",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "Which principal angle has sine 1/2?",
    choices: ["5π/6", "π/6", "−π/6"],
    answer: "π/6",
    explanation: "The positive sine and principal interval select the first quadrant.",
  },
  retry: {
    prompt: "What is arccos(−1/2)?",
    choices: ["2π/3", "4π/3", "π/3"],
    answer: "2π/3",
    explanation: "Choose the second quadrant because cosine is negative on that part of [0, π].",
  },
  returnTask: {
    prompt: "Evaluate arctan(tan(5π/6)).",
    choices: ["5π/6", "π/6", "−π/6"],
    answer: "−π/6",
    explanation: "Subtract π to preserve the slope and land in (−π/2, π/2).",
    choiceChecks: {
      "5π/6": "Is the original angle in the principal tangent interval?",
      "π/6": "What sign does the slope have in quadrant II?",
    },
  },
};
const leg: Recovery = {
  title: "Recover the missing leg before using a second ratio",
  earlierLesson: "Integrated Math 2, Lesson 4.2",
  step: {
    prompt: "A right triangle has hypotenuse 10 and leg 6. Find the other leg.",
    choices: ["8", "4", "64"],
    answer: "8",
    explanation: "Subtract 36 from 100 and take the positive square root.",
  },
  retry: {
    prompt: "One leg is 20 and the hypotenuse is 29. Find the other leg.",
    choices: ["9", "21", "441"],
    answer: "21",
    explanation: "The missing square is 841 − 400 = 441. Its positive square root is 21.",
  },
  returnTask: {
    prompt: "A reference triangle has hypotenuse 37 and one leg 12. What is the other leg length?",
    choices: ["1225", "25", "35"],
    answer: "35",
    explanation: "The missing length is the square root of 1369 − 144.",
    choiceChecks: {
      "1225": "Do you have the length or its square?",
      "25": "Which quantities must you square before subtracting?",
    },
  },
};
const branch: Recovery = {
  title: "Check whether an output comes from two inputs",
  earlierLesson: "AP Precalculus, Topic 2.8",
  step: {
    prompt: "For f(x) = x², which restriction gives each nonnegative output exactly once?",
    choices: ["x ≥ 0", "All real numbers", "x ≥ −1"],
    answer: "x ≥ 0",
    explanation: "Only this restriction keeps the vertex and just one side.",
  },
  retry: {
    prompt: "What prevents y = |x| from having an inverse function on the full real line?",
    choices: ["A zero output", "Two inputs give 3", "No negative output"],
    answer: "Two inputs give 3",
    explanation: "Both −3 and 3 would have to be outputs of the inverse at 3.",
  },
  returnTask: {
    prompt:
      "Which restriction of y = (x − 2)² gives an inverse function on all nonnegative inputs?",
    choices: ["x ≥ 1", "x ≤ 2", "x > 2"],
    answer: "x ≤ 2",
    explanation: "Keep the vertex and one side. The vertex supplies zero.",
    choiceChecks: {
      "x ≥ 1": "Can two retained inputs give the same output?",
      "x > 2": "Which input must stay to produce zero?",
    },
  },
};
const rule: Recovery = {
  title: "Undo the outer addition and multiplication in order",
  earlierLesson: "Integrated Math 1, Lesson 2.2",
  step: {
    prompt: "Solve u + 6 = 11.",
    choices: ["17", "5", "−5"],
    answer: "5",
    explanation: "Subtract 6 from both sides.",
  },
  retry: {
    prompt: "Solve −3u = 18.",
    choices: ["−6", "6", "−54"],
    answer: "−6",
    explanation: "Divide both sides by −3.",
  },
  returnTask: {
    prompt: "In x = 5u − 4, find u in terms of x.",
    choices: ["(x − 4)/5", "5(x + 4)", "(x + 4)/5"],
    answer: "(x + 4)/5",
    explanation: "Add 4 and divide by 5.",
    choiceChecks: {
      "(x − 4)/5": "Which operation cancels subtraction?",
      "5(x + 4)": "How do you undo multiplication by five?",
    },
  },
};
const range: Recovery = {
  title: "Shift the full interval of possible inverse angles",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "What is the least value of arccos x?",
    choices: ["0", "−π", "−1"],
    answer: "0",
    explanation: "Its range starts at angle 0 and ends at π.",
  },
  retry: {
    prompt: "What is the maximum of π + arcsin x?",
    choices: ["π/2", "2π", "3π/2"],
    answer: "3π/2",
    explanation: "Add π to the maximum π/2.",
  },
  returnTask: {
    prompt: "What is the range of arctan x − π?",
    choices: ["(−3π/2, −π/2)", "[−3π/2, −π/2]", "(−π/2, π/2)"],
    answer: "(−3π/2, −π/2)",
    explanation: "Shift both excluded bounds down by π.",
    choiceChecks: {
      "[−3π/2, −π/2]": "Can the original inverse reach either limiting angle?",
      "(−π/2, π/2)": "Where does the vertical translation send each bound?",
    },
  },
};
const boundary: Recovery = {
  title: "Distinguish an excluded tangent angle from an endpoint",
  earlierLesson: "AP Precalculus, Topic 3.8",
  step: {
    prompt: "What occurs at x = π/2 for y = tan x?",
    choices: ["A maximum", "A vertical asymptote", "A zero"],
    answer: "A vertical asymptote",
    explanation: "Cosine vanishes and sine is nonzero.",
  },
  retry: {
    prompt: "The branch of y = tan(x − π) centered at π ends on the right at which vertical line?",
    choices: ["x = 3π/2", "x = π", "x = 2π"],
    answer: "x = 3π/2",
    explanation: "Add π/2 to the center angle.",
  },
  returnTask: {
    prompt: "Reflect a vertical asymptote x = 5π/2 of a tangent branch across y = x. What results?",
    choices: ["An endpoint", "A vertical line", "A horizontal line"],
    answer: "A horizontal line",
    explanation:
      "The reflected line is y = 5π/2. No point of the reflected branch reaches that height.",
    choiceChecks: {
      "An endpoint": "Does the original curve reach the excluded angle?",
      "A vertical line": "Which coordinate stays fixed after exchanging the axes?",
    },
  },
};
const asymptotes: Recovery = {
  ...tangentRecovery(919, "left")!,
  returnTask: {
    prompt:
      "A tangent branch has center angle −π/2. The period is π/3. Which angles locate its two vertical asymptotes?",
    choices: ["−π and 0", "−2π/3 and −π/3", "−5π/6 and −π/6"],
    answer: "−2π/3 and −π/3",
    choiceChecks: {
      "−π and 0": "Does the distance between these angles match the period of π/3?",
      "−5π/6 and −π/6":
        "Is the distance from the center to one asymptote a full period or half a period?",
    },
    explanation:
      "Half the period is π/6. Subtract π/6 from −π/2 to get −2π/3. Add π/6 to −π/2 to get −π/3.",
  },
};
const direction: Recovery = {
  ...wavesRecovery(916, "amplitude")!,
  returnTask: {
    prompt:
      "On one branch of y = −5 tan(−3θ) + 2, θ increases. How do the argument of tangent and the output y change?",
    choices: ["Both decrease", "Both increase", "The argument decreases and y increases"],
    answer: "The argument decreases and y increases",
    choiceChecks: {
      "Both decrease": "What does multiplying a decreasing function by −5 do to its direction?",
      "Both increase": "As θ increases, does −3θ increase or decrease?",
    },
    explanation:
      "As θ increases, −3θ decreases. Tangent decreases as its argument decreases on this branch. Multiplication by −5 reverses the direction. Adding 2 preserves it.",
  },
};
const composite: Recovery = {
  ...compositionRecovery(899, "forward")!,
  returnTask: {
    prompt: "Let θ = arccos(−12/13). What is tan θ?",
    choices: ["5/12", "−12/5", "−5/12"],
    answer: "−5/12",
    choiceChecks: {
      "5/12": "In quadrant II, what signs do the two coordinates have?",
      "−12/5": "Which coordinate goes in the numerator of the slope?",
    },
    explanation:
      "The range of arccos is [0, π]. The cosine is negative, so θ is in quadrant II. The missing leg has length √(13² − 12²) = 5. The unit circle point is (−12/13, 5/13). Divide the vertical coordinate by the horizontal coordinate to get −5/12.",
  },
};
const checks: Record<number, Record<string, Recovery | undefined>> = {
  918: {
    shift: wavesRecovery(916, "shift"),
    period,
    left: asymptotes,
    right: asymptotes,
    direction,
    bend: wavesRecovery(915, "bend"),
    height,
  },
  920: {
    interval,
    principal,
    leg,
    composite,
    valid: compositionRecovery(901, "domain"),
  },
  921: {
    branch,
    rule,
    domain: compositionRecovery(901, "domain"),
    range,
    point: compositionRecovery(901, "vertex"),
    boundary,
  },
};
export function inverseRecovery(row: number, part: string): Recovery | undefined {
  const fields = checks[row];
  return fields && Object.hasOwn(fields, part) ? fields[part] : undefined;
}
