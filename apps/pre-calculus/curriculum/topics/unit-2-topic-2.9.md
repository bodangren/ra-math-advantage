# Topic 2.9: Logarithmic Expressions

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.9`
- Learning-objective family: `2.9.A`
- Essential-knowledge family: `2.9.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

- LO 2.9.A: Convert between exponential and logarithmic forms, evaluate logarithms without a calculator, and use common and natural logarithms with a calculator.

## CED Essential Knowledge

- EK 2.9.A.1: Every operation has exactly one inverse. Just as we can write rational numbers in decimal form and fraction form (0.5 = 1/2), we can write equations in exponential form or logarithmic form: b^a = c ↔ log_b(c) = a.
- EK 2.9.A.2: If the base of a log expression is 10, this is the common logarithm, written without a base: log 3 means log₁₀ 3. ln x means logₑ x (natural logarithm).
- EK 2.9.A.3: Logarithmic scales allow us to view data that spans many orders of magnitude. A logarithmic scale on a graph's vertical axis transforms exponential data into a linear display.

## Passwater Scaffolding Notes

Passwater motivates logarithms by stating "every operation has exactly one inverse" — just as subtraction undoes addition, logarithms undo exponentiation. The big idea: exponential form b^a = c and logarithmic form log_b(c) = a are interchangeable — converting doesn't change the problem, it's just rewriting. Scaffolding: (1) convert exponential to log form and vice versa, (2) evaluate logs without calculator by asking "what exponent gives this result?" (e.g., log₂8 = 3 since 2³ = 8), (3) evaluate with calculator using change of base, (4) plot points on log-scaled axes. Vocabulary: common logarithm (base 10, written log), natural logarithm (base e, written ln). Misconception: log without a base means base 10; ln means base e.

## Guided Practice

**Example 1:** Convert exponential to log form:
- a) 3² = 9 → log₃9 = 2
- b) 10^x = y → log y = x
- c) r^t = w → log_r(w) = t
- d) y = e^(3x) → ln y = 3x

**Example 2:** Convert log to exponential form:
- a) log₇(x) = 2 → 7² = x
- b) x = log₃(y) → 3^x = y
- c) log y = 2 → 10² = y
- d) ln c = 4 → e⁴ = c

**Example 3:** Evaluate without calculator:
- a) log₂8 = 3 (since 2³ = 8)
- b) log₅25 = 2 (since 5² = 25)
- c) log₂32 = 5 (since 2⁵ = 32)
- d) log 100 = 2 (since 10² = 100)
- e) log₁₆4 = 1/2 (since 16^(1/2) = 4)
- f) log₃1 = 0 (since 3⁰ = 1)
- g) log 10 = 1
- h) log₆₃6 = 2

**Example 4:** Evaluate with calculator (4 decimal places):
- a) log 9 ≈ 0.9542
- b) log 6125 ≈ 3.7871
- c) log₂10 = log 10 / log 2 ≈ 3.3219
- d) log₇135 = log 135 / log 7 ≈ 2.4957

**Worksheet B — Challenging evaluations:**
- log₂16 = 4, ln(e^(−3)) = −3, log₃27 = 3, log₅125 = 3, log₂₇3 = 1/3, ln(e^(1/2)) = 1/2, log 1 = 0, log₁/₆4 = log₆(1/4) / log₆(1/6) = −log₆4 / (−1) = log₆4 ≈, log₉3 = 1/2, log₄₉7 = 1/2, ln√e = 1/2.

## Independent Practice Description

Students convert between exponential and logarithmic forms (2³ = 8 → log₂8 = 3; e^(x+2) = 7 → ln(7) = x+2), evaluate logarithms without calculator (log₃9, log₆36, ln 1, log 10, log₁/₄16, log₂8, log₉(1/3), log₃₆(1/6), log₂(1/32)), and use calculator for non-integer results. Problems also include plotting data on log-scaled graphs and interpreting what linearity means.

## FRQ Expectations

- FRQ 1 (Function Concepts): Converting between exponential and logarithmic forms.
- FRQ 4 (Symbolic Manipulations): Evaluating logarithmic expressions.
- Subskills: form conversion, evaluation, calculator use with change of base.
- AP practices: 1.A (justify), 2.A (calculate), 2.B (apply log definition).

## App-Build Notes

- Recommended componentKey: `fill-in-the-blank`
- Rationale: Logarithm definition (b^a = c ↔ log_b(c) = a) and evaluation lend themselves to fill-in-the-blank for converting forms and finding exponents.
- Calculator requirement: Calculator allowed for Problems 21+ (evaluating with change of base); no calculator for problems 1–20.
- Graphing needs: Logarithmically scaled coordinate plane for plotting exponential data.
- Phase package daily phases:
  - Warm-Up: "Convert 5² = 25 to logarithmic form."
  - Topic Introduction: Define logarithm as inverse of exponentiation; present the two forms.
  - Scaffolded Examples: Examples 1–3 (convert forms, evaluate without calculator).
  - Guided Practice: Students convert and evaluate: log₃9, log₆36, ln 1, log₁/₄16.
  - Independent Practice: Worksheet A problems 1–22 (conversion, evaluation, graphing).
  - Exit Evidence: "Evaluate log₂32 without a calculator. Show your reasoning."
  - CAP Reflection: "Why is the logarithm the inverse of exponentiation? How does log_b(c) = a relate to b^a = c?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-02-exponential-logarithmic/lesson-2-9/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Keep each base. The exponent becomes the value of the logarithm. The three equations are $\log_4(64)=3$, $\ln(m)=k$ with $m>0$, and $\log(100)=2$.

**Problem 2 (2.9.A).** Check each exponent by raising the base to that power.

- $\log_2(64)=6$ because $2^6=64$.
- $\log_5(125)=3$ because $5^3=125$.
- $\log_{81}(3)=1/4$ because $81^{1/4}=3$.
- $\log(10000)=4$ because $10^4=10000$.

**Problem 3 (2.9.A).** Divide the logarithm of the argument by the logarithm of the base. Thus $\log_3(50)=\ln(50)/\ln(3)\approx3.5609$.

## Independent Practice Key

**Problem 1.** Use $b^a=c$ to write $\log_b(c)=a$. The results are $\log_2(64)=6$, $\ln(7)=x+2$, and $\log_3(1/9)=-2$.

**Problem 2.** Raise each base to the given exponent. The results are $4^3=64$, $e^t=w$, and $10^{-2}=0.01$.

**Problem 3 (2.9.A).** Use powers of the given bases.

- $\log_9(81)=2$ because $9^2=81$.
- $\log_{27}(3)=1/3$ because $27^{1/3}=3$.
- $\log_{1/4}(16)=-2$ because $(1/4)^{-2}=4^2=16$.
- $\log_6(1)=0$ because $6^0=1$.

**Problem 4 (2.9.A).** Use change of base for the first expression and the natural logarithm for the second. Round only the final values. They are $\log_2(50)=\ln(50)/\ln(2)\approx5.6439$ and $\ln(125)\approx4.8283$.

## Exit Ticket Key

Solve $2^a=32$. Since $2^5=32$, $\log_2(32)=5$. For the second value, $\log_4(20)=\ln(20)/\ln(4)\approx2.1610$. The result lies between 2 and 3 because $4^2<20<4^3$.

## Prerequisite check

If the student gives a positive exponent for $\log_{1/4}(16)$ in Independent Practice Problem 3, check negative powers.

1. **Check.** Evaluate $5^{-2}$. The result is $1/5^2=1/25$.
2. **Model.** For $\log_{1/3}(9)$, solve $(1/3)^a=9$. Since $(1/3)^{-2}=3^2=9$, the logarithm is $-2$.
3. **Retry.** Find $\log_{1/2}(8)$. The answer is $-3$ because $(1/2)^{-3}=2^3=8$.
4. **Return.** Repeat the third expression in Independent Practice Problem 3. Ask the student to verify the sign by raising the original base to the proposed exponent.
