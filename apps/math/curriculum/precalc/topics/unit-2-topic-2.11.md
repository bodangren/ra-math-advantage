# Topic 2.11: Logarithmic Functions

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.11`
- Learning-objective family: `2.11.A`
- Essential-knowledge family: `2.11.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.11.A: Identify key characteristics of logarithmic functions. Use **Example 1**. Check **Problem 1** in Independent Practice.

## CED Essential Knowledge

- EK 2.11.A.1: For a ≠ 0, b > 0 and b ≠ 1, a·log_b(x) has domain (0, ∞) and range (−∞, ∞).
- EK 2.11.A.2: A logarithmic function keeps one direction and one concavity. It has no interior extrema or inflection points. On a closed interval in the domain, check the endpoints.
- EK 2.11.A.3: A horizontal shift can hide proportional input changes. For y = a·log_b(x + k), compare ratios of x + k over equal output steps. A constant ratio supports this shifted model.
- EK 2.11.A.4: The graph of a·log_b(x) has vertical asymptote x = 0. If increasing, its limits are −∞ as x approaches 0 from the right and +∞ as x approaches +∞. If decreasing, reverse the signs.

## Passwater Scaffolding Notes

Passwater presents logarithmic functions as having inverse relationships with exponential functions for their key characteristics. Scaffolding: (1) write limit statements for basic log functions like f(x) = log(x), then more complex forms like g(x) = 3 − 2 log(x), (2) determine increasing/decreasing and concave up/down for functions like f(x) = log₃(2x) and h(x) = log₆(4 − x), (3) find constant k from logarithmic function tables (e.g., f: x: 1,2,k,8,16 → f(x): 1,2,3,4,5 where k = 4 since inputs double), (4) find domain and range including transformed functions like g(x) = 5 log(3x − 1) − 2.

Find the domain before you describe the ends of the graph. For log(x), the domain is x > 0. Approach 0 from the right. For log₆(4 − x), the domain is x < 4. As x → 4⁻, log₆(4 − x) → −∞. As x → −∞, log₆(4 − x) → +∞.

## Guided Practice

**Example 1:** Write limit statements:
- a) f(x) = log(x): lim_{x→0⁺} f(x) = −∞, lim_{x→∞} f(x) = ∞
- b) g(x) = 3 − 2 log(x): lim_{x→0⁺} g(x) = ∞ (since −2 log(x) → ∞), lim_{x→∞} g(x) = −∞
- c) h(x) = log₃(2x): lim_{x→0⁺} h(x) = −∞, lim_{x→∞} h(x) = ∞

**Example 2:** Determine increasing/decreasing and concave up/down:
- a) f(x) = log₃(2x) → Increasing, Concave Down (log base > 1, coefficient > 0)
- b) g(x) = −log(x) → Decreasing, Concave Up (negative coefficient flips direction and concavity)
- c) h(x) = log₆(4 − x) → Decreasing (inside is decreasing), Concave Down

**Example 3:** Find constant k from tables:
- a) f: x: 1,2,k,8,16 → f(x): 1,2,3,4,5 → k = 4 (inputs double: 1, 2, 4, 8, 16)
- b) g: x: k,6,18,54,162 → g(x): 0,5,10,15,20 → k = 2 (inputs triple: 2, 6, 18, 54, 162)
- c) h: x: 4,5,7,k,19 → h(x): 10,0,−10,−20,−30 → k = 11 (differences in x increase: 1, 2, 4, 8)
- d) l: x: e^7, e^14, k, e^28, e^35 → l(x): 7,14,21,28,35 → k = e^(21) (inputs are e raised to multiples of 7)

**Example 4:** Find domain and range:
- a) f(x) = 3 log₂(x): Domain (0, ∞), Range (−∞, ∞)
- b) g(x) = 5 log(3x − 1) − 2: 3x − 1 > 0 → x > 1/3. Domain (1/3, ∞), Range (−∞, ∞)
- c) h(x) = 8 log(2x + 3): 2x + 3 > 0 → x > −3/2. Domain (−3/2, ∞), Range (−∞, ∞)

**Worksheet A — Problem 16:** f(x) = 5 log₃(4 + x).
- (a) Domain: 4 + x > 0 → x > −4, so (−4, ∞). Range: (−∞, ∞).
- (b) g(x) = f(x−2) − 3: Domain: x − 2 > −4 → x > −2, so (−2, ∞). Range: (−∞, ∞) (vertical shift doesn't change all-reals range).
- (c) k(x) = f(x) + 7: Domain: (−4, ∞). Range: (−∞, ∞).

## Independent Practice Description

Students write limit statements for functions like f(x) = 2 log₃(x), g(x) = −2 log(x), h(x) = 3 log_π(4x). Multiple choice problems ask about graphs of k and m: increasing/decreasing at increasing/decreasing rate, limit statements, which equation could represent the function, which could be the inverse. Table problems require finding k: f: x: 0.3, 3, 30, k, 3000 → f(x): 2, 5, 8, 11, 14 (k = 300 since inputs multiply by 10).

## FRQ Expectations

- FRQ 1 (Function Concepts): Writing limit statements, identifying domain and range with transformations.
- Subskills: end behavior in limit notation, monotonicity, concavity, domain/range determination.
- AP practices: 1.A (justify), 2.A (calculate domain), 3.B (connect to inverse relationship).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Students must understand logarithmic function properties — end behavior, domain restrictions, monotonicity, concavity — and how transformations affect them.
- Calculator requirement: No calculator needed for limit statements and domain/range.
- Graphing needs: Graphing tool to visualize log functions, asymptotes, and transformations.
- Phase package daily phases:
  - Warm-Up: "What is the domain of f(x) = log(x)? Why is it restricted?"
  - Topic Introduction: Define log function properties — domain (0,∞), range (−∞,∞), asymptote at x = 0.
  - Scaffolded Examples: Examples 1–2 (limit statements, increasing/decreasing with concavity).
  - Guided Practice: Students find domain/range of g(x) = 5 log(3x − 1) − 2 and find k from tables.
  - Independent Practice: Worksheet A problems 1–16 (limit statements, MC, table problems, domain/range).
  - Exit Evidence: "Write the limit statements for f(x) = −log(x). State the domain."
  - CAP Reflection: "Which end of the graph approaches the vertical asymptote for log(x)? What changes for log₆(4 − x)?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-02-exponential-logarithmic/lesson-2-11/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** The base 3 exceeds 1 and the coefficient 2 is positive. Thus $\lim_{x\to0^+}f(x)=-\infty$ and $\lim_{x\to\infty}f(x)=\infty$.

**Problem 2.** The common logarithm increases and is concave down. The factor $-2$ reverses both features. The graph decreases and is concave up on $x>0$.

**Problem 3.** For equal output steps, the inputs have a common factor. Since $81/27=3$, use $k=3(3)=9$. Check $9(3)=27$.

**Problem 4.** Require $5-2x>0$. Then $-2x>-5$. Divide by $-2$ and reverse the inequality. The domain is $(-\infty,5/2)$.

## Independent Practice Key

**Problem 1.** Each base exceeds 1. The negative coefficients reverse both limits. Adding 4 to an unbounded output leaves the direction of divergence unchanged.

- $\lim_{x\to0^+}f(x)=-\infty$ and $\lim_{x\to\infty}f(x)=\infty$.
- $\lim_{x\to0^+}g(x)=\infty$ and $\lim_{x\to\infty}g(x)=-\infty$.
- $\lim_{x\to0^+}h(x)=\infty$ and $\lim_{x\to\infty}h(x)=-\infty$.

**Problem 2.** Choose **B**. The base 3 gives an increasing, concave-down graph with vertical asymptote $x=0$. The negative multiples in A and C decrease. The exponential in D is concave up.

**Problem 3.** For $f$, solve $2x+7>0$. Its domain is $(-7/2,\infty)$. For $g$, solve $x-1>0$. Its domain is $(1,\infty)$. Each argument takes every positive value. Both ranges are $(-\infty,\infty)$.

**Problem 4.** Equal output changes of 3 correspond to the same input factor $135/45=3$. Thus $k=5(3)=15$. Check $15(3)=45$.

## Exit Ticket Key

Require $x-3>0$. The domain is $(3,\infty)$. The base 4 exceeds 1 and the coefficient $-2$ makes the function decrease.
As $x$ approaches 3 from the right, the argument approaches zero. Thus $\lim_{x\to3^+}f(x)=\infty$ and $\lim_{x\to\infty}f(x)=-\infty$.

## Prerequisite check

If the student includes the boundary in Guided Practice Problem 4, check which arguments a real logarithm accepts.

- **Check.** Can $10^t$ equal zero for a real $t$? No. Each output is strictly positive, so $\log(0)$ is undefined.
- **Model.** For $\log(8-4x)$ require $8-4x>0$. Thus $x<2$. At 2 the argument is zero.
- **Retry.** Find the domain of $\log_3(9-3x)$. Solve $9-3x>0$ to get $(-\infty,3)$.
- **Return.** Repeat Guided Practice Problem 4. Check the direction of the inequality and the open endpoint.
