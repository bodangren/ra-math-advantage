import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { transformationsRecovery } from "./transformations-recovery";
import { graphsRecovery } from "./graphs-recovery";
import { selectionRecovery } from "./selection-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const coordinate: Recovery = {
  title: "Choose a coordinate for a trigonometric output",
  earlierLesson: "AP Precalculus, Topic 3.2",
  step: {
    prompt: "The unit point is (3/5, 4/5). What is its sine?",
    choices: ["3/5", "4/5", "4/3"],
    answer: "4/5",
    explanation: "Use the vertical coordinate.",
  },
  retry: {
    prompt: "The unit point is (−5/13, 12/13). Find its cosine.",
    choices: ["−5/13", "12/13", "5/13"],
    answer: "−5/13",
    explanation: "The signed horizontal coordinate gives cosine.",
  },
  returnTask: {
    prompt: "A ray meets the unit circle at (8/17, −15/17). What is the sine?",
    choices: ["8/17", "15/17", "−15/17"],
    answer: "−15/17",
    explanation: "Read the signed height.",
    choiceChecks: {
      "8/17": "Which coordinate measures height?",
      "15/17": "On which side of the horizontal axis is the point?",
    },
  },
};
const turn: Recovery = {
  title: "Locate the point after quarter turns",
  earlierLesson: "Integrated Math 3, Lesson 9.3",
  step: {
    prompt: "Start at (1, 0). Move one quarter turn clockwise. Where do you land?",
    choices: ["(0, −1)", "(0, 1)", "(−1, 0)"],
    answer: "(0, −1)",
    explanation: "Clockwise movement goes down from the rightmost point.",
  },
  retry: {
    prompt: "Which point corresponds to 7π/2?",
    choices: ["(1, 0)", "(0, 1)", "(0, −1)"],
    answer: "(0, −1)",
    explanation: "Remove one full turn. The remaining three quarters lead to the bottom.",
  },
  returnTask: {
    prompt: "What is the point for −13π/2?",
    choices: ["(0, 1)", "(0, −1)", "(−1, 0)"],
    answer: "(0, −1)",
    explanation: "Remove three clockwise turns. One clockwise quarter turn remains.",
    choiceChecks: {
      "(0, 1)": "Which direction represents a negative angle?",
      "(−1, 0)": "How many quarter turns fit in a complete turn?",
    },
  },
};
const peak: Recovery = {
  title: "Find the next occurrence of a parent maximum",
  earlierLesson: "AP Precalculus, Topic 3.4",
  step: {
    prompt: "Where does sine first reach 1 for x ≥ 0?",
    choices: ["π/2", "π", "2π"],
    answer: "π/2",
    explanation: "The top of the circle comes after one quarter turn.",
  },
  retry: {
    prompt: "Where does cosine first reach 1 for x ≥ π?",
    choices: ["π", "3π/2", "2π"],
    answer: "2π",
    explanation: "The rightmost point comes at the next complete turn.",
  },
  returnTask: {
    prompt: "Where does sine first reach 1 for x ≥ 3π?",
    choices: ["7π/2", "9π/2", "5π/2"],
    answer: "9π/2",
    explanation: "Add full turns to π/2 until the angle lies in the requested interval.",
    choiceChecks: {
      "7π/2": "Is the point at the top or bottom of the circle?",
      "5π/2": "Does the proposed angle reach the start of the interval?",
    },
  },
};
const symmetry: Recovery = {
  title: "Relate a negative angle to a reflected point",
  earlierLesson: "AP Precalculus, Topic 3.4",
  step: {
    prompt: "Reflect (4/5, 3/5) across the horizontal axis. Which coordinate changes sign?",
    choices: ["Both", "Vertical", "Horizontal"],
    answer: "Vertical",
    explanation: "Reflection across the horizontal axis reverses height.",
  },
  retry: {
    prompt: "If cos u = −0.4, find cos(−u).",
    choices: ["−0.4", "0.4", "0"],
    answer: "−0.4",
    explanation: "The horizontal coordinate stays fixed.",
  },
  returnTask: {
    prompt:
      "A function has f(−x) = −f(x) for all x and f(2) = 1. Which symmetry does its graph have?",
    choices: ["Vertical axis", "Horizontal axis", "Origin"],
    answer: "Origin",
    explanation: "The pair (x, y) goes to (−x, −y).",
    choiceChecks: {
      "Vertical axis": "Does the height stay fixed when the input changes sign?",
      "Horizontal axis": "Does the reflected point have the same input?",
    },
  },
};
const amplitude: Recovery = {
  title: "Halve the vertical span of a sinusoid",
  earlierLesson: "Integrated Math 3, Lesson 9.4",
  step: {
    prompt: "A sinusoid ranges from 1 to 7. Find its amplitude.",
    choices: ["3", "4", "6"],
    answer: "3",
    explanation: "Divide the span of 6 by two.",
  },
  retry: {
    prompt: "A sine curve has a maximum of −2 and a minimum of −12. What is its amplitude?",
    choices: ["−7", "10", "5"],
    answer: "5",
    explanation: "The extreme values differ by 10. Half is 5.",
  },
  returnTask: {
    prompt: "The range of a cosine curve is [−9, 5]. Find its amplitude.",
    choices: ["14", "7", "−2"],
    answer: "7",
    explanation: "The difference is 14. Each extreme is halfway across that span from the center.",
    choiceChecks: {
      "14": "Does amplitude measure the full peak-to-trough distance?",
      "−2": "Does the average measure distance or height?",
    },
  },
};
const midline: Recovery = {
  title: "Average the extreme heights of a sinusoid",
  earlierLesson: "Integrated Math 3, Lesson 9.4",
  step: {
    prompt: "A sine curve rises from a minimum of 2 to a maximum of 10. Find its midline height.",
    choices: ["4", "6", "12"],
    answer: "6",
    explanation: "Add 2 and 10. Divide by two.",
  },
  retry: {
    prompt: "A cosine curve has extremes −8 and −2. Find the center height.",
    choices: ["−5", "3", "5"],
    answer: "−5",
    explanation: "Both heights are below zero. Average them.",
  },
  returnTask: {
    prompt: "A sinusoid has range [−11, 3]. What is the midline height?",
    choices: ["−8", "7", "−4"],
    answer: "−4",
    explanation: "The sum is −8. Its half gives the center.",
    choiceChecks: {
      "7": "Does half the span locate the center or measure amplitude?",
      "−8": "How many values enter the mean?",
    },
  },
};
const period: Recovery = {
  title: "Find a full repeat with the same direction",
  earlierLesson: "Integrated Math 3, Lesson 9.3",
  step: {
    prompt: "Successive peaks of a sinusoid occur at 3 and 13 seconds. Find the period in seconds.",
    choices: ["5", "16", "10"],
    answer: "10",
    explanation: "Subtract the peak times.",
  },
  retry: {
    prompt:
      "A sine wave peaks at 4 seconds. Its next trough is at 10 seconds. Find the period in seconds.",
    choices: ["12", "6", "14"],
    answer: "12",
    explanation: "The time from peak to trough is half the period.",
  },
  returnTask: {
    prompt:
      "A sinusoid crosses its center at 1 second going up, at 8 going down and at 15 going up. These crossings are consecutive. Find the period in seconds.",
    choices: ["7", "14", "15"],
    answer: "14",
    explanation: "Subtract the two times with matching upward motion.",
    choiceChecks: {
      "7": "Do the two crossings have the same direction?",
      "15": "At what time did the cycle start?",
    },
  },
};
const frequency: Recovery = {
  title: "Convert cycle duration into cycles per unit",
  earlierLesson: "AP Precalculus, Topic 3.5",
  step: {
    prompt: "One cycle takes 20 seconds. How many cycles occur each second?",
    choices: ["1/20", "20", "10"],
    answer: "1/20",
    explanation: "Divide one cycle by 20 seconds.",
  },
  retry: {
    prompt: "Three cycles take 24 minutes. Find the frequency in cycles per minute.",
    choices: ["8", "1/8", "1/24"],
    answer: "1/8",
    explanation: "Divide 3 by 24.",
  },
  returnTask: {
    prompt: "A sinusoid has period 6π. Find its frequency in cycles per unit.",
    choices: ["1/3", "6π", "1/(6π)"],
    answer: "1/(6π)",
    explanation: "Take the reciprocal of the entire period.",
    choiceChecks: {
      "1/3": "Are the units radians or cycles per unit?",
      "6π": "Which number gives time per cycle?",
    },
  },
};
const basis: Recovery = {
  title: "Choose a parent from the starting height",
  earlierLesson: "AP Precalculus, Topic 3.4",
  step: {
    prompt: "At argument zero, which parent has value 1?",
    choices: ["Sine", "Cosine", "Both"],
    answer: "Cosine",
    explanation: "The unit point starts at (1, 0).",
  },
  retry: {
    prompt: "At argument zero, which parent crosses its midline?",
    choices: ["Both", "Cosine", "Sine"],
    answer: "Sine",
    explanation: "The vertical coordinate starts at zero.",
  },
  returnTask: {
    prompt: "At argument zero, a graph is at its minimum. Which parent and multiplier sign work?",
    choices: ["Negative cosine", "Positive cosine", "Negative sine"],
    answer: "Negative cosine",
    explanation: "Cosine starts at one. A negative factor sends that point to the lower extreme.",
    choiceChecks: {
      "Positive cosine": "Which sign would put the first point at the upper extreme?",
      "Negative sine": "Can a nonzero multiplier move a zero away from the midline?",
    },
  },
};
const scale: Recovery = {
  title: "Choose the signed scale at a known phase",
  earlierLesson: "Integrated Math 3, Lesson 9.4",
  step: {
    prompt: "The curve a cos x starts at −7. What is a?",
    choices: ["7", "0", "−7"],
    answer: "−7",
    explanation: "Use cos 0 = 1.",
  },
  retry: {
    prompt: "The curve a sin x falls at zero and has amplitude 5. Find a.",
    choices: ["−5", "5", "0"],
    answer: "−5",
    explanation: "A negative scale reverses the initial upward motion.",
  },
  returnTask: {
    prompt:
      "The graph a sin x + 4 crosses its midline upward at zero and has range [−2, 10]. Find a.",
    choices: ["−6", "6", "12"],
    answer: "6",
    explanation: "Half the vertical span gives 6. The upward crossing requires a positive factor.",
    choiceChecks: {
      "12": "Is the entire range width the amplitude?",
      "−6": "Which sign preserves the initial direction of sine?",
    },
  },
};
const angular: Recovery = {
  title: "Recover angular speed from a full period",
  earlierLesson: "AP Precalculus, Topic 3.5",
  step: {
    prompt: "A cycle takes 12 seconds. How many radians per second complete one turn in that time?",
    choices: ["π/6", "1/12", "12π"],
    answer: "π/6",
    explanation: "Divide 2π radians by 12 seconds.",
  },
  retry: {
    prompt: "A cycle spans 4π units. Find the positive coefficient b in sin(bx).",
    choices: ["4", "2", "1/2"],
    answer: "1/2",
    explanation: "Solve b × 4π = 2π.",
  },
  returnTask: {
    prompt:
      "A sine model takes 18 minutes per cycle. Find its positive angular speed in radians per minute.",
    choices: ["1/18", "π/9", "9π"],
    answer: "π/9",
    explanation: "Divide 2π radians by the cycle time.",
    choiceChecks: {
      "1/18": "How many radians correspond to a whole cycle?",
      "9π": "Does a longer period require a greater or smaller speed?",
    },
  },
};
const origin: Recovery = {
  title: "Locate the start of a horizontal translation",
  earlierLesson: "Integrated Math 3, Lesson 9.6",
  step: {
    prompt: "Where is the argument zero in sin(x − 7)?",
    choices: ["−7", "7", "0"],
    answer: "7",
    explanation: "Solve x − 7 = 0.",
  },
  retry: {
    prompt: "Move cos x left by π. Which argument gives that shift?",
    choices: ["x + π", "x − π", "πx"],
    answer: "x + π",
    explanation: "The new argument must vanish at −π.",
  },
  returnTask: {
    prompt:
      "Use a cosine rule with argument b(x − h). The chosen peak occurs where the argument is zero at x = −3π. Find h.",
    choices: ["3π", "0", "−3π"],
    answer: "−3π",
    explanation: "Set x − h to zero at the selected peak.",
    choiceChecks: {
      "0": "Is the selected peak at the origin?",
      "3π": "Which input cancels a positive translation?",
    },
  },
};
const vertical: Recovery = {
  title: "Separate the added height from a vertical stretch",
  earlierLesson: "Integrated Math 3, Lesson 9.6",
  step: {
    prompt: "What is the midline height of 8 sin x − 3?",
    choices: ["−3", "8", "3"],
    answer: "−3",
    explanation: "Move the original midline down 3.",
  },
  retry: {
    prompt: "Translate 2 cos x up by 5. What is the new rule?",
    choices: ["7 cos x", "2 cos x + 5", "2 cos(x + 5)"],
    answer: "2 cos x + 5",
    explanation: "Add the translation to every output.",
  },
  returnTask: {
    prompt: "Which constant d moves the midline of −9 sin x + d to y = 6?",
    choices: ["−9", "−6", "6"],
    answer: "6",
    explanation: "Set the added height equal to the required midline.",
    choiceChecks: {
      "−9": "Which number multiplies the parent function?",
      "−6": "Is the translation up or down?",
    },
  },
};
const height: Recovery = {
  title: "Apply a signed scale to a quarter-turn value",
  earlierLesson: "AP Precalculus, Topic 3.4",
  step: {
    prompt: "Evaluate sin(−π/2).",
    choices: ["0", "−1", "1"],
    answer: "−1",
    explanation: "A clockwise quarter turn puts the point at the bottom.",
  },
  retry: {
    prompt: "Find 3 cos(π/2) + 7.",
    choices: ["7", "10", "4"],
    answer: "7",
    explanation: "At the top, the horizontal coordinate is zero.",
  },
  returnTask: {
    prompt: "Evaluate −4 sin(−π/2) + 3.",
    choices: ["−1", "3", "7"],
    answer: "7",
    explanation: "The sine is −1. Multiply by −4, then add 3.",
    choiceChecks: {
      "3": "Is the vertical coordinate zero at the bottom?",
      "−1": "Which sign does sine have after a clockwise quarter turn?",
    },
  },
};
const model: Recovery = {
  title: "Use motion to choose a signed sine model",
  earlierLesson: "Integrated Math 3, Lesson 9.4",
  step: {
    prompt: "A buoy starts at its mean height and rises. Which sign of a fits a sin t + d?",
    choices: ["Negative", "Zero", "Positive"],
    answer: "Positive",
    explanation: "Sine increases from zero.",
  },
  retry: {
    prompt:
      "A wheel marker starts level with the axle and falls. The radius is 3 cm. Find a in a sin t + d.",
    choices: ["−3", "3", "6"],
    answer: "−3",
    explanation: "The radius sets the amplitude. The initial drop requires a negative factor.",
  },
  returnTask: {
    prompt:
      "A lift oscillates from 4 to 20 m. At time zero it passes the center moving down. Find a in a sin t + d.",
    choices: ["−16", "−8", "8"],
    answer: "−8",
    explanation: "Halve the span. The negative sign produces a descending crossing.",
    choiceChecks: {
      "8": "Which sign reverses the initial rise of sine?",
      "−16": "Is the full height difference the distance from the center?",
    },
  },
};
const predict: Recovery = {
  title: "Follow a periodic event through quarter cycles",
  earlierLesson: "Integrated Math 3, Lesson 9.3",
  step: {
    prompt: "A sinusoidal tide starts at its mean and rises. After a quarter cycle, where is it?",
    choices: ["Peak", "Mean", "Trough"],
    answer: "Peak",
    explanation: "It reaches its highest value after a quarter cycle.",
  },
  retry: {
    prompt: "A sinusoidal height starts at its minimum. After half a cycle, where is it?",
    choices: ["Minimum", "Maximum", "Center"],
    answer: "Maximum",
    explanation: "A half turn reaches the opposite extreme.",
  },
  returnTask: {
    prompt:
      "A float follows a sinusoid from 3 to 15 cm. It starts at its center and falls. What is its height in cm after one and three quarter cycles?",
    choices: ["3", "9", "15"],
    answer: "15",
    explanation: "Remove a complete cycle. The first three quarters end at low, center and high.",
    choiceChecks: {
      "3": "Which extreme comes after the first quarter?",
      "9": "At which fractions of the cycle does the float cross the center?",
    },
  },
};
export function wavesRecovery(row: number, part: string): Recovery | undefined {
  if (row === 914) {
    if (part === "coordinate") return coordinate;
    if (["first", "second", "third"].includes(part)) return turn;
    if (part === "peak") return peak;
    if (part === "symmetry") return symmetry;
  }
  if (row === 915) {
    if (part === "amplitude") return amplitude;
    if (part === "midline") return midline;
    if (part === "period") return period;
    if (part === "frequency") return frequency;
    if (part === "direction") return graphsRecovery(853, "first");
    if (part === "bend") return graphsRecovery(854, "curve");
  }
  if (row === 850) {
    if (part === "basis") return basis;
    if (part === "a") return scale;
    if (part === "b") return angular;
    if (part === "h") return origin;
    if (part === "d") return midline;
  }
  if (row === 916) {
    if (part === "amplitude") return transformationsRecovery(886, "a");
    if (part === "midline") return vertical;
    if (part === "period") return transformationsRecovery(886, "b");
    if (part === "shift") return transformationsRecovery(886, "c");
    if (part === "start" || part === "next") return height;
  }
  if (row === 917) {
    if (part === "a") return model;
    if (part === "d") return midline;
    if (part === "period") return period;
    if (part === "b") return angular;
    if (part === "predict") return predict;
    if (part === "residual") return selectionRecovery(889, "residual");
  }
  return undefined;
}
