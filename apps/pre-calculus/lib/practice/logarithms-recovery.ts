import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
import { exponentsRecovery } from "./exponents-recovery";
type Recovery = Omit<LessonCheck, "entry">;

const convert: Recovery = {
  title: "Write a logarithm as a power",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "Which equation means log_3(81) = 4?",
    choices: ["4^3 = 81", "3^81 = 4", "3^4 = 81"],
    answer: "3^4 = 81",
    explanation: "A logarithm gives an exponent. Raise 3 to the fourth power.",
  },
  retry: {
    prompt: "What is the logarithmic form of 5^t = 12?",
    choices: ["log_12(5) = t", "log_5(12) = t", "log_5(t) = 12"],
    answer: "log_5(12) = t",
    explanation: "Keep base 5. The output 12 becomes the argument.",
  },
  returnTask: {
    prompt: "Which power equation means ln(q) = p?",
    choices: ["e^p = q", "e^q = p", "q^p = e"],
    answer: "e^p = q",
    explanation: "The natural logarithm uses base e. Its value p gives the exponent.",
    choiceChecks: {
      "e^q = p": "Which variable is the exponent?",
      "q^p = e": "Which base does a natural logarithm use?",
    },
  },
};
const calculator: Recovery = {
  title: "Set up a calculator quotient for a logarithm",
  earlierLesson: "Integrated Math 3, Lesson 6.3",
  step: {
    prompt: "Which quotient gives log_3(7)?",
    choices: ["ln(3)/ln(7)", "7/3", "ln(7)/ln(3)"],
    answer: "ln(7)/ln(3)",
    explanation: "Take natural logs of 3^t = 7. Solve t ln(3) = ln(7).",
  },
  retry: {
    prompt: "What goes in the denominator when you calculate log_8(5) with common logarithms?",
    choices: ["8", "log(8)", "log(5)"],
    answer: "log(8)",
    explanation: "Divide log(5) by the logarithm of the base.",
  },
  returnTask: {
    prompt: "A calculator gives ln(15) ≈ 2.708 and ln(4) ≈ 1.386. Estimate log_4(15).",
    choices: ["1.95", "0.51", "1.32"],
    answer: "1.95",
    explanation: "Divide 2.708 by 1.386. The result is a little below 2 because 4² = 16.",
    choiceChecks: {
      "0.51": "Is the exponent above or below one when 15 exceeds the base?",
      "1.32": "Does subtracting the two logarithms give a change of base?",
    },
  },
};
const reflect: Recovery = {
  title: "Reflect a point across the line y = x",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "Which point reflects (−2, 7) across y = x?",
    choices: ["(−2, −7)", "(2, 7)", "(7, −2)"],
    answer: "(7, −2)",
    explanation: "Exchange the coordinates and keep both signs.",
  },
  retry: {
    prompt: "The point (0, 4) lies on a graph. Which point lies on its inverse?",
    choices: ["(−4, 0)", "(4, 0)", "(0, −4)"],
    answer: "(4, 0)",
    explanation: "The old output 4 becomes the new input. The old input 0 becomes the new output.",
  },
  returnTask: {
    prompt:
      "A point (8, 3) on a graph becomes (3, 8) on its inverse. Which line reflects the whole graph to the inverse?",
    choices: ["y = x", "y = 0", "x = 0"],
    answer: "y = x",
    explanation: "Reflection across the diagonal exchanges both coordinates.",
    choiceChecks: {
      "y = 0": "Would reflecting about the horizontal axis change the input?",
      "x = 0": "Would reflecting about the vertical axis change the output?",
    },
  },
};
const swap: Recovery = {
  title: "Use the original range as the inverse domain",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "A one-to-one function has range (2, 9]. What is its inverse domain?",
    choices: ["[2, 9)", "All real numbers", "(2, 9]"],
    answer: "(2, 9]",
    explanation: "The original outputs become inputs. The range includes 9 and excludes 2.",
  },
  retry: {
    prompt: "A one-to-one function has domain [−4, 6). What is its inverse range?",
    choices: ["[−6, 4)", "[−4, 6)", "(−4, 6]"],
    answer: "[−4, 6)",
    explanation:
      "Each original input becomes an inverse output with the same endpoint restrictions.",
  },
  returnTask: {
    prompt:
      "A one-to-one function has all real inputs and only positive outputs. It takes every positive value. Which statement describes its inverse?",
    choices: [
      "Positive inputs and all real outputs",
      "Nonnegative inputs and all real outputs",
      "All real inputs and positive outputs",
    ],
    answer: "Positive inputs and all real outputs",
    explanation: "Exchange the domain and range. The original function never takes the value zero.",
    choiceChecks: {
      "Nonnegative inputs and all real outputs":
        "Which original output would allow zero as an inverse input?",
      "All real inputs and positive outputs": "Which original values become inverse inputs?",
    },
  },
};
const table: Recovery = {
  title: "Read inverse values in a table",
  earlierLesson: "Integrated Math 1, Lesson 5.6",
  step: {
    prompt: "A one-to-one function pairs 2 with 9 and 5 with 13. What does the inverse give at 13?",
    choices: ["9", "2", "5"],
    answer: "5",
    explanation: "Read from output 13 back to input 5.",
  },
  retry: {
    prompt:
      "The table for a one-to-one function contains (3, 17) and (7, 12). Which input makes its inverse return 3?",
    choices: ["12", "17", "7"],
    answer: "17",
    explanation: "Reverse the row (3, 17) to obtain (17, 3).",
  },
  returnTask: {
    prompt:
      "The inverse table contains (9, −1) and (4, 0). Which pair must appear in the original table?",
    choices: ["(−1, 9)", "(−1, 4)", "(9, −1)"],
    answer: "(−1, 9)",
    explanation: "The output −1 in the first inverse row was the input paired with 9.",
    choiceChecks: {
      "(−1, 4)": "Are the two coordinates from the same row?",
      "(9, −1)": "Which column should become the input?",
    },
  },
};
const evaluate: Recovery = {
  title: "Find the exponent that produces the argument",
  earlierLesson: "Integrated Math 3, Lesson 6.3",
  step: {
    prompt: "What is log_2(32)?",
    choices: ["16", "25", "5"],
    answer: "5",
    explanation: "Five factors of 2 give 32.",
  },
  retry: {
    prompt: "What is log_4(1/64)?",
    choices: ["−16", "−3", "3"],
    answer: "−3",
    explanation: "The reciprocal of 4³ is 1/64. Use exponent −3.",
  },
  returnTask: {
    prompt: "A graph has rule h(x) = log_(1/3)(x). What is h(27)?",
    choices: ["−3", "3", "−9"],
    answer: "−3",
    explanation: "Use (1/3)^(−3) = 3³ = 27.",
    choiceChecks: {
      "3": "Can a positive power of one third exceed one?",
      "−9": "Which power of three produces 27?",
    },
  },
};
const boundary: Recovery = {
  title: "Find the open endpoint of a logarithmic domain",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "For which inputs is ln(x − 5) defined?",
    choices: ["x ≥ 5", "x > 0", "x > 5"],
    answer: "x > 5",
    explanation: "Require x − 5 > 0. The argument cannot equal zero.",
  },
  retry: {
    prompt: "Which side of 3 gives valid inputs to log_2(3 − x)?",
    choices: ["Both sides", "Left only", "Right only"],
    answer: "Left only",
    explanation: "For 3 − x > 0 solve x < 3.",
  },
  returnTask: {
    prompt: "Where does the domain of log_4(2x + 8) begin?",
    choices: ["Just above −4", "At −4 inclusive", "Just above 4"],
    answer: "Just above −4",
    explanation: "Solve 2x + 8 > 0. The endpoint −4 is excluded.",
    choiceChecks: {
      "At −4 inclusive": "Can the logarithm take zero as its argument?",
      "Just above 4": "Which input makes the argument zero?",
    },
  },
};
const direction: Recovery = {
  title: "Separate the base from the multiplier of a logarithm",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "How does log_(1/2)(x) change as x increases?",
    choices: ["It increases", "It stays constant", "It decreases"],
    answer: "It decreases",
    explanation: "At x = 1, 2 and 4 the outputs are 0, −1 and −2.",
  },
  retry: {
    prompt: "What happens to the direction of log_3(x) after multiplication by −2?",
    choices: ["It becomes constant", "It becomes decreasing", "It stays increasing"],
    answer: "It becomes decreasing",
    explanation: "Multiplication by a negative number reverses the order of outputs.",
  },
  returnTask: {
    prompt: "Which direction does −5 log_(1/4)(x) take on its domain?",
    choices: ["Increasing", "Decreasing", "Constant"],
    answer: "Increasing",
    explanation: "The base below one gives a decrease. The negative coefficient reverses it.",
    choiceChecks: {
      Decreasing: "What does a negative multiplier do to the order of outputs?",
      Constant: "Do inputs 1 and 4 give equal outputs?",
    },
  },
};
const near: Recovery = {
  title: "Test the limit near zero with smaller positive inputs",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "What are the values of log_2(x) at 1/2, 1/4 and 1/8 in that order?",
    choices: ["1, 2, 3", "−3, −2, −1", "−1, −2, −3"],
    answer: "−1, −2, −3",
    explanation: "The input powers of 2 have exponents −1, −2 and −3.",
  },
  retry: {
    prompt: "What does log_2(x) approach as x approaches 0 from the right?",
    choices: ["+∞", "−∞", "0"],
    answer: "−∞",
    explanation: "At x = 2^(−n), the value −n decreases without bound as n increases.",
  },
  returnTask: {
    prompt: "What is the limit of −3 log_2(x − 1) as x approaches 1 from the right?",
    choices: ["+∞", "−∞", "0"],
    answer: "+∞",
    explanation:
      "The argument approaches zero from above. The logarithm decreases without bound. Multiplication by −3 reverses the sign.",
    choiceChecks: {
      "0": "Does the logarithm itself approach zero when its argument approaches zero?",
      "−∞": "What sign results when two negative values multiply?",
    },
  },
};
const far: Recovery = {
  title: "Check logarithmic growth at large inputs",
  earlierLesson: "Integrated Math 3, Lesson 6.1",
  step: {
    prompt: "Each time a positive input triples, how does log_3(x) change?",
    choices: ["It triples", "It decreases by 1", "It increases by 1"],
    answer: "It increases by 1",
    explanation: "The next power of 3 has an exponent one larger.",
  },
  retry: {
    prompt: "As x increases without bound, what does log_3(x) approach?",
    choices: ["1", "+∞", "0"],
    answer: "+∞",
    explanation: "Arbitrarily large powers of 3 give arbitrarily large exponents.",
  },
  returnTask: {
    prompt: "What does log_(1/3)(x) approach as x increases without bound?",
    choices: ["−∞", "+∞", "0"],
    answer: "−∞",
    explanation:
      "At inputs 3, 9 and 27 the outputs are −1, −2 and −3. The pattern continues without bound.",
    choiceChecks: {
      "0": "Does a flattening graph always have a finite limit?",
      "+∞": "Does raising a base below one to positive powers give large outputs?",
    },
  },
};
const power: Recovery = {
  title: "Recognize an exponent as a count of factors",
  earlierLesson: "Integrated Math 2, Lesson 10.1",
  step: {
    prompt: "Which power equals x²·x³?",
    choices: ["x⁶", "x⁹", "x⁵"],
    answer: "x⁵",
    explanation: "Multiply powers with equal bases by adding the exponents.",
  },
  retry: {
    prompt: "Which product equals x⁴?",
    choices: ["x + x + x + x", "x·x·x·x", "4x"],
    answer: "x·x·x·x",
    explanation: "A power with exponent four means four factors.",
  },
  returnTask: {
    prompt: "If u = 2³, which power of 2 is u⁴?",
    choices: ["2^12", "2^7", "2^4"],
    answer: "2^12",
    explanation: "Four copies of 2³ give twelve factors of 2.",
    choiceChecks: {
      "2^7": "Does the outer power multiply or add to the exponent?",
      "2^4": "How many factors of 2 does each copy of u contain?",
    },
  },
};
const quotient: Recovery = {
  title: "Expand the logarithm of a quotient",
  earlierLesson: "Integrated Math 3, Lesson 6.2",
  step: {
    prompt: "For x and y positive, expand ln(x/y).",
    choices: ["ln(x) / ln(y)", "ln(y) − ln(x)", "ln(x) − ln(y)"],
    answer: "ln(x) − ln(y)",
    explanation: "Subtract the logarithm of the denominator from that of the numerator.",
  },
  retry: {
    prompt: "For a and b positive, expand ln(a/b²).",
    choices: ["ln(a) − ln(b)/2", "ln(a) − 2 ln(b)", "ln(a) + 2 ln(b)"],
    answer: "ln(a) − 2 ln(b)",
    explanation: "Subtract ln(b²). Its coefficient is 2.",
  },
  returnTask: {
    prompt: "For positive x, y and z, which expression equals ln(x/(yz))?",
    choices: ["ln(x) − ln(y) − ln(z)", "ln(x) − ln(y) + ln(z)", "ln(x) / (ln(y) + ln(z))"],
    answer: "ln(x) − ln(y) − ln(z)",
    explanation: "Subtract the entire sum of the logarithms in the denominator.",
    choiceChecks: {
      "ln(x) − ln(y) + ln(z)": "Which variables are in the denominator?",
      "ln(x) / (ln(y) + ln(z))":
        "Which operation on logarithms represents division of their arguments?",
    },
  },
};
const product: Recovery = {
  title: "Combine sums of logarithms into one logarithm",
  earlierLesson: "Integrated Math 3, Lesson 6.2",
  step: {
    prompt: "For positive a and b, what is ln(a) + ln(b)?",
    choices: ["ln(a + b)", "ln(a/b)", "ln(ab)"],
    answer: "ln(ab)",
    explanation: "Multiply the arguments when adding logarithms of the same base.",
  },
  retry: {
    prompt: "For positive u, what is 3 ln(u)?",
    choices: ["ln(u + 3)", "ln(u³)", "ln(3u)"],
    answer: "ln(u³)",
    explanation: "Use three factors of u in the product.",
  },
  returnTask: {
    prompt: "For positive a and b, condense 2 ln(a) + ln(b).",
    choices: ["ln(a²b)", "ln(2ab)", "ln(a² + b)"],
    answer: "ln(a²b)",
    explanation: "Two copies of ln(a) and one of ln(b) give the product a²b inside the logarithm.",
    choiceChecks: {
      "ln(2ab)": "What operation turns a repeated factor into a power?",
      "ln(a² + b)": "How do you combine the arguments when adding logarithms?",
    },
  },
};
const domain: Recovery = {
  title: "Keep every original logarithm argument positive",
  earlierLesson: "Integrated Math 3, Lesson 6.4",
  step: {
    prompt: "For which real x is 2 ln(x) defined?",
    choices: ["x ≠ 0", "x ≥ 0", "x > 0"],
    answer: "x > 0",
    explanation: "Require the argument x to be strictly positive before multiplying by 2.",
  },
  retry: {
    prompt: "Can ln(u) + ln(v) have u and v both negative?",
    choices: ["Only when u = v", "No", "Yes"],
    answer: "No",
    explanation: "Each original argument must be positive even if the product is positive.",
  },
  returnTask: {
    prompt: "After combining ln(x − 3) + ln(x + 1), which original domain must you keep?",
    choices: ["x > 3", "x < −1 or x > 3", "x > −1"],
    answer: "x > 3",
    explanation: "Both x − 3 and x + 1 must be positive. Their common restriction is x > 3.",
    choiceChecks: {
      "x < −1 or x > 3": "Can two negative arguments be used in the original sum?",
      "x > −1": "What restriction does the first logarithm require?",
    },
  },
};
const base: Recovery = {
  title: "Rewrite a logarithm using another base",
  earlierLesson: "Integrated Math 3, Lesson 6.4",
  step: {
    prompt: "Let t = log_5(x) for x > 0. Take natural logs of 5^t = x. What results?",
    choices: ["5 ln(t) = ln(x)", "ln(t) + ln(5) = ln(x)", "t ln(5) = ln(x)"],
    answer: "t ln(5) = ln(x)",
    explanation: "The power rule places the exponent t in front of ln(5).",
  },
  retry: {
    prompt: "Solve t ln(7) = ln(x) for t, where x > 0.",
    choices: ["ln(x/7)", "ln(x)/ln(7)", "ln(7)/ln(x)"],
    answer: "ln(x)/ln(7)",
    explanation: "Divide both sides by ln(7).",
  },
  returnTask: {
    prompt: "For positive x, what factor multiplies log_2(x) to produce log_8(x)?",
    choices: ["1/3", "3", "8/2"],
    answer: "1/3",
    explanation: "The change of base denominator is log_2(8) = 3. Divide the old logarithm by 3.",
    choiceChecks: {
      "3": "Which factor makes the two sides equal at x = 8?",
      "8/2": "Does dividing the bases give the ratio of their logarithms?",
    },
  },
};

export function logarithmsRecovery(row: number, part: string): Recovery | undefined {
  if (row === 805) {
    if (part === "power" || part === "log") return convert;
    if (part === "reciprocal") return exponentsRecovery(895, "left");
    if (part === "root") return exponentsRecovery(896, "half");
    if (part === "calculator") return calculator;
  }
  if (row === 902) {
    if (part === "reflection" || part === "point" || part === "anchor") return reflect;
    if (part === "asymptote") return lessonChecks["2.10"][0];
    if (part === "domain") return swap;
  }
  if (row === 903) {
    if (part === "input" || part === "output") return table;
    if (part === "rule") return convert;
    if (part === "check") return evaluate;
  }
  if (row === 801) {
    if (part === "boundary") return boundary;
    if (part === "range") return swap;
    if (part === "direction") return direction;
    if (part === "curve") return exponentsRecovery(895, "curve");
    if (part === "near") return near;
    if (part === "far") return far;
  }
  if (row === 803) {
    if (part === "power") return power;
    if (part === "denominator") return quotient;
    if (part === "product") return product;
    if (part === "domain") return domain;
    if (part === "base") return base;
  }
}
