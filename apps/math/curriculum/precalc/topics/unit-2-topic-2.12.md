# Topic 2.12: Logarithmic Function Manipulation

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.12`
- Learning-objective family: `2.12.A`
- Essential-knowledge family: `2.12.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.12.A: Rewrite logarithmic expressions in equivalent forms. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 2.12.A.1: For positive inputs, log_b(xy) = log_b(x) + log_b(y). Thus scaling x by a positive k shifts the graph vertically by log_b(k). For a quotient, subtract log_b(y) from log_b(x).
- EK 2.12.A.2: For x > 0, log_b(x^n) = n·log_b(x). Raising the input to a power scales the output. For x ≠ 0, use log_b(x²) = 2·log_b(|x|).
- EK 2.12.A.3: For x > 0 and positive bases a and b different from 1, log_b(x) = log_a(x)/log_a(b). Changing the base multiplies the output by a constant.
- EK 2.12.A.4: The natural logarithm ln(x) is log_e(x), where e is approximately 2.718.

## Passwater Scaffolding Notes

Passwater derives log properties from exponent properties, since log expressions can be written in exponential form. Scaffolding: (1) condense sums/differences of logs into single expressions using product, quotient, and power properties, (2) identify equivalent forms in MC (e.g., which is equivalent to log₃(x²/y)?), (3) show that horizontal dilation ↔ vertical translation for logs: log(6x) = log(6) + log(x) = g(x) + log(6), so k = log 6, (4) show all log bases are vertical dilations of each other using change of base.

Check the original domain. For x ≠ 0, log(x²) = 2 log|x|. For x > 0, this is 2 log(x). For example, x = −10 gives log(100) = 2 in base 10. The expression 2 log(−10) has no real value. The product rule does not apply to a sum. Check that log(10 + 100) differs from log(10) + log(100).

## Guided Practice

Use positive variables in Examples 1 through 5. Keep all original domain restrictions when combining logarithms.

**Example 1:** Condense to single logarithm:
- a) log₄(x) + log₄(y) = log₄(xy)
- b) log₃(5) − log₃(z) = log₃(5/z)
- c) log₁₀(x) − log₁₀(z) − 5 log₁₀(w) = log₁₀(x / (z · w⁵))
- d) 2 log₂(x) − 3 log₂(y) = log₂(x²/y³)
- e) 2 log₇(a) − 5 log₇(b) + log₇(4) = log₇(4a²/b⁵)
- f) 6 + 2 log(x) = log(10⁶) + log(x²) = log(10⁶x²)

**Example 2:** Which is equivalent to log₃(x²/y)?
- (A) log₃(2x) − log₃(y) — No (log₃(2x) = log₃2 + log₃x)
- (B) 2(log₃x − log₃y) = 2 log₃x − 2 log₃y — No
- (C) 2 log₃x − log₃y — Yes ✓
- (D) log₃x + log₃2 − log₃y — No

**Example 3:** f(x) = log(6x) is a horizontal dilation of g(x) = log(x). Show f can also be written as vertical translation.
- log(6x) = log(6) + log(x) = g(x) + log(6), so k = log 6 ≈ 0.778.

**Example 4:** Let f(x) = log₄(x) and g(x) = log₉(x). Show f is a vertical dilation of g.
- f(x) = log₄(x) = log₉(x) / log₉(4) = g(x) / log₉(4). So k = 1/log₉(4) = log₄(9).

**Example 5:** Which is equivalent to 3 ln(x) − 4 ln(y)?
- (A) ln(x³/y⁴) — Yes ✓ (power property then quotient property)
- (B) ln(x³/4y) — No
- (C) ln(3x − 4y) — No (log of a difference)
- (D) ln(3x) − ln(4y) — No

## Independent Practice Description

Students condense expressions: 3 log₃4 + log₃z, ln x − ln w, log₁₀3x − log₁₀5, 4 log₄6 + 3 log₄x, 5 ln2 + ln x − 2 ln y − ln w. Multiple-choice problems ask for equivalent expressions. Students explore relationships between graphs: f(x) = log(x), g(x) = log(x + 4) — horizontal translation; h(x) = ln(x), k(x) = ln(8x) — horizontal dilation that is equivalent to vertical translation by ln(8).

## FRQ Expectations

- FRQ 4 (Symbolic Manipulations): Expanding and condensing logarithmic expressions.
- Subskills: product/quotient/power properties, change of base, equivalent form identification.
- AP practices: 1.A (justify equivalence), 2.B (apply log properties).

## App-Build Notes

- Recommended componentKey: `step-by-step-solver`
- Rationale: Step-by-step application of log properties (product → sum, quotient → difference, power → coefficient) is essential for building fluency.
- Calculator requirement: No calculator needed (FRQ 4 is no-calculator). Algebraic manipulation only.
- Graphing needs: Optional overlay of log(cx) and log(x) + log(c) to verify equivalence visually.
- Phase package daily phases:
  - Warm-Up: "Simplify log₅(3 · 7) using the product property."
  - Topic Introduction: Derive log properties from exponent properties; present product, quotient, power, change of base.
  - Scaffolded Examples: Examples 1–3 (condense, identify equivalent forms, horizontal dilation ↔ vertical translation).
  - Guided Practice: Students condense: 3 log₃4 + log₃z, 2 log₂x − 3 log₂y, 5 ln2 + ln x − 2 ln y.
  - Independent Practice: Worksheet A problems 1–14 (condensing, MC equivalence, graph relationships).
  - Exit Evidence: "Condense 2 log₇(a) − 5 log₇(b) + log₇(4) to a single logarithm."
  - CAP Reflection. Show that log(a + b) = log(a) + log(b) can hold when a = b = 2. Use a = b = 1 to show why this equality is not a general identity.

## Lesson answers

Use these answers only for [Version 3](../modules/unit-02-exponential-logarithmic/lesson-2-12/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Keep the domain of each original expression.

- **(a)** Multiply the arguments to obtain $\log_3(4z)$ for $z>0$.
- **(b)** Divide the arguments to obtain $\ln(x/w)$ for $x,w>0$.
- **(c)** Move the coefficients to exponents and multiply. The result is $\log_4(6^4x^3)=\log_4(1296x^3)$ for $x>0$.

**Problem 2.** Choose **D**. For $x>0$, the quotient rule gives $\log(3x)-\log(5)$. Expanding the product gives $\log(3)+\log(x)-\log(5)$. Thus A and B both work.

**Problem 3.** For $x>0$, write $\log(4x)=\log(x)+\log(4)$. Each output increases by the same positive amount $\log(4)$. This shifts the graph up.

## Independent Practice Key

**Problem 1.** Use the power rule first. Multiply the arguments of added terms. Put the arguments of subtracted terms in the denominator.

- $\ln(2^5x/(y^2w))=\ln(32x/(y^2w))$ for $x,y,w>0$.
- $\log_{10}(3x/5)$ for $x>0$.
- $\log_3(4^3z)=\log_3(64z)$ for $z>0$.

**Problem 2.** Choose **C**. A, B and D each simplify to $\log(x^2/y)$ for $x,y>0$. In D, squaring $x/\sqrt y$ gives $x^2/y$.
At $x=2,y=1$, C gives $\log(3)$ and the original gives $\log(4)$.

**Problem 3.** For $x>0$, $k(x)=f(8x)$ divides every horizontal coordinate by 8. It compresses the graph horizontally by a factor of $1/8$. Also, $k(x)=\ln(x)+\ln(8)$ shifts the graph up by $\ln(8)$.

**Problem 4.** Change base for $x>0$. Since $\log_8(x)=\log_4(x)/\log_4(8)$ and $\log_4(8)=3/2$, the vertical factor is $2/3$.

## Exit Ticket Key

For $a,b>0$, the power, product and quotient rules give $\log_5(7a^3/b^2)$. To test the proposed sum rule, take $a=b=1$. Then $\log(1+1)=\log(2)>0$, while $\log(1)+\log(1)=0$. This disproves the identity.

## Prerequisite check

If the student moves a coefficient inside as a multiplier in Independent Practice Problem 1, check repeated products.

- **Check.** Expand $3^4$ as a product. It is $3\cdot3\cdot3\cdot3=81$.
- **Model.** Three copies of $\ln(5)$ add to $\ln(5\cdot5\cdot5)=\ln(125)$.
- **Retry.** Condense $3\ln(2)-2\ln(z)$ for $z>0$. The answer is $\ln(8/z^2)$.
- **Return.** Repeat the first expression in Independent Practice Problem 1. Check the exponents and denominator.
