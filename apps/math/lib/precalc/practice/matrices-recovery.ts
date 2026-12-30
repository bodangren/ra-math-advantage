import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
type Recovery = Omit<LessonCheck, "entry">;
const shape: Recovery = {
  title: "Check the two inner dimensions before naming the output",
  earlierLesson: "AP Precalculus, Topic 4.10",
  step: {
    prompt: "Can a 2 × 4 matrix multiply a 3 × 2 matrix in that order?",
    choices: ["No", "Yes", "Only if square"],
    answer: "No",
    explanation: "The inner dimensions 4 and 3 differ.",
  },
  retry: {
    prompt: "What size is (3 × 2)(2 × 5)?",
    choices: ["2 × 2", "Undefined", "3 × 5"],
    answer: "3 × 5",
    explanation: "The inner dimensions are both 2. Keep 3 rows and 5 columns.",
  },
  returnTask: {
    prompt: "A is 4 × 1 and B is 1 × 3. Give the sizes of AB and BA in that order.",
    choices: ["4 × 3, 3 × 4", "4 × 3, undefined", "1 × 1, undefined"],
    answer: "4 × 3, undefined",
    explanation: "For AB the inner values match. For BA they are 3 and 4.",
    choiceChecks: {
      "1 × 1, undefined": "Which two outer dimensions remain in AB?",
      "4 × 3, 3 × 4": "How many columns of B must match the rows of A?",
    },
  },
};
const entry: Recovery = {
  title: "Pair one row with the requested column",
  earlierLesson: "AP Precalculus, Topic 4.10",
  step: {
    prompt: "Which column of B goes into entry (2, 1) of AB?",
    choices: ["Second", "Both", "First"],
    answer: "First",
    explanation: "The second index selects column one.",
  },
  retry: {
    prompt: "Multiply row (1, 2) by column (3, 4).",
    choices: ["7", "11", "10"],
    answer: "11",
    explanation: "Add 1 × 3 and 2 × 4.",
  },
  returnTask: {
    prompt: "A has rows (0, 1) and (2, 3). B has rows (1, 4) and (0, −1). Find entry (2, 2) of AB.",
    choices: ["5", "2", "−1"],
    answer: "5",
    explanation: "Use (2, 3) and (4, −1) to get 8 − 3.",
    choiceChecks: {
      "2": "Which column contains 4 and −1?",
      "−1": "Did you select the second row of A?",
    },
  },
};
const signed: Recovery = {
  title: "Add signed products in order",
  earlierLesson: "Integrated Math 1, Lesson 1.1",
  step: {
    prompt: "What is (−2)(−4)?",
    choices: ["−6", "8", "−8"],
    answer: "8",
    explanation: "The product of two negative numbers is positive.",
  },
  retry: {
    prompt: "Evaluate 4 + (−2) × 3.",
    choices: ["−2", "6", "10"],
    answer: "−2",
    explanation: "Multiply first to obtain 4 − 6.",
  },
  returnTask: {
    prompt: "Multiply row (−3, 2, 1) by column (−2, −4, 3).",
    choices: ["−11", "17", "1"],
    answer: "1",
    explanation: "Add 6 − 8 + 3.",
    choiceChecks: {
      "17": "What is the sign of the middle product?",
      "−11": "What is the sign of the first product?",
    },
  },
};
const det: Recovery = {
  title: "Subtract the other diagonal product",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "For rows (3, 4) and (1, 2), what is the main diagonal product?",
    choices: ["6", "4", "5"],
    answer: "6",
    explanation: "Multiply top left by bottom right.",
  },
  retry: {
    prompt: "Find the determinant for rows (2, 3) and (4, 1).",
    choices: ["10", "14", "−10"],
    answer: "−10",
    explanation: "Compute 2 − 12. Keep the sign.",
  },
  returnTask: {
    prompt: "Find the determinant for rows (3, −1) and (2, 4).",
    choices: ["−14", "14", "10"],
    answer: "14",
    explanation: "Subtract the negative product. This gives 12 + 2.",
    choiceChecks: {
      "10": "What happens when you subtract a negative number?",
      "−14": "Which diagonal product comes first?",
    },
  },
};
const absolute: Recovery = {
  title: "Distinguish a signed determinant from area",
  earlierLesson: "Integrated Math 1, Lesson 1.5",
  step: {
    prompt: "What is |−7|?",
    choices: ["−7", "0", "7"],
    answer: "7",
    explanation: "Distance from zero is nonnegative.",
  },
  retry: {
    prompt: "Find |3 − 8|.",
    choices: ["11", "5", "−5"],
    answer: "5",
    explanation: "First subtract to get −5. Its magnitude is 5.",
  },
  returnTask: {
    prompt: "Two columns have determinant −6. What is the area they span?",
    choices: ["6", "−6", "3"],
    answer: "6",
    explanation: "The parallelogram area is the determinant magnitude.",
    choiceChecks: {
      "3": "Are you measuring a triangle or a parallelogram?",
      "−6": "Can area be negative?",
    },
  },
};
const swap: Recovery = {
  title: "Exchange diagonal entries before scaling the inverse",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "For rows (2, 1) and (0, 3), which entry moves to the top left before division?",
    choices: ["−1", "3", "2"],
    answer: "3",
    explanation: "Exchange the diagonal entries.",
  },
  retry: {
    prompt: "For rows (5, 1) and (0, 2), find the bottom right inverse entry.",
    choices: ["1/2", "1/5", "5"],
    answer: "1/2",
    explanation: "Move 5 to the bottom right. Divide by 10.",
  },
  returnTask: {
    prompt: "For rows (2, 1) and (4, 1), find the top left inverse entry.",
    choices: ["−1", "1/2", "−1/2"],
    answer: "−1/2",
    explanation: "Divide the original bottom right entry 1 by −2.",
    choiceChecks: {
      "−1": "Which original entry moves to the top left?",
      "1/2": "What is the sign of the determinant?",
    },
  },
};
const negate: Recovery = {
  title: "Change the off-diagonal signs before division",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "What replaces a top right value of −4 before dividing by the determinant?",
    choices: ["4", "−4", "1/4"],
    answer: "4",
    explanation: "Take the opposite of the original entry.",
  },
  retry: {
    prompt: "The determinant is 6. The bottom left entry is 3. Find the bottom left inverse entry.",
    choices: ["1/2", "−3", "−1/2"],
    answer: "−1/2",
    explanation: "Divide −3 by 6.",
  },
  returnTask: {
    prompt: "For rows (1, 3) and (2, 0), find the top right inverse entry.",
    choices: ["1/3", "1/2", "−1/2"],
    answer: "1/2",
    explanation: "Divide −3 by −6.",
    choiceChecks: {
      "−1/2": "Did you change the sign of the off-diagonal entry?",
      "1/3": "Which entry occupies the top right position?",
    },
  },
};
const singular: Recovery = {
  title: "Test column dependence before reversing a map",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "What is the determinant for two identical columns?",
    choices: ["1", "−1", "0"],
    answer: "0",
    explanation: "The two diagonal products are equal.",
  },
  retry: {
    prompt: "Can you invert a matrix with columns (1, 2) and (3, 6)?",
    choices: ["Only on the left", "No", "Yes"],
    answer: "No",
    explanation: "Column two is three times column one. The determinant is zero.",
  },
  returnTask: {
    prompt:
      "A matrix has columns (2, 5) and (2, 5). How many nonnegative input pairs give (4, 10)?",
    choices: ["More than one", "Exactly one", "None"],
    answer: "More than one",
    explanation: "Both (2, 0) and (1, 1) work. Equal columns hide the split.",
    choiceChecks: {
      "Exactly one": "What happens if you move one unit from one input to the other?",
      None: "What output comes from two copies of column one?",
    },
  },
};
const basis: Recovery = {
  title: "Read the images of the two basis vectors as columns",
  earlierLesson: "AP Precalculus, Topic 4.12",
  step: {
    prompt: "Which column gives the image of (1, 0)?",
    choices: ["Both", "First", "Second"],
    answer: "First",
    explanation: "One copy of the first column remains.",
  },
  retry: {
    prompt: "Rows are (2, 5) and (1, 4). What is the image of (0, 1)?",
    choices: ["(5, 4)", "(1, 4)", "(2, 1)"],
    answer: "(5, 4)",
    explanation: "Select the second column.",
  },
  returnTask: {
    prompt: "T(x, y) = (3x + 2y, −x + y). Give the first column.",
    choices: ["(3, 2)", "(2, 1)", "(3, −1)"],
    answer: "(3, −1)",
    explanation: "Set x = 1 and y = 0. The image is the first column.",
    choiceChecks: {
      "(3, 2)": "Which coefficient of x comes from the second output?",
      "(2, 1)": "Which input selects the first column?",
    },
  },
};
const origin: Recovery = {
  title: "Multiply each vector component by zero",
  earlierLesson: "AP Precalculus, Topic 4.8",
  step: {
    prompt: "Compute 0 times (3, 5).",
    choices: ["(0, 0)", "(3, 5)", "(1, 1)"],
    answer: "(0, 0)",
    explanation: "Multiply both components by zero.",
  },
  retry: {
    prompt: "Find 2(1, 3) + 0(4, 2).",
    choices: ["(6, 8)", "(0, 0)", "(2, 6)"],
    answer: "(2, 6)",
    explanation: "Only the first vector contributes.",
  },
  returnTask: {
    prompt: "Columns are (3, 1) and (−2, 4). What is the image of (0, 0)?",
    choices: ["(3, 1)", "(0, 0)", "(1, 5)"],
    answer: "(0, 0)",
    explanation: "Both column coefficients are zero.",
    choiceChecks: {
      "(1, 5)": "What coefficients would add both columns once?",
      "(3, 1)": "Which input would select only the first column?",
    },
  },
};
const linear: Recovery = {
  title: "Check the image of zero before assuming linearity",
  earlierLesson: "AP Precalculus, Topic 4.12",
  step: {
    prompt: "For a matrix M, what is M times the zero vector?",
    choices: ["The first column", "Unknown", "Zero"],
    answer: "Zero",
    explanation: "Every term includes a zero input.",
  },
  retry: {
    prompt: "Where does (x, y) ↦ (x + 3, 2y) send the origin?",
    choices: ["(3, 2)", "(3, 0)", "(0, 0)"],
    answer: "(3, 0)",
    explanation: "Substitute zeros in both coordinates.",
  },
  returnTask: {
    prompt: "Which rule can a 2 × 2 matrix represent on all inputs?",
    choices: ["(x − y, x)", "(x + 1, y)", "(x, 2y − 1)"],
    answer: "(x − y, x)",
    explanation: "Only the first rule has two linear combinations with no constant term.",
    choiceChecks: {
      "(x + 1, y)": "What happens to the first coordinate at zero?",
      "(x, 2y − 1)": "What happens to the second coordinate at zero?",
    },
  },
};
const scale: Recovery = {
  title: "Find the change in area from the determinant",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "What is the determinant of a diagonal matrix with entries 2 and 3?",
    choices: ["−6", "6", "5"],
    answer: "6",
    explanation: "Multiply 2 and 3. The other product is zero.",
  },
  retry: {
    prompt: "A map has determinant −4. What is the area factor?",
    choices: ["4", "−4", "1/4"],
    answer: "4",
    explanation: "Take the magnitude of the determinant.",
  },
  returnTask: {
    prompt: "A triangle has area 5. A map has rows (0, 2) and (3, 0). What is the new area?",
    choices: ["−30", "6", "30"],
    answer: "30",
    explanation: "Multiply 5 by |0 − 6|.",
    choiceChecks: {
      "6": "What was the original area?",
      "−30": "Can a reflected region have negative area?",
    },
  },
};
const undo: Recovery = {
  title: "Reverse the last operation first",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "What undoes multiplying a coordinate by 4?",
    choices: ["Divide by 4", "Subtract 4", "Multiply by 4"],
    answer: "Divide by 4",
    explanation: "The reciprocal cancels the scale.",
  },
  retry: {
    prompt: "The output is (y, 2x) = (3, 8). Recover (x, y).",
    choices: ["(3, 4)", "(8, 3)", "(4, 3)"],
    answer: "(4, 3)",
    explanation: "The first output is y. Halve the second output to find x.",
  },
  returnTask: {
    prompt: "A map triples x then turns 90° counterclockwise. Which input gives (−5, 12)?",
    choices: ["(−4, −5)", "(4, 5)", "(12, 5/3)"],
    answer: "(4, 5)",
    explanation: "Undo the turn to get (12, 5). Divide 12 by 3.",
    choiceChecks: {
      "(12, 5/3)": "Which operation acted last?",
      "(−4, −5)": "Which way do you turn to undo a counterclockwise rotation?",
    },
  },
};
const percent: Recovery = {
  title: "Find the percentage that stays",
  earlierLesson: "Integrated Math 1, Lesson 1.6",
  step: {
    prompt: "If 30% leaves, what percentage stays?",
    choices: ["30%", "130%", "70%"],
    answer: "70%",
    explanation: "Subtract 30% from 100%.",
  },
  retry: {
    prompt: "What fraction stays if 15% leaves?",
    choices: ["85", "0.85", "0.15"],
    answer: "0.85",
    explanation: "Write 85% as 85 divided by 100.",
  },
  returnTask: {
    prompt:
      "A tank sends out 20% of its original 60 liters. How much of the original water remains?",
    choices: ["48 L", "12 L", "40 L"],
    answer: "48 L",
    explanation: "Multiply 60 by 0.8.",
    choiceChecks: {
      "12 L": "Does that quantity leave or stay?",
      "40 L": "Is the given 20 a volume or a percentage?",
    },
  },
};
const column: Recovery = {
  title: "Use each starting state for one column",
  earlierLesson: "AP Precalculus, Topic 4.14",
  step: {
    prompt:
      "In a column state model, which column describes water starting in tank B, listed second?",
    choices: ["Both", "Second", "First"],
    answer: "Second",
    explanation: "Each column belongs to one starting tank.",
  },
  retry: {
    prompt: "In a column state model, 10% goes from A to B. Which entry is 0.10 in order A, B?",
    choices: ["Row 2, column 1", "Row 1, column 2", "Row 1, column 1"],
    answer: "Row 2, column 1",
    explanation: "The row names the destination. The column names the source.",
  },
  returnTask: {
    prompt: "A sends 30% to B. B sends 20% to A. What is column two in order A, B?",
    choices: ["(0.3, 0.7)", "(0.8, 0.2)", "(0.2, 0.8)"],
    answer: "(0.2, 0.8)",
    explanation: "Of each unit in B, 0.2 reaches A and 0.8 stays in B.",
    choiceChecks: {
      "(0.3, 0.7)": "Which tank supplies column two?",
      "(0.8, 0.2)": "Which row represents the destination A?",
    },
  },
};
const total: Recovery = {
  title: "Check conservation for each source",
  earlierLesson: "AP Precalculus, Topic 4.14",
  step: {
    prompt: "One column sends 0.4 to A and 0.6 to B. What is its sum?",
    choices: ["1", "0.2", "0.24"],
    answer: "1",
    explanation: "Add the fractions that leave a source along both paths.",
  },
  retry: {
    prompt: "A closed system has first column (0.7, b). Find b.",
    choices: ["0.7", "1.7", "0.3"],
    answer: "0.3",
    explanation: "Solve 0.7 + b = 1.",
  },
  returnTask: {
    prompt: "A closed system uses column states. Which columns conserve every total?",
    choices: [
      "(0.8, 0.1) and (0.4, 0.7)",
      "(0.8, 0.2) and (0.4, 0.6)",
      "(0.8, 0.4) and (0.2, 0.6)",
    ],
    answer: "(0.8, 0.2) and (0.4, 0.6)",
    explanation: "Both columns must sum to one independently.",
    choiceChecks: {
      "(0.8, 0.4) and (0.2, 0.6)": "Does the first column preserve one unit?",
      "(0.8, 0.1) and (0.4, 0.7)": "Can a loss in one column cancel a gain for every input?",
    },
  },
};
const update: Recovery = {
  title: "Multiply each row by the current state",
  earlierLesson: "AP Precalculus, Topic 4.10",
  step: {
    prompt: "What is 0.6 × 10 + 0.3 × 20?",
    choices: ["9", "18", "12"],
    answer: "12",
    explanation: "Add 6 and 6.",
  },
  retry: {
    prompt: "Rows are (0.6, 0.2) and (0.4, 0.8). Update (10, 10) as a column.",
    choices: ["(12, 8)", "(8, 12)", "(10, 10)"],
    answer: "(8, 12)",
    explanation: "Multiply the first row by the column to get 6 + 2. The second gives 4 + 8.",
  },
  returnTask: {
    prompt:
      "Rows are (0.5, 0.25) and (0.5, 0.75). Start with (16, 0). Find the column after two steps.",
    choices: ["(6, 10)", "(8, 8)", "(4, 12)"],
    answer: "(6, 10)",
    explanation: "First get (8, 8). The next first component is 4 + 2.",
    choiceChecks: {
      "(8, 8)": "How many updates have you made?",
      "(4, 12)": "What amount returns from the second state?",
    },
  },
};
const past: Recovery = {
  title: "Recover earlier volumes by reversing each transfer",
  earlierLesson: "AP Precalculus, Topic 4.11",
  step: {
    prompt: "A transition has rows (1, 0.5) and (0, 0.5). What is its determinant?",
    choices: ["0", "1", "0.5"],
    answer: "0.5",
    explanation: "Subtract 0 from 1 × 0.5. A nonzero determinant permits one algebraic inverse.",
  },
  retry: {
    prompt:
      "Each minute tank B sends half its water to A. A sends none back. The volumes are now (14, 6) liters. What were they one minute earlier?",
    choices: ["(8, 12)", "(17, 3)", "(14, 12)"],
    answer: "(8, 12)",
    explanation: "Double 6 to recover 12 in B. Subtract the transfer of 6 from A.",
  },
  returnTask: {
    prompt:
      "Each minute B sends half its water to A. No water returns. The volumes are now (20, 4) liters in order A, B. Find the volumes two minutes earlier.",
    choices: ["(16, 8)", "(8, 16)", "(23, 1)"],
    answer: "(8, 16)",
    explanation:
      "Recover (16, 8) and then (8, 16). Check forward by halving B twice and keeping 24 liters in total.",
    choiceChecks: {
      "(16, 8)": "How many times have you applied the inverse step?",
      "(23, 1)":
        "To recover a previous volume in B, should you halve or double the current volume?",
    },
  },
};
const steady: Recovery = {
  title: "Check whether multiplying returns the same column",
  earlierLesson: "AP Precalculus, Topic 4.10",
  step: {
    prompt:
      "A matrix has rows (0.6, 0.2) and (0.4, 0.8). What is the first output for column (4, 8)?",
    choices: ["4", "8", "5.6"],
    answer: "4",
    explanation: "Compute 0.6 × 4 + 0.2 × 8. The sum is 2.4 + 1.6.",
  },
  retry: {
    prompt: "For rows (0.8, 0.4) and (0.2, 0.6), update (20, 10) as a column.",
    choices: ["(20, 10)", "(16, 6)", "(10, 20)"],
    answer: "(20, 10)",
    explanation: "The outputs are 16 + 4 and 4 + 6.",
  },
  returnTask: {
    prompt: "Rows are (0.5, 0.25) and (0.5, 0.75). Which state stays fixed?",
    choices: ["(15, 15)", "(20, 10)", "(10, 20)"],
    answer: "(10, 20)",
    explanation: "The outputs are 5 + 5 and 5 + 15. Both entries stay fixed.",
    choiceChecks: {
      "(15, 15)": "Do equal volumes always give equal transfers?",
      "(20, 10)": "Which volume should be larger if its outgoing fraction is smaller?",
    },
  },
};
const feasible: Recovery = {
  title: "Check both recovered amounts against zero",
  earlierLesson: "AP Precalculus, Topic 4.14",
  step: {
    prompt: "Could a tank contain −3 liters?",
    choices: ["No", "Yes", "Only at first"],
    answer: "No",
    explanation: "A physical volume cannot be negative.",
  },
  retry: {
    prompt:
      "Two tanks hold 40 liters together. Algebra gives 43 liters in A. What would B contain?",
    choices: ["3 L", "0 L", "−3 L"],
    answer: "−3 L",
    explanation: "Subtract 43 from 40. A negative result rules out this state.",
  },
  returnTask: {
    prompt:
      "A new volume equals half the old volume plus 20. The old volume lies in [0, 80]. Which new volume is possible?",
    choices: ["65", "45", "15"],
    answer: "45",
    explanation: "Doubling 45 − 20 gives 50. The other two recover −10 and 90.",
    choiceChecks: {
      "15": "What old volume results when you double a negative difference?",
      "65": "Does the recovered amount exceed 80?",
    },
  },
};
const groups: Record<number, Record<string, Recovery>> = {
  937: { shape, reverse: shape, aa: entry, ab: entry, ba: signed, bb: signed },
  938: {
    det,
    area: absolute,
    first: swap,
    upperLeft: swap,
    second: negate,
    third: negate,
    last: swap,
    singular,
  },
  939: {
    basis,
    firstX: basis,
    firstY: basis,
    secondX: basis,
    secondY: basis,
    x: entry,
    y: entry,
    origin,
    linear,
  },
  940: {
    column: basis,
    order: lessonChecks["4.13"][0],
    image: entry,
    reversed: entry,
    area: scale,
    undo,
  },
  941: { stay: percent, enter: column, leave: column, remain: percent, steady },
  968: { first: update, next: update, past, total, possible: feasible, unique: singular },
};
export function matricesRecovery(row: number, part: string): Recovery | undefined {
  const group = groups[row];
  return group && Object.hasOwn(group, part) ? group[part] : undefined;
}
