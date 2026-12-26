import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { polynomialsRecovery } from "./polynomials-recovery";
type Recovery = Omit<LessonCheck, "entry">;
const isolate: Recovery = {
  title: "Isolate the trigonometric value",
  earlierLesson: "Integrated Math 2, Lesson 13.5",
  step: {
    prompt: "If 3 sin x − 1 = 2, find sin x.",
    choices: ["3", "1/3", "1"],
    answer: "1",
    explanation: "Add 1 and divide by 3.",
  },
  retry: {
    prompt: "If 4 cos t + 3 = 1, find cos t.",
    choices: ["−2", "−1/2", "1/2"],
    answer: "−1/2",
    explanation: "Subtract 3 before dividing by 4.",
  },
  returnTask: {
    prompt: "If 5 − 6 sin t = 2, find sin t.",
    choices: ["1/2", "−1/2", "3"],
    answer: "1/2",
    explanation: "Divide −3 by −6.",
    choiceChecks: {
      "−1/2": "What is the sign of a negative divided by a negative?",
      "3": "What coefficient still multiplies the sine after subtraction?",
    },
  },
};
const principal: Recovery = {
  title: "Restrict an inverse sine to its principal interval",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "Which is arcsin(1)?",
    choices: ["π/2", "5π/2", "−π/2"],
    answer: "π/2",
    explanation: "The top point occurs at π/2 on the right semicircle.",
  },
  retry: {
    prompt: "Which is arcsin(−1)?",
    choices: ["3π/2", "π/2", "−π/2"],
    answer: "−π/2",
    explanation: "Stay between −π/2 and π/2 and use the bottom point.",
  },
  returnTask: {
    prompt: "Which is arcsin(−√2/2)?",
    choices: ["π/4", "−π/4", "5π/4"],
    answer: "−π/4",
    explanation: "Use the fourth quadrant and the negative angle in the principal interval.",
    choiceChecks: {
      "5π/4": "Is that angle in the range of inverse sine?",
      "π/4": "Is the given height above zero?",
    },
  },
};
const roots: Recovery = {
  title: "Locate all angles for a specified height",
  earlierLesson: "Integrated Math 3, Lesson 9.7",
  step: {
    prompt: "Where does sin x = 1 on [0, 2π)?",
    choices: ["π", "π/2", "3π/2"],
    answer: "π/2",
    explanation: "Only the top point has height 1.",
  },
  retry: {
    prompt: "Where does sin x = 0 on [0, 2π)?",
    choices: ["0 and π", "0 only", "π and 2π"],
    answer: "0 and π",
    explanation: "Both horizontal rays qualify. Exclude the right endpoint.",
  },
  returnTask: {
    prompt: "Find all angles with sine −√2/2 on [2π, 4π).",
    choices: ["15π/4 only", "5π/4 and 7π/4", "13π/4 and 15π/4"],
    answer: "13π/4 and 15π/4",
    explanation: "Use both lower quadrants. Add 2π to each angle in the first turn.",
    choiceChecks: {
      "15π/4 only": "Which other point lies at this height?",
      "5π/4 and 7π/4": "Which turn does the specified interval cover?",
    },
  },
};
const reciprocal: Recovery = {
  title: "Take the reciprocal of the signed ratio",
  earlierLesson: "Integrated Math 2, Lesson 13.1",
  step: {
    prompt: "If cos x = −1/4, find sec x.",
    choices: ["4", "−1/4", "−4"],
    answer: "−4",
    explanation: "Invert the fraction and preserve the negative sign.",
  },
  retry: {
    prompt: "If sin x = 3/7, find csc x.",
    choices: ["−7/3", "7/3", "3/7"],
    answer: "7/3",
    explanation: "Take the reciprocal of sine.",
  },
  returnTask: {
    prompt: "If sec t = 5/4 and csc t = −5/3, find sin t.",
    choices: ["−3/5", "4/5", "−5/3"],
    answer: "−3/5",
    explanation: "Use the reciprocal of cosecant.",
    choiceChecks: {
      "4/5": "Which ratio is paired with sine?",
      "−5/3": "What must sine times cosecant equal?",
    },
  },
};
const quotient: Recovery = {
  title: "Write cotangent using both coordinates",
  earlierLesson: "Integrated Math 2, Lesson 13.1",
  step: {
    prompt: "Which quotient is cot x wherever the cotangent exists?",
    choices: ["1 / sin x", "cos x / sin x", "sin x / cos x"],
    answer: "cos x / sin x",
    explanation: "Divide cosine by sine.",
  },
  retry: {
    prompt: "A ray passes through (−3, 7). Find cot θ.",
    choices: ["−3/7", "−7/3", "3/7"],
    answer: "−3/7",
    explanation: "The common radius cancels. Use horizontal over vertical.",
  },
  returnTask: {
    prompt: "Find cot θ for the ray through (0, −8).",
    choices: ["Undefined", "−8", "0"],
    answer: "0",
    explanation: "Divide the zero horizontal coordinate by the nonzero vertical coordinate.",
    choiceChecks: {
      Undefined: "Which coordinate is the denominator for cotangent?",
      "−8": "Is the vertical coordinate by itself a ratio?",
    },
  },
};
const pole: Recovery = {
  title: "Locate poles of reciprocal functions",
  earlierLesson: "Integrated Math 3, Lesson 9.5",
  step: {
    prompt: "Where does csc x have a vertical asymptote?",
    choices: ["x = π/2", "x = π/4", "x = π"],
    answer: "x = π",
    explanation: "The denominator is sine. It vanishes at π.",
  },
  retry: {
    prompt: "Find the first positive vertical asymptote of sec x.",
    choices: ["2π", "π/2", "π"],
    answer: "π/2",
    explanation: "Cosine first vanishes at a quarter turn.",
  },
  returnTask: {
    prompt: "Which pair bounds one complete cosecant branch?",
    choices: ["−π and 0", "0 and 2π", "π/2 and 3π/2"],
    answer: "−π and 0",
    explanation: "Use consecutive zeros of sine.",
    choiceChecks: {
      "0 and 2π": "Does another pole lie between these inputs?",
      "π/2 and 3π/2": "Does sine vanish at either of these inputs?",
    },
  },
};
const zero: Recovery = {
  title: "Find a cotangent zero without losing its domain",
  earlierLesson: "Integrated Math 3, Lesson 9.5",
  step: {
    prompt: "Which function is zero at π/2?",
    choices: ["Tangent", "Cosecant", "Cotangent"],
    answer: "Cotangent",
    explanation: "Cosine is zero and sine is 1.",
  },
  retry: {
    prompt: "At 3π/2, cosine is 0 and sine is −1. Find cotangent.",
    choices: ["−1", "0", "Undefined"],
    answer: "0",
    explanation: "The numerator vanishes and the denominator does not.",
  },
  returnTask: {
    prompt: "What is the first cotangent zero strictly after π?",
    choices: ["3π/2", "2π", "π/2"],
    answer: "3π/2",
    explanation: "Locate the next vertical ray after the negative horizontal ray.",
    choiceChecks: {
      "2π": "Does sine vanish at this angle?",
      "π/2": "Does this angle follow the specified starting value?",
    },
  },
};
const range: Recovery = {
  title: "Transform the range of a reciprocal function",
  earlierLesson: "Integrated Math 3, Lesson 9.5",
  step: {
    prompt: "Which value can sec x attain?",
    choices: ["1/2", "−1", "0"],
    answer: "−1",
    explanation: "A reciprocal cosine has magnitude at least 1.",
  },
  retry: {
    prompt: "What is the smallest positive value of 3 csc x?",
    choices: ["3", "1", "1/3"],
    answer: "3",
    explanation: "Multiply the lower positive boundary by 3.",
  },
  returnTask: {
    prompt: "For y = 4 sec x − 1, what is the least output on the upper branch?",
    choices: ["4", "−5", "3"],
    answer: "3",
    explanation: "Start at 1. Multiply by 4 and subtract 1.",
    choiceChecks: {
      "4": "What vertical shift follows the stretch?",
      "−5": "Which branch comes from positive cosine?",
    },
  },
};
const missing: Recovery = {
  title: "Select the signed square root for the missing ratio",
  earlierLesson: "Integrated Math 2, Lesson 13.1",
  step: {
    prompt: "If cos² x = 9/25, find sin² x.",
    choices: ["4/5", "9/25", "16/25"],
    answer: "16/25",
    explanation: "Subtract the square from 1.",
  },
  retry: {
    prompt: "If sin² x = 49/625 in quadrant III, find sin x.",
    choices: ["−49/625", "−7/25", "7/25"],
    answer: "−7/25",
    explanation: "The vertical coordinate is negative. Take the negative square root.",
  },
  returnTask: {
    prompt: "If cos t = −12/13 in quadrant II, find sin t.",
    choices: ["5/13", "−5/13", "25/169"],
    answer: "5/13",
    explanation: "The square is 25/169. The point is above the axis.",
    choicePractice: {
      "−5/13": {
        earlierLesson: "Integrated Math 2, Lesson 13.1",
        step: {
          prompt: "The terminal ray of θ lies in quadrant IV. What is the sign of sin θ?",
          choices: ["Positive", "Zero", "Negative"],
          answer: "Negative",
          explanation:
            "In quadrant IV the unit circle point lies below the horizontal axis. Its vertical coordinate is negative.",
        },
        retry: {
          prompt:
            "The terminal ray of α lies above the horizontal axis. For r > 0, what is the sign of r sin α?",
          choices: ["Negative", "Positive", "Zero"],
          answer: "Positive",
          explanation:
            "Above the axis, sin α is positive. Multiplying by a positive radius keeps that sign.",
        },
      },
      "25/169": {
        earlierLesson: "Integrated Math 2, Lesson 13.1",
        step: {
          prompt: "If sin² θ = 64/289, what is |sin θ|?",
          choices: ["8/17", "64/289", "8/289"],
          answer: "8/17",
          explanation:
            "Take the square root of the numerator and denominator. The magnitude is √64/√289 = 8/17.",
        },
        retry: {
          prompt: "If (r sin α)² = 36, what is |r sin α|?",
          choices: ["36", "18", "6"],
          answer: "6",
          explanation:
            "The magnitude is the nonnegative square root of 36. Since 6² = 36, the magnitude is 6.",
        },
      },
    },
    choiceChecks: {
      "−5/13": "Which sign does height have here?",
      "25/169": "Is the result a square or the requested coordinate?",
    },
  },
};
const square: Recovery = {
  title: "Divide the Pythagorean identity by a square",
  earlierLesson: "Integrated Math 2, Lesson 13.1",
  step: {
    prompt: "Which expression equals 1/cos² x on its domain?",
    choices: ["sec² x", "csc² x", "tan² x"],
    answer: "sec² x",
    explanation: "Square the reciprocal cosine.",
  },
  retry: {
    prompt: "Which expression equals cos² x / sin² x when sine is nonzero?",
    choices: ["tan² x", "sec² x", "cot² x"],
    answer: "cot² x",
    explanation: "Square the quotient cosine over sine.",
  },
  returnTask: {
    prompt: "Divide sin² x + cos² x = 1 by sin² x. What follows where defined?",
    choices: ["1 + cot² x = 1", "1 + cot² x = csc² x", "1 + tan² x = sec² x"],
    answer: "1 + cot² x = csc² x",
    explanation: "Divide both sides by the same squared sine.",
    choiceChecks: {
      "1 + tan² x = sec² x": "Which divisor would yield a squared tangent?",
      "1 + cot² x = 1": "What happens to the right side when you divide?",
    },
  },
};
const twice: Recovery = {
  title: "Expand sine of a doubled angle",
  earlierLesson: "Integrated Math 2, Lesson 13.4",
  step: {
    prompt: "Write sin(2x) using sin x and cos x.",
    choices: ["sin² x", "2 sin x cos x", "2 sin x"],
    answer: "2 sin x cos x",
    explanation: "Use the sine sum formula with both angles equal.",
  },
  retry: {
    prompt: "If sin x cos x = −1/8, find sin(2x).",
    choices: ["−1/4", "−1/8", "1/4"],
    answer: "−1/4",
    explanation: "Multiply the product by 2.",
  },
  returnTask: {
    prompt: "If sin x = 5/13 and cos x = −12/13, find sin(2x).",
    choices: ["−60/169", "120/169", "−120/169"],
    answer: "−120/169",
    explanation: "Double the signed product of the two ratios.",
    choiceChecks: {
      "−60/169": "How many equal products occur in the sine sum?",
      "120/169": "What is the sign of the product?",
    },
  },
};
const sum: Recovery = {
  title: "Expand sine of a sum using cross products",
  earlierLesson: "Integrated Math 2, Lesson 13.3",
  step: {
    prompt: "Complete sin(a + b) = sin a cos b + …",
    choices: ["cos a sin b", "sin a sin b", "cos a cos b"],
    answer: "cos a sin b",
    explanation: "Exchange the roles of the angles in the first product.",
  },
  retry: {
    prompt: "Find sin(x + π/2).",
    choices: ["−cos x", "sin x", "cos x"],
    answer: "cos x",
    explanation: "Use cos(π/2) = 0 and sin(π/2) = 1.",
  },
  returnTask: {
    prompt: "If sin x = 3/5 and cos x = 4/5, find sin(x + π/4).",
    choices: ["7/5", "7√2/10", "−√2/10"],
    answer: "7√2/10",
    explanation: "Multiply each ratio by √2/2 and add.",
    choiceChecks: {
      "−√2/10": "Does a sum of angles require subtraction in the sine formula?",
      "7/5": "Which unit circle factors multiply the given ratios?",
    },
  },
};
const difference: Recovery = {
  title: "Expand cosine of a difference using like coordinates",
  earlierLesson: "Integrated Math 2, Lesson 13.3",
  step: {
    prompt: "Complete cos(a − b) = cos a cos b + …",
    choices: ["sin a cos b", "cos a sin b", "sin a sin b"],
    answer: "sin a sin b",
    explanation: "Multiply the two vertical coordinates.",
  },
  retry: {
    prompt: "Simplify cos(x − π/2).",
    choices: ["cos x", "sin x", "−sin x"],
    answer: "sin x",
    explanation: "Cosine of a difference adds the two products.",
  },
  returnTask: {
    prompt: "If cos x = 3/5 and sin x = −4/5, find cos(x − π/4).",
    choices: ["−√2/10", "7√2/10", "√2/10"],
    answer: "−√2/10",
    explanation: "Multiply the sum 3/5 − 4/5 by √2/2.",
    choiceChecks: {
      "7√2/10": "What sign connects the two products for a difference of angles?",
      "√2/10": "Which coordinate has greater magnitude?",
    },
  },
};
const domain: Recovery = {
  title: "Keep the original denominator nonzero",
  earlierLesson: "Integrated Math 3, Lesson 7.1",
  step: {
    prompt: "What value is excluded from 1/(u + 3)?",
    choices: ["−3", "3", "0"],
    answer: "−3",
    explanation: "Set the denominator equal to zero.",
  },
  retry: {
    prompt: "After reducing (t² − 4)/(t − 2), which value remains excluded?",
    choices: ["−2", "Neither", "2"],
    answer: "2",
    explanation: "The original denominator still cannot equal zero.",
  },
  returnTask: {
    prompt: "For which allowed input does (u² − 9)/(u + 3) equal zero?",
    choices: ["Both roots", "3", "−3"],
    answer: "3",
    explanation: "Remove the root that makes the divisor zero.",
    choiceChecks: {
      "−3": "What does the original denominator equal there?",
      "Both roots": "Have both roots passed the denominator check?",
    },
  },
};
const rewrite: Recovery = {
  title: "Express a double cosine with one ratio",
  earlierLesson: "Integrated Math 2, Lesson 13.4",
  step: {
    prompt: "Which difference equals cos(2x)?",
    choices: ["sin² x − cos² x", "cos x − sin x", "cos² x − sin² x"],
    answer: "cos² x − sin² x",
    explanation: "Apply cosine of a sum to x + x.",
  },
  retry: {
    prompt: "What replaces cos² x in terms of sine?",
    choices: ["1 − sin x", "1 − sin² x", "1 + sin² x"],
    answer: "1 − sin² x",
    explanation: "Subtract the squared sine from 1.",
  },
  returnTask: {
    prompt: "For u = sin t, what equals cos(2t) + u²?",
    choices: ["1 − u²", "1 − 3u²", "1 + u²"],
    answer: "1 − u²",
    explanation: "Add u² to 1 − 2u².",
    choiceChecks: {
      "1 − 3u²": "Does adding a square increase or decrease its coefficient?",
      "1 + u²": "How many negative copies of the square occur before addition?",
    },
  },
};
const factor: Recovery = {
  title: "Keep both factors of the quadratic",
  earlierLesson: "Integrated Math 3, Lesson 3.2",
  step: {
    prompt: "If (u − 2)(u + 1) = 0, give both roots.",
    choices: ["2 and −1", "−2 and 1", "2 only"],
    answer: "2 and −1",
    explanation: "Set each factor to zero.",
  },
  retry: {
    prompt: "Which product is 2u² − 3u + 1?",
    choices: ["(2u + 1)(u − 1)", "(2u − 1)(u + 1)", "(2u − 1)(u − 1)"],
    answer: "(2u − 1)(u − 1)",
    explanation: "Check both the middle coefficient and the constant.",
  },
  returnTask: {
    prompt: "Solve (3u + 1)(1 − u) = 0.",
    choices: ["1/3 and 1", "−1/3 and 1", "−3 and 1"],
    answer: "−1/3 and 1",
    explanation: "Subtract 1 and divide by 3 for the first factor. The second gives 1.",
    choiceChecks: {
      "−3 and 1": "Which number divides the constant?",
      "1/3 and 1": "What sign cancels the positive constant?",
    },
  },
};
const count: Recovery = {
  title: "Count angles at each admissible level",
  earlierLesson: "AP Precalculus, Topic 3.10",
  step: {
    prompt: "How many times does sin x = 1/2 on [0, 2π)?",
    choices: ["3", "2", "1"],
    answer: "2",
    explanation: "A horizontal line at this height meets the circle twice.",
  },
  retry: {
    prompt: "How many times does sin x = −1 on [0, 2π)?",
    choices: ["1", "2", "0"],
    answer: "1",
    explanation: "The lowest point occurs once.",
  },
  returnTask: {
    prompt: "Count distinct angles with sine 0 or 1 on [0, 2π).",
    choices: ["2", "4", "3"],
    answer: "3",
    explanation: "Count 0 and π for zero. Add π/2 for the top point.",
    choiceChecks: {
      "2": "Did you count both horizontal rays and the top?",
      "4": "Does the right endpoint belong to this interval?",
    },
  },
};
const checks: Record<number, Record<string, Recovery | undefined>> = {
  852: {
    isolate,
    principal,
    first: roots,
    last: roots,
    region: polynomialsRecovery(760, "signs"),
    boundary: polynomialsRecovery(760, "solution"),
  },
  922: { sec: reciprocal, csc: reciprocal, cot: quotient, pole, zero, range },
  923: { missing, square, double: twice, sum, difference, domain },
  924: { rewrite, factor, extreme: roots, allowed: domain, count },
};
export function identitiesRecovery(row: number, part: string): Recovery | undefined {
  const entry = checks[row];
  return entry && Object.hasOwn(entry, part) ? entry[part] : undefined;
}
