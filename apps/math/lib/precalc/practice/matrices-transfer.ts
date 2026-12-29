import type { TransferQuestion } from "./transfer-question";
export function matricesTransfer(
  row: number,
  seed: number,
  earlierMatrix = false,
): TransferQuestion | undefined {
  const n = seed + 2,
    k = seed % 2 ? -1 : 1;
  if (row === 937)
    return {
      prompt: `A has rows (${n}, 1, −2) and (2, −${n}, 1). B has rows (1, 2), (3, −1) and (2, 3). Check compatibility in both orders. Compute AB. Show the row and column used for each entry.`,
      parts: [
        {
          id: "shape",
          label: "Size of AB",
          choices: ["3 × 3", "2 × 2", "Undefined"],
          answer: "2 × 2",
          feedback:
            "A has three columns. B has three rows. Use the two rows of A and the two columns of B for the size.",
        },
        {
          id: "reverse",
          label: "Size of BA",
          choices: ["3 × 3", "2 × 2", "Undefined"],
          answer: "3 × 3",
          feedback:
            "The two inner dimensions agree. Keep the row count of B and column count of A.",
        },
        {
          id: "aa",
          label: "AB entry (1, 1)",
          answer: n - 1,
          feedback: `Use row 1 of A and column 1 of B. Add ${n} + 3 − 4.`,
        },
        {
          id: "ab",
          label: "AB entry (1, 2)",
          answer: 2 * n - 7,
          feedback: `Use column (2, −1, 3). Compute 2 × ${n} − 1 − 6.`,
        },
        {
          id: "ba",
          label: "AB entry (2, 1)",
          answer: 4 - 3 * n,
          feedback: `Multiply before adding. Compute 2 − 3 × ${n} + 2.`,
        },
        {
          id: "bb",
          label: "AB entry (2, 2)",
          answer: n + 7,
          feedback: `The two negative factors give a positive term. Add 4 + ${n} + 3.`,
        },
      ],
    };
  if (row === 938) {
    // Two original rows, then the replacement row. Each determinant has a different magnitude.
    // The inverse entries have terminating decimals, so the grader can check exact fractions.
    const [a, b, c, d, u, v] = earlierMatrix
      ? [n, k, 2, 0, 2 * n, 2 * k]
      : [
          [3, 1, 2, 2, 6, 2],
          [2, 4, 3, 1, 3, 4],
          [2, 3, 3, 2, 4, 7],
          [5, 2, 2, 4, -5, -2],
          [-3, -2, 5, -5, 6, 4],
          [2, 5, 8, 4, 3, 8],
          [2, -1, 2, 3, -6, 3],
          [2, 4, 6, 2, 4, 7],
          [-2, 7, 8, -3, -4, 14],
          [7, 2, 1, 6, 3, 1],
          [8, -4, 2, 7, -4, 2],
          [2, 9, 10, 5, -2, -8],
        ][seed];
    const determinant = a * d - b * c;
    const replacement = a * v - b * u;
    return {
      prompt: earlierMatrix
        ? `A has rows (${n}, ${k}) and (2, 0). Find its determinant, the area spanned by its columns and the inverse. Verify both products on paper. Then replace the second row by twice the first row. Describe the new columns and explain whether the new matrix has an inverse.`
        : `A has rows (${a}, ${b}) and (${c}, ${d}). Find its determinant, the area spanned by its columns and its inverse. Use exact fractions or decimals. Verify both products on paper. Then replace the second row with (${u}, ${v}). Are the new columns independent or dependent? Explain whether the new matrix has an inverse.`,
      parts: [
        {
          id: "det",
          label: "Original determinant",
          answer: determinant,
          feedback: earlierMatrix
            ? `Use the main diagonal product minus the other product. Compute 0 − 2 × (${k}).`
            : `Subtract the other diagonal product from the main diagonal product. Compute ${a * d} − (${b * c}).`,
        },
        {
          id: "area",
          label: "Original parallelogram area",
          answer: Math.abs(determinant),
          feedback: "Area is the absolute value of the determinant.",
        },
        {
          id: earlierMatrix ? "first" : "upperLeft",
          label: "Inverse entry (1, 1)",
          answer: earlierMatrix ? 0 : d / determinant,
          feedback: "Move the original bottom right entry to the top left before dividing.",
        },
        {
          id: "second",
          label: "Inverse entry (1, 2)",
          answer: -b / determinant,
          feedback: "Negate the top right entry and divide by the signed determinant.",
        },
        {
          id: "third",
          label: "Inverse entry (2, 1)",
          answer: -c / determinant,
          feedback: earlierMatrix
            ? "Divide −2 by the signed determinant."
            : "Negate the bottom left entry and divide by the signed determinant.",
        },
        {
          id: "last",
          label: "Inverse entry (2, 2)",
          answer: a / determinant,
          feedback:
            "Move the original top left entry to the bottom right and divide by the determinant.",
        },
        {
          id: "singular",
          label: "Columns after replacement",
          choices: ["Independent", "Dependent"],
          answer: replacement === 0 ? "Dependent" : "Independent",
          feedback: earlierMatrix
            ? "Each new column is a multiple of (1, 2). The determinant is zero. No inverse exists."
            : replacement === 0
              ? "The new determinant is zero. The columns are dependent. There is no inverse."
              : `The new determinant is ${replacement}. The columns are independent. The matrix has an inverse.`,
        },
      ],
    };
  }
  if (row === 939 && earlierMatrix)
    return {
      prompt: `T has matrix rows (0, −1) and (${n}, 1). Write three input columns (0, 1), (2, −${n + 1}) and (0, 0). Multiply to obtain all three output columns. Explain whether adding (1, 0) to every output would preserve linearity.`,
      parts: [
        {
          id: "basis",
          label: "Image of (0, 1)",
          choices: ["(0, −1)", "(−1, 1)", `(0, ${n})`],
          answer: "(−1, 1)",
          feedback: "The second input component selects column two.",
        },
        {
          id: "x",
          label: "First component of the second image",
          answer: n + 1,
          feedback: "The first row changes the sign of the second input component.",
        },
        {
          id: "y",
          label: "Second component of the second image",
          answer: n - 1,
          feedback: `Compute 2 × ${n} − ${n + 1}.`,
        },
        {
          id: "origin",
          label: "Image of (0, 0) under T",
          choices: ["(1, 0)", "(0, 1)", "(0, 0)"],
          answer: "(0, 0)",
          feedback: "Both coefficients of the column combination are zero.",
        },
        {
          id: "linear",
          label: "Is the shifted map linear?",
          choices: ["Yes", "No"],
          answer: "No",
          feedback: "The shifted map sends zero to (1, 0). Every linear map sends zero to zero.",
        },
      ],
    };
  if (row === 939) {
    // Two rows and a third input vector. Each basis image changes on every form.
    const [a, b, c, d, u, v] = [
      [2, -3, 3, 1, 1, -2],
      [-2, 3, 1, 4, 3, -2],
      [1, 4, -3, 2, -2, 2],
      [4, 1, -2, -3, 3, 1],
      [-3, -2, 2, 5, 2, -3],
      [3, -4, 1, -2, -2, -1],
      [-1, 2, -4, -3, 1, -3],
      [2, -3, -1, 4, -2, 3],
      [-4, 1, 2, -1, 3, 2],
      [3, -2, -4, 3, -1, 4],
      [1, -4, 2, 3, 4, -3],
      [-3, 5, -1, -2, 2, 3],
    ][seed];
    const input = `(${u}, ${v})`;
    const linear = seed % 4 === 1 || seed % 4 === 2;
    const zero = "(0, 0)";
    const origins = `${zero} and ${linear ? zero : input}`;
    return {
      prompt: `Use column vectors. T has matrix rows (${a}, ${b}) and (${c}, ${d}). Find the images under T of (1, 0), (0, 1), ${input} and (0, 0). Let U(x, y) = T(x, y) + ${linear ? "(x, y)" : input}. Compare the images of zero. Explain whether U is linear.`,
      parts: [
        {
          id: "firstX",
          label: "First coordinate of T(1, 0)",
          answer: a,
          feedback: "Read the top entry of the first column.",
        },
        {
          id: "firstY",
          label: "Second coordinate of T(1, 0)",
          answer: c,
          feedback: "Read the bottom entry of the first column.",
        },
        {
          id: "secondX",
          label: "First coordinate of T(0, 1)",
          answer: b,
          feedback: "Read the top entry of the second column.",
        },
        {
          id: "secondY",
          label: "Second coordinate of T(0, 1)",
          answer: d,
          feedback: "Read the bottom entry of the second column.",
        },
        {
          id: "x",
          label: `First coordinate of T${input}`,
          answer: a * u + b * v,
          feedback: `Use the first row. Compute ${a} × (${u}) + (${b}) × (${v}).`,
        },
        {
          id: "y",
          label: `Second coordinate of T${input}`,
          answer: c * u + d * v,
          feedback: `Use the second row. Compute ${c} × (${u}) + (${d}) × (${v}).`,
        },
        {
          id: "origin",
          label: "Images of (0, 0) under T and U, in that order",
          choices: [
            `${input} and ${zero}`,
            `${zero} and ${input}`,
            `${zero} and ${zero}`,
            `${input} and ${input}`,
          ],
          answer: origins,
          feedback: `Both rows give zero at the origin. U then adds ${linear ? zero : input}.`,
        },
        {
          id: "linear",
          label: "Is U linear?",
          choices: ["Yes", "No"],
          answer: linear ? "Yes" : "No",
          feedback: linear
            ? "U adds the input vector itself. The sum of two linear maps is linear."
            : `U sends zero to ${input}. A linear map must send zero to zero.`,
        },
      ],
    };
  }
  if (row === 940)
    return {
      prompt: `Use column vectors. Apply S(x, y) = (${k * n}x, y), then rotate 90° counterclockwise about the origin with R. Find both matrices from the basis images. Write both products and compare their action on (2, −3). Compute the area factor. Find and verify the inverse of the original composition.`,
      parts: [
        {
          id: "column",
          label: "Top entry of the first column of S",
          answer: k * n,
          feedback:
            "The first column is the image of (1, 0) under S. Use the horizontal scale with its sign.",
        },
        {
          id: "order",
          label: "Product for S followed by R",
          choices: ["SR", "RS"],
          answer: "RS",
          feedback: "S must act on the column first. Write R(Sv).",
        },
        {
          id: "image",
          label: "Second coordinate after S then R",
          answer: 2 * k * n,
          feedback: `Rotation takes (u, v) to (−v, u). The scaled first coordinate becomes ${2 * k * n}.`,
        },
        {
          id: "reversed",
          label: "First coordinate after R then S",
          answer: 3 * k * n,
          feedback: `Rotate to (3, 2). Multiply the first coordinate by ${k * n}.`,
        },
        {
          id: "area",
          label: "Area factor for the original composition",
          answer: n,
          feedback: "Use the magnitude of the determinant. The rotation preserves area.",
        },
        {
          id: "undo",
          label: `Original x if S then R gives (6, ${3 * n})`,
          answer: 3 * k,
          feedback: `Undo the turn first. Divide ${3 * n} by ${k * n}.`,
        },
      ],
    };
  if (row === 941)
    return {
      prompt: `Two tanks contain 300 liters in total. Each minute, ${n}% of the water in A moves to B and ${2 * n}% of the water in B moves to A. Both transfers use the starting volumes for that minute. Use state columns in order A, B. Construct the transition matrix. Enter each entry as a percentage, with 100 for the whole amount. Find a steady state and verify it on paper.`,
      parts: [
        {
          id: "stay",
          label: "Row A, column A (%)",
          answer: 100 - n,
          feedback: `Of each 100 units in A, ${n} leave. Subtract that amount from 100.`,
        },
        {
          id: "enter",
          label: "Row A, column B (%)",
          answer: 2 * n,
          feedback: "Read the fraction that starts in B and ends in A.",
        },
        {
          id: "leave",
          label: "Row B, column A (%)",
          answer: n,
          feedback:
            "Column A describes water that starts in A. Row B gives the amount that reaches B.",
        },
        {
          id: "remain",
          label: "Row B, column B (%)",
          answer: 100 - 2 * n,
          feedback: `Subtract ${2 * n} from 100 to find the percentage that stays in B.`,
        },
        {
          id: "steady",
          label: "Steady volume in A (liters)",
          answer: 200,
          feedback:
            "The two transfers must be equal. A holds twice as much as B. Split 300 liters in the ratio 2 to 1.",
        },
      ],
    };
  if (row === 968)
    return {
      prompt: `Two tanks share 160 liters. Each minute each tank sends one quarter of its starting water to the other. Use column vectors in order A, B. Start with ${8 * n} liters in A. Predict the next two states. In a separate run, A has ${60 + 2 * (n + 3)} liters now. Recover its volume two minutes earlier and verify by stepping forward. Require nonnegative volumes.`,
      parts: [
        {
          id: "first",
          label: "Liters in A after one minute in the first run",
          answer: 40 + 4 * n,
          feedback:
            "Take three quarters of A and one quarter of B. This gives half the old A plus 40.",
        },
        {
          id: "next",
          label: "Liters in A after two minutes in the first run",
          answer: 60 + 2 * n,
          feedback:
            "Use the first new state as input for the next step. Halve its A volume and add 40.",
        },
        {
          id: "past",
          label: "Liters in A two minutes before the separate reading",
          answer: 8 * (n + 3),
          feedback:
            "Each step halves A and adds 40. Subtract 40 and double. Repeat that inverse step once more.",
        },
        {
          id: "total",
          label: "Combined liters after two minutes",
          answer: 160,
          feedback: "Every column sums to one. All water stays in the two tanks.",
        },
        {
          id: "possible",
          label: `Is there a starting split of 160 liters that gives A ${seed % 2 ? 110 : 30} liters after one minute under the quarter transfer rule?`,
          choices: ["Yes", "No"],
          answer: seed % 2 ? "Yes" : "No",
          feedback:
            "Previous volumes in A from 0 to 160 give outputs from 40 to 120. Check both bounds.",
        },
        {
          id: "unique",
          label:
            "If both transfers change to one half, how many starting states give (80, 80) after one minute?",
          choices: ["None", "Exactly one", "More than one"],
          answer: "More than one",
          feedback: "The two columns are identical. Both (0, 160) and (160, 0) give (80, 80).",
        },
      ],
    };
}
