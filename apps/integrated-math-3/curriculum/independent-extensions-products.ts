import { lesson23Examples } from "./lesson-2-3-revised";
import { lesson24Examples, syntheticPractice } from "./lesson-2-4-revised";
import { pascalPractice } from "./lesson-2-5-revised";

function classify(expressions: string, single: number, total: number) {
  const reasons = ["Fractional exponent", "Negative coefficient", "Variable in a denominator"];
  const answers = ["yes", single, "no", reasons[2], "yes", total, "no", reasons[0]];
  return {
    after: 1,
    practice: {
      prompt:
        "Decide whether each expression is a polynomial. For a polynomial, give the degree. Otherwise, select the reason.\n\n" +
        expressions,
      fields: lesson23Examples[0].independent.fields.map(({ id, label }, i) => ({
        id,
        label,
        answer: answers[i],
        ...(id.endsWith("classification")
          ? { options: ["yes", "no"] }
          : id.endsWith("reason")
            ? { options: reasons }
            : {}),
      })),
    },
  };
}

function multiply(expression: string, products: string[]) {
  return {
    after: 6,
    practice: {
      prompt:
        "Multiply $" +
        expression +
        "$. Multiply each term of the first factor by the entire second factor. Enter the three expanded rows in order. Then combine like terms.",
      fields: lesson23Examples[5].independent.fields.map(({ id, label }, i) => ({
        id,
        label,
        answer: { polynomial: products[i] },
      })),
    },
  };
}

const division = ["3t", "3t^2+15t", "-4t-13", "-4", "-4t-20", 7, "3t-4", -5];
export const productExtensions = {
  "2.3-8": classify(
    String.raw`A. $5a^4-7a+2$

B. $\frac{3b}{c}+4$

C. $8m^2n^6-5m^4n+1$

D. $2\sqrt[3]{r}+7$`,
    4,
    8,
  ),
  "2.3-9": classify(
    String.raw`A. $6+2s^2-3s^6$

B. $4p^2-\frac{7}{p}$

C. $5u^5v^2-u^3v^6+3$

D. $\sqrt{w^3}-2$`,
    6,
    9,
  ),
  "2.3-10": multiply("(3a^2-2a+1)(a^2+3a-4)", [
    "3a^4+9a^3-12a^2",
    "-2a^3-6a^2+8a",
    "a^2+3a-4",
    "3a^4+7a^3-17a^2+11a-4",
  ]),
  "2.3-11": multiply("(2a^2-3a+5)(2a^2-a+2)", [
    "4a^4-2a^3+4a^2",
    "-6a^3+3a^2-6a",
    "10a^2-5a+10",
    "4a^4-8a^3+17a^2-11a+10",
  ]),
  "2.4-6": {
    after: 3,
    practice: {
      prompt: String.raw`Use long division for $(3t^2+11t-13)\div(t+5)$. Show both quotient terms and the products you subtract. Show the row after you bring down the constant. Give the remainder, expanded quotient and value excluded by the original divisor.`,
      fields: lesson24Examples[2].independent.fields.map(({ id, label }, i) => {
        const value = division[i];
        return { id, label, answer: typeof value === "string" ? { polynomial: value } : value };
      }),
    },
  },
  "2.4-7": {
    after: 4,
    practice: syntheticPractice({
      expression: String.raw`(y^3-17)\div(y+3)`,
      root: -3,
      coefficients: [1, 0, 0, -17],
      products: [-3, 9, -27],
      bottom: [1, -3, 9, -44],
      quotient: "y^2-3y+9",
      normalizedRemainder: -44,
      remainder: -44,
      productConstant: 27,
      verification: "y^3-17",
    }),
  },
  "2.5-4": {
    after: 1,
    practice: pascalPractice({
      left: "x",
      right: "2z",
      operator: "-",
      exponent: 6,
      coefficients: [1, 6, 15, 20, 15, 6, 1],
      expansion: "x^6-12x^5z+60x^4z^2-160x^3z^3+240x^2z^4-192xz^5+64z^6",
    }),
  },
};
