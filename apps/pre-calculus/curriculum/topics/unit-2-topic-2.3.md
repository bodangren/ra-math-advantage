# Topic 2.3: Exponential Functions

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.3`
- Learning-objective family: `2.3.A`
- Essential-knowledge family: `2.3.A.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.3.A: Identify key characteristics of exponential functions. Use **Example 2**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 2.3.A.1: In f(x) = a·b^x, the initial value a is nonzero. The base b is positive and differs from 1. For a > 0, b > 1 gives growth and 0 < b < 1 gives decay.
- EK 2.3.A.2: The domain is all real numbers. At a whole-number input n, multiply a by n factors of b.
- EK 2.3.A.3: Equal input steps give a fixed output ratio. The graph keeps one direction and one concavity. It has no interior extrema or inflection points. On a closed interval, check the endpoints.
- EK 2.3.A.4: A vertical shift can hide a fixed ratio. If subtracting c restores proportional change, test f(x) = a·b^x + c.
- EK 2.3.A.5: For b > 1, a·b^x approaches 0 as x approaches −∞. It tends to +∞ or −∞ as x approaches +∞, according to the sign of a. For 0 < b < 1, exchange the two ends.

## Passwater Scaffolding Notes

Passwater positions exponential functions as among the most important in the real world (population growth, interest/debt, radioactive decay, disease spread). The three function families — linear, quadratic, exponential — are introduced as recurring throughout mathematics. Key scaffolding: students first practice writing limit statements for simple functions like f(x) = 2^x, then progress to identifying increasing/decreasing and concave up/down, and finally sketch graphs from end-behavior descriptions. Passwater emphasizes that exponential functions never switch from increasing to decreasing and never switch concavity — these are distinguishing properties. Misconception: students may confuse exponential with quadratic growth rates.

## Guided Practice

**Example 1:** Write limit statements for end behavior:
- a) f(x) = 2^x: lim_{x→−∞} f(x) = 0, lim_{x→∞} f(x) = ∞
- b) g(x) = −3(1/2)^x: lim_{x→−∞} g(x) = −∞, lim_{x→∞} g(x) = 0
- c) g(x) = (2/5)^(3x): lim_{x→−∞} g(x) = ∞, lim_{x→∞} g(x) = 0

**Example 2:** Determine increasing/decreasing and concave up/down:
- a) f(x) = (1/3)^(4x) → Decreasing, Concave Up (0 < 1/3 < 1)
- b) g(x) = −(2/3)^x → Increasing and concave down. Reflection across the horizontal axis reverses the direction of decay.
- c) h(x) = (4/3)^(2x) → Increasing, Concave Up (4/3 > 1)

**Example 3:** Selected values: x: 1,6,11,16,21 → f(x): 3,5,9,17,33. Determine type.
- The first differences are 2, 4, 8 and 16. Subtract 1 from each output to obtain 2, 4, 8, 16 and 32. A shifted exponential model is f(x) = 1 + 2·2^((x − 1)/5).

**Additional sketch.** Draw an exponential function with limit −∞ on the left and limit 0 on the right.
- One example is f(x) = −(1/2)^x. Its graph lies below the horizontal axis and increases toward 0.

**Worksheet B — Problem 6:** k exhibits exponential decay — which could be k?
- (A) k(x) = (2/4)^(3x) = (1/2)^(3x) — Yes, decay
- (B) k(x) = (4/3)^(2x) — No, growth
- (C) k(x) = 4^(−2x+3) = 64 · (1/16)^x — Yes, decay
- (D) k(x) = (1/2)^(4x−3) — Yes, decay

## Independent Practice Description

Students write limit statements for various exponential functions including h(x) = 2^(−3x), k(x) = (3/5)^(8x), m(x) = (3/6)^(−2x), n(x) = (7/4)^(−x) · π. They match graphs to descriptions (increasing+concave up, decreasing+concave up, etc.) and sketch functions from end-behavior descriptions. AP-style multiple choice: given a graph, identify the correct limit statements or equation.

## FRQ Expectations

- FRQ 1 (Function Concepts): Writing limit statements, identifying monotonicity and concavity.
- Subskills: limit notation, increasing/decreasing identification, concavity, graphing from properties.
- AP practices: 1.A (justify), 1.B (interpret), 3.A (connect representations).

## App-Build Notes

- Recommended componentKey: `comprehension-quiz`
- Rationale: Students need to demonstrate understanding of exponential function properties (end behavior, monotonicity, concavity) through multiple representations.
- Calculator requirement: No calculator needed — conceptual understanding of function behavior.
- Graphing needs: Graphing tool to sketch exponential functions with specified end behavior and concavity.
- Phase package daily phases:
  - Warm-Up: "What is lim_{x→∞} 3^x? What is lim_{x→−∞} 3^x?"
  - Topic Introduction: Define exponential growth/decay, present general form f(x) = a(b)^x with conditions on a and b.
  - Scaffolded Examples: Examples 1–2 (limit statements, increasing/decreasing with concavity).
  - Guided Practice: Students classify graphs and write limit statements for functions like h(x) = 2^(−3x).
  - Independent Practice: Worksheet A problems 1–14 (limit statements, matching, sketching), Worksheet B problems 1–9 (AP-style MC).
  - Exit Evidence: "Is f(x) = (1/5)^(2x) increasing or decreasing? Concave up or down? Write the right-hand limit."
  - CAP Reflection: "Why can an exponential function never have a local maximum or minimum?"

## Lesson answers

Use these answers only for [Version 3](../modules/unit-02-exponential-logarithmic/lesson-2-3/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.** Both bases per unit are between 0 and 1.

- **(a)** Since $h(x)=(1/8)^x$, $\lim_{x\to-\infty}h(x)=\infty$ and $\lim_{x\to\infty}h(x)=0$.
- **(b)** Since $k(x)=((3/5)^8)^x$, $\lim_{x\to-\infty}k(x)=\infty$ and $\lim_{x\to\infty}k(x)=0$.

**Problem 2.** Both coefficients are positive, so both graphs are concave up.

- **(a)** The base $(1/3)^4=1/81$ is less than 1, so the function decreases.
- **(b)** The base $(4/3)^2=16/9$ exceeds 1, so the function increases.

## Independent Practice Key

**Problem 1.** Rewrite $m(x)=(1/2)^{-2x}=4^x$. Thus $\lim_{x\to-\infty}m(x)=0$ and $\lim_{x\to\infty}m(x)=\infty$.

**Problem 2.** Since $n(x)=\pi(4/7)^x$, the function decays. Thus $\lim_{x\to-\infty}n(x)=\infty$ and $\lim_{x\to\infty}n(x)=0$.

**Problem 3.** Choose **D**. Both B and C have a positive coefficient and a base below 1. They simplify to $64(1/16)^x$ and $8(1/16)^x$. The base in A is $16/9$.

**Problem 4.** One choice is $f(x)=-2^x$. Reflect $2^x$ across the horizontal axis. Draw a decreasing, concave-down curve through $(-1,-1/2),(0,-1),(1,-2)$. It approaches $y=0$ from below on the left and falls without bound on the right.

## Exit Ticket Key

The function is $(1/25)^x$. The positive coefficient and base between 0 and 1 give a decreasing, concave-up graph. The right end satisfies $\lim_{x\to\infty}f(x)=0$.

## Prerequisite check

If the student describes $m$ as decreasing in Independent Practice Problem 1, check negative powers.

- **Check.** Evaluate $(1/3)^{-2}$. The answer is $3^2=9$.
- **Model.** Rewrite $(1/3)^{-2x}=9^x$. The graph increases because the base exceeds 1.
- **Retry.** Find the right limit of $(2/5)^{-x}$. This equals $(5/2)^x$, so its limit as $x\to\infty$ is $\infty$.
- **Return.** Repeat Independent Practice Problem 1. Check the base and both limits.
