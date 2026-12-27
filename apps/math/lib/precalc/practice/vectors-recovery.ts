import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { circleRecovery } from "./circle-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const length = circleRecovery(911, "radius");
const opposite: Recovery = {
  title: "Locate the side opposite the included angle",
  earlierLesson: "Integrated Math 2, Lesson 4.8",
  step: {
    prompt: "In triangle ABC, which side is opposite angle B?",
    choices: ["AC", "BC", "AB"],
    answer: "AC",
    explanation: "The endpoints must exclude B.",
  },
  retry: {
    prompt: "The sides MP and MQ meet at M. Which side faces angle M?",
    choices: ["MP", "PQ", "MQ"],
    answer: "PQ",
    explanation: "Join P and Q to face the angle at M.",
  },
  returnTask: {
    prompt:
      "Two arrows ST and SU share a tail. Which length enters the subtractive term in the numerator for cos ∠TSU?",
    choices: ["ST", "SU", "TU"],
    answer: "TU",
    explanation: "Use ST² + SU² − TU². The segment between the heads faces the required angle.",
    choiceChecks: {
      ST: "Does this side touch the common tail?",
      SU: "Which side joins the heads?",
    },
  },
};
const squared: Recovery = {
  title: "Square both changes between two heads",
  earlierLesson: "Integrated Math 1, Lesson 10.4",
  step: {
    prompt: "What is the squared distance from (2, 1) to (5, 5)?",
    choices: ["5", "25", "49"],
    answer: "25",
    explanation: "Square the changes 3 and 4 separately and add them.",
  },
  retry: {
    prompt: "For P = (−1, 4) and Q = (4, 2), find PQ².",
    choices: ["29", "9", "21"],
    answer: "29",
    explanation: "The changes are 5 and −2. Both squares are positive.",
  },
  returnTask: {
    prompt: "Arrow heads are (3, −1) and (−2, 4). Find the squared distance between them.",
    choices: ["0", "10", "50"],
    answer: "50",
    explanation: "The changes are −5 and 5. Each square is 25.",
    choiceChecks: {
      "0": "Did you square the changes before adding?",
      "10": "Does the formula use absolute changes or squared changes?",
    },
  },
};
const cosine: Recovery = {
  title: "Rearrange the cosine rule for the included angle",
  earlierLesson: "Integrated Math 2, Lesson 4.8",
  step: {
    prompt: "If c² = a² + b² − 2ab cos C, what equals 2ab cos C?",
    choices: ["a² + b² + c²", "a² + b² − c²", "c² − a² − b²"],
    answer: "a² + b² − c²",
    explanation: "Add the cosine term to each side. Subtract c².",
  },
  retry: {
    prompt: "Sides 5 and 7 enclose angle C. What divides 5² + 7² − c² to give cos C?",
    choices: ["70", "35", "12"],
    answer: "70",
    explanation: "Use twice the product of the adjacent lengths.",
  },
  returnTask: {
    prompt:
      "Two arrows of length 5 share a tail. Their heads are 8 apart. What is the cosine of the angle between them?",
    choices: ["7/25", "−7/25", "−14/25"],
    answer: "−7/25",
    explanation: "Compute (25 + 25 − 64)/50. The negative sign indicates an obtuse angle.",
    choiceChecks: {
      "7/25": "Is 8² greater than the sum of the two other squares?",
      "−14/25": "What factor multiplies the two lengths in the denominator?",
    },
  },
};
const angle: Recovery = {
  title: "Recover the smaller angle from its cosine",
  earlierLesson: "AP Precalculus, Topic 3.9",
  step: {
    prompt: "Which interval is the exact range of the principal inverse cosine in degrees?",
    choices: ["[0, 180]", "[−90, 90]", "[0, 360)"],
    answer: "[0, 180]",
    explanation: "Cosine decreases from 1 to −1 over the first half turn.",
  },
  retry: {
    prompt: "Find arccos(−1/2) in degrees.",
    choices: ["60", "240", "120"],
    answer: "120",
    explanation: "Use the second quadrant for a negative cosine on the principal interval.",
  },
  returnTask: {
    prompt:
      "The cosine of the angle between two vectors is −√2/2. What is the smaller angle in degrees?",
    choices: ["225", "135", "45"],
    answer: "135",
    explanation: "Use a 45° reference angle in quadrant II.",
    choiceChecks: {
      "45": "Should the cosine of an acute angle be negative?",
      "225": "Is this angle within a half turn?",
    },
  },
};
const change: Recovery = {
  title: "Subtract the tail from the head on each axis",
  earlierLesson: "Integrated Math 1, Lesson 13.2",
  step: {
    prompt: "A translation moves (2, 1) to (5, 1). What is its horizontal change?",
    choices: ["−3", "3", "5"],
    answer: "3",
    explanation: "Subtract the starting coordinate 2 from 5.",
  },
  retry: {
    prompt: "A point moves from (4, −3) to (2, 1). Find the translation vector.",
    choices: ["⟨2, −4⟩", "⟨−2, 4⟩", "⟨−2, −2⟩"],
    answer: "⟨−2, 4⟩",
    explanation: "Move two units left and four up.",
  },
  returnTask: {
    prompt: "What displacement takes (−3, 2) to (1, −5)?",
    choices: ["⟨4, −7⟩", "⟨−4, 7⟩", "⟨−2, −3⟩"],
    answer: "⟨4, −7⟩",
    explanation:
      "Subtract each starting value from its final value. The arrow goes right and down.",
    choiceChecks: {
      "⟨−4, 7⟩": "Which point is the starting point?",
      "⟨−2, −3⟩": "Does displacement use the sum or difference of positions?",
    },
  },
};
const direction: Recovery = {
  title: "Adjust an inverse tangent to the direction of a ray",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "Find the principal arctangent of −1 in degrees.",
    choices: ["135", "−45", "45"],
    answer: "−45",
    explanation: "Tangent is negative at −45° in the principal interval.",
  },
  retry: {
    prompt:
      "A ray passes through (−2, 2). Its principal arctangent is −45°. Give the direction in [0°, 360°).",
    choices: ["315°", "45°", "135°"],
    answer: "135°",
    explanation: "The ray is in quadrant II. Add 180°.",
  },
  returnTask: {
    prompt:
      "A vector points right and down with principal arctangent −30°. What is its direction in [0°, 360°)?",
    choices: ["150°", "330°", "30°"],
    answer: "330°",
    explanation: "Add one turn to the negative angle. Its terminal ray stays in quadrant IV.",
    choiceChecks: {
      "150°": "Would a half turn preserve the ray?",
      "30°": "Is the vertical component positive or negative?",
    },
  },
};
const sum: Recovery = {
  title: "Combine corresponding components of two arrows",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "What is the horizontal component of ⟨3, 2⟩ + ⟨−1, 4⟩?",
    choices: ["4", "6", "2"],
    answer: "2",
    explanation: "Add 3 and −1 along the horizontal axis.",
  },
  retry: {
    prompt: "Find the vertical component of ⟨1, −5⟩ + ⟨−3, 2⟩.",
    choices: ["−3", "−7", "−2"],
    answer: "−3",
    explanation: "Add −5 and 2 along the vertical axis.",
  },
  returnTask: {
    prompt: "Which vector gives the net change for ⟨−4, 1⟩ followed by ⟨6, −3⟩?",
    choices: ["⟨−10, 4⟩", "⟨2, −2⟩", "⟨−3, 3⟩"],
    answer: "⟨2, −2⟩",
    explanation: "The horizontal sum is 2. The vertical sum is −2.",
    choiceChecks: {
      "⟨−10, 4⟩": "Do consecutive moves require addition or subtraction?",
      "⟨−3, 3⟩": "Which two entries describe horizontal motion?",
    },
  },
};
const scale: Recovery = {
  title: "Multiply both components by a signed factor",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "What is 2⟨3, −1⟩?",
    choices: ["⟨6, −1⟩", "⟨6, −2⟩", "⟨5, 1⟩"],
    answer: "⟨6, −2⟩",
    explanation: "Double both signed components.",
  },
  retry: {
    prompt: "What is −⟨−4, 3⟩?",
    choices: ["⟨4, −3⟩", "⟨−4, −3⟩", "⟨4, 3⟩"],
    answer: "⟨4, −3⟩",
    explanation: "Multiplication by −1 reverses both signs.",
  },
  returnTask: {
    prompt: "A vector is ⟨−1, 5⟩. Which vector is three times as long in the opposite direction?",
    choices: ["⟨−3, 15⟩", "⟨3, 15⟩", "⟨3, −15⟩"],
    answer: "⟨3, −15⟩",
    explanation: "Multiply both components by −3.",
    choiceChecks: {
      "⟨−3, 15⟩": "Which sign of a factor reverses direction?",
      "⟨3, 15⟩": "What is the sign of the new vertical component?",
    },
  },
};
const dot: Recovery = {
  title: "Add the two products to obtain one scalar",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "In ⟨2, 5⟩ · ⟨−3, 1⟩, what is the horizontal product?",
    choices: ["−6", "−1", "2"],
    answer: "−6",
    explanation: "Multiply the first entries, 2 and −3.",
  },
  retry: {
    prompt: "Find ⟨4, −3⟩ · ⟨1, 2⟩.",
    choices: ["10", "−2", "⟨4, −6⟩"],
    answer: "−2",
    explanation: "Add 4 and −6 to obtain a single number.",
  },
  returnTask: {
    prompt: "What is the dot product of ⟨−2, 6⟩ and ⟨3, 1⟩?",
    choices: ["⟨1, 7⟩", "12", "0"],
    answer: "0",
    explanation: "The two products are −6 and 6. They cancel.",
    choiceChecks: {
      "12": "Which product has a negative sign?",
      "⟨1, 7⟩": "Is a dot product a number or a vector?",
    },
  },
};
const normalize: Recovery = {
  title: "Use the same positive divisor for both components",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "Which factor changes a length of 5 to a length of 1 without reversing the arrow?",
    choices: ["5", "−1/5", "1/5"],
    answer: "1/5",
    explanation: "Multiply by the positive reciprocal of the length.",
  },
  retry: {
    prompt: "Divide ⟨8, −6⟩ by 10.",
    choices: ["⟨4/5, −3/5⟩", "⟨4/5, −6⟩", "⟨−4/5, 3/5⟩"],
    answer: "⟨4/5, −3/5⟩",
    explanation: "Divide each entry by 10. Preserve both signs.",
  },
  returnTask: {
    prompt: "Which unit vector points along ⟨−5, 12⟩?",
    choices: ["⟨5/13, −12/13⟩", "⟨−5/13, 12/13⟩", "⟨−5/17, 12/17⟩"],
    answer: "⟨−5/13, 12/13⟩",
    explanation: "The magnitude is 13. Divide both components by 13.",
    choiceChecks: {
      "⟨5/13, −12/13⟩": "Does a positive divisor reverse either sign?",
      "⟨−5/17, 12/17⟩": "How does the magnitude depend on the squares of the entries?",
    },
  },
};
const unit: Recovery = {
  title: "Check the length and orientation after scaling",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "A vector has length 4. What length results from a factor of −2?",
    choices: ["−8", "8", "2"],
    answer: "8",
    explanation: "Multiply the original length by the absolute value of the factor.",
  },
  retry: {
    prompt: "A unit vector points east. Where does its negative point?",
    choices: ["East", "North", "West"],
    answer: "West",
    explanation: "A factor of −1 reverses the arrow.",
  },
  returnTask: {
    prompt: "Which factor preserves both length and direction for a nonzero vector?",
    choices: ["1", "−1", "2"],
    answer: "1",
    explanation:
      "A positive factor preserves direction. Its magnitude must be one to preserve length.",
    choiceChecks: {
      "2": "What happens to the length when you double each component?",
      "−1": "Does a negative factor preserve direction?",
    },
  },
};
const zero: Recovery = {
  title: "Check whether an arrow has a direction",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "A vector starts and ends at (3, 4). What is its length?",
    choices: ["5", "0", "7"],
    answer: "0",
    explanation: "Both component changes are zero.",
  },
  retry: {
    prompt: "Which vector has no direction?",
    choices: ["⟨0, 0⟩", "⟨0, 2⟩", "⟨−1, 0⟩"],
    answer: "⟨0, 0⟩",
    explanation: "Only the zero vector has no direction.",
  },
  returnTask: {
    prompt: "Which number can multiply the zero vector to give a unit vector?",
    choices: ["1", "0", "None"],
    answer: "None",
    explanation: "Both components remain zero under every scalar multiplication.",
    choiceChecks: {
      "0": "What length does a unit vector require?",
      "1": "Does multiplication by one change the original length?",
    },
  },
};
const position: Recovery = {
  title: "Use a common input for the two coordinates",
  earlierLesson: "AP Precalculus, Topic 4.1",
  step: {
    prompt: "For x = 3t and y = t + 5, find the point at t = 2.",
    choices: ["(6, 7)", "(7, 6)", "(6, 11)"],
    answer: "(6, 7)",
    explanation: "Substitute 2 in both expressions. Write x first.",
  },
  retry: {
    prompt: "For x = 2 − t and y = t², find the point at t = 3.",
    choices: ["(1, 9)", "(−1, 9)", "(−1, 6)"],
    answer: "(−1, 9)",
    explanation: "Subtract 3 from 2 and square 3.",
  },
  returnTask: {
    prompt: "At t = 4, find the position if x = t − 6 and y = 3 − t².",
    choices: ["(−2, −1)", "(−2, 1)", "(−2, −13)"],
    answer: "(−2, −13)",
    explanation: "Evaluate 3 − 16 for the second coordinate.",
    choiceChecks: {
      "(−2, −1)": "Which operation applies to the time before subtraction?",
      "(−2, 1)": "Should the second expression use time or the first coordinate?",
    },
  },
};
const velocity: Recovery = {
  title: "Divide each displacement by the same elapsed time",
  earlierLesson: "AP Precalculus, Topic 4.3",
  step: {
    prompt: "On [2, 7] seconds, how many seconds elapse?",
    choices: ["7", "5", "9"],
    answer: "5",
    explanation: "Subtract the starting time from the final time.",
  },
  retry: {
    prompt:
      "The horizontal coordinate falls by 12 meters in 4 seconds. What is its average rate in meters per second?",
    choices: ["3", "−12", "−3"],
    answer: "−3",
    explanation: "Divide −12 by 4 to retain the direction.",
  },
  returnTask: {
    prompt:
      "A displacement of ⟨8, −4⟩ meters occurs from 3 to 5 seconds. What is the average velocity in meters per second?",
    choices: ["⟨4, −2⟩", "⟨8, −4⟩", "⟨4, 2⟩"],
    answer: "⟨4, −2⟩",
    explanation: "Divide both components by 5 − 3.",
    choiceChecks: {
      "⟨8, −4⟩": "Did you use the full displacement or a rate per second?",
      "⟨4, 2⟩": "Which way does the vertical change point?",
    },
  },
};
const initial: Recovery = {
  title: "Recover the initial coordinate from a later reading",
  earlierLesson: "Integrated Math 1, Lesson 5.1",
  step: {
    prompt:
      "A cart starts at x = 2 and moves right 3 units per second. Which rule gives x at time t?",
    choices: ["3 + 2t", "2 + 3t", "2 − 3t"],
    answer: "2 + 3t",
    explanation: "Use the starting value as the constant and multiply the rate by time.",
  },
  retry: {
    prompt: "A meter reads 12 after 2 hours. It rises 4 per hour. What was its initial reading?",
    choices: ["4", "8", "20"],
    answer: "4",
    explanation: "Subtract two increases of 4 from 12.",
  },
  returnTask: {
    prompt:
      "At 3 seconds a cart has x = −2. It moves left at 2 units per second. Find x at time zero.",
    choices: ["−8", "6", "4"],
    answer: "4",
    explanation: "Subtract the signed change of −6 from −2.",
    choiceChecks: {
      "6": "Did you use the observed position as well as the change?",
      "−8": "To go back in time, should you add or subtract the signed change?",
    },
  },
};
const rate: Recovery = {
  title: "Calculate a signed rate from two observations",
  earlierLesson: "Integrated Math 1, Lesson 4.2",
  step: {
    prompt: "A coordinate changes from 5 to −1. Find its signed change.",
    choices: ["6", "−6", "4"],
    answer: "−6",
    explanation: "Subtract 5 from −1.",
  },
  retry: {
    prompt:
      "The position rises from 3 to 15 between 1 and 4 seconds. Find the rate in units per second.",
    choices: ["3", "12", "4"],
    answer: "4",
    explanation: "Divide the change of 12 by 3 seconds.",
  },
  returnTask: {
    prompt:
      "A coordinate drops from 4 at 2 seconds to −8 at 6 seconds. Find the rate in units per second.",
    choices: ["−3", "−2", "3"],
    answer: "−3",
    explanation: "Divide −12 by 6 − 2.",
    choiceChecks: {
      "3": "Does the coordinate increase or decrease?",
      "−2": "Which two time readings determine the interval width?",
    },
  },
};
const final: Recovery = {
  title: "Measure the final position from the origin",
  earlierLesson: "AP Precalculus, Topic 4.9",
  step: {
    prompt: "A cart finishes at (3, 4) meters. How far is it from the origin?",
    choices: ["7 m", "5 m", "25 m"],
    answer: "5 m",
    explanation: "Find the length of the position vector. Take the square root of 9 + 16.",
  },
  retry: {
    prompt:
      "A marker starts at (9, 0) and ends at (−2, 0) in meters. What is its final distance from the origin?",
    choices: ["2 m", "11 m", "9 m"],
    answer: "2 m",
    explanation: "Measure from zero to −2. The start does not affect the final distance.",
  },
  returnTask: {
    prompt:
      "A robot starts at (6, 0) meters and ends at (6, 8) meters. Find its final distance from the origin.",
    choices: ["8 m", "6 m", "10 m"],
    answer: "10 m",
    explanation: "Use both final coordinates. The square root of 36 + 64 is 10.",
    choiceChecks: {
      "8 m": "Which two coordinates locate the endpoint relative to zero?",
      "6 m": "Does the final vertical coordinate also contribute to distance?",
    },
  },
};
const travel: Recovery = {
  title: "Use constant speed and elapsed time for the trip length",
  earlierLesson: "AP Precalculus, Topic 4.9",
  step: {
    prompt: "A velocity is (−3, 4) m/s. Find the speed.",
    choices: ["1 m/s", "5 m/s", "7 m/s"],
    answer: "5 m/s",
    explanation: "The velocity magnitude is the square root of 9 + 16.",
  },
  retry: {
    prompt: "A drone flies at 4 m/s for 3 seconds. How far does it travel?",
    choices: ["12 m", "7 m", "4 m"],
    answer: "12 m",
    explanation: "Multiply constant speed by elapsed time.",
  },
  returnTask: {
    prompt:
      "A cart starts at (7, 0) meters. It moves left at 3 m/s for 2 seconds. How far does it travel?",
    choices: ["1 m", "3 m", "6 m"],
    answer: "6 m",
    explanation:
      "It moves 3 meters each second for 2 seconds. It finishes 1 meter from the origin.",
    choiceChecks: {
      "1 m": "Is that the final distance from zero or the length of the trip?",
      "3 m": "How many seconds does the cart move?",
    },
  },
};
const checks: Record<number, Record<string, Recovery | undefined>> = {
  934: { opposite, squared, cosine, angle },
  935: { components: change, magnitude: length, direction, sum, scale, dot },
  965: { length, x: normalize, y: normalize, unit, zero },
  966: { dot, angle, x: sum, y: sum, length },
  936: { start: position, end: position, change, velocity, distance: length },
  967: { initial, horizontal: rate, vertical: rate, end: position, speed: length, final, travel },
};
export function vectorsRecovery(row: number, part: string): Recovery | undefined {
  const group = checks[row];
  return group && Object.hasOwn(group, part) ? group[part] : undefined;
}
