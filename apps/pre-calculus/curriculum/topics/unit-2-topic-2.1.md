# Topic 2.1: Change in Arithmetic and Geometric Sequences

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.1`
- Learning-objective families: `2.1.A`, `2.1.B`
- Essential-knowledge families: `2.1.A.*`, `2.1.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.1.A: Express arithmetic sequences found in mathematical and contextual scenarios as functions of the whole numbers. Use **Example 3**. Check **Problem 6** in Independent Practice.
- LO 2.1.B: Express geometric sequences found in mathematical and contextual scenarios as functions of the whole numbers. Use **Example 3**. Check **Problem 6** in Independent Practice.

## CED Essential Knowledge

- EK 2.1.A.1: A sequence assigns a real value to each whole-number index in its domain. Plot each term as a separate point.
- EK 2.1.A.2: An arithmetic sequence adds a fixed difference d at each step. Its rate of change per index is d.
- EK 2.1.A.3: From index 0, use a_n = a_0 + dn. From a known term at index k, use a_n = a_k + d(n − k).
- EK 2.1.B.1: A geometric sequence multiplies each term by the same factor r. For nonzero terms, divide consecutive terms to find r.
- EK 2.1.B.2: From index 0, use g_n = g_0·r^n. From index k, use g_n = g_k·r^(n − k) for n ≥ k. For earlier indices, require r ≠ 0.
- EK 2.1.B.3: An increasing arithmetic sequence adds the same amount each time. An increasing geometric sequence with positive terms adds a larger amount at each step.

## Passwater Scaffolding Notes

Passwater introduces sequences by defining a sequence as a function from the **natural** numbers to the **real** numbers — emphasizing that inputs are whole numbers only but outputs can be any real number. When graphing, points cannot be connected. The scaffolding builds from evaluating explicit formulas (a_n = 4n − 3) to classifying sequences as arithmetic, geometric, or neither, to writing formulas from given information. Key misconceptions addressed: arithmetic sequences behave like linear functions but are not continuous; geometric sequences behave like exponential functions but are not continuous. Passwater emphasizes the general form g_n = g_k · r^(n−k) as "usually the best form to use" for geometric sequences, and when given two terms without r, the larger k value should be used as the g_n term. Vocabulary includes: sequence, arithmetic (common difference d), geometric (common ratio r), explicit formula, domain, range.

## Guided Practice

**Example 1:** Consider a_n = 4n − 3. Find a_1 and a_7.
- Solution: a_1 = 4(1) − 3 = 1; a_7 = 4(7) − 3 = 25.

**Example 2:** Classify each as arithmetic, geometric, or neither:
- a) s_n = 2 − 3n → Arithmetic, d = −3
- b) s_n = 6 − 2^n → Neither (exponential in n)
- c) −7, −2, 3, 8, 13, ... → Arithmetic, d = 5
- d) −1, 2, 3, 4, 5, ... → Neither (d is not constant)

**Example 3:** Let a_n be arithmetic with a_3 = 8 and d = −3. Find a_n and a_12.
- Solution: a_n = a_3 + d(n−3) = 8 − 3(n−3) = 17 − 3n; a_12 = 17 − 36 = −19.

**Example 4:** Let a_n be arithmetic with a_2 = 7 and a_6 = 9. Find a_n and a_24.
- d = (9 − 7)/(6 − 2) = 2/4 = 1/2; a_n = 7 + (1/2)(n−2) = n/2 + 6; a_24 = 18.

**Example 6:** Classify each as arithmetic, geometric, or neither:
- a) s_n = 3 · 4^n → Geometric, r = 4
- b) s_n = (1/4) · 2^(−n) → Geometric, r = 1/2
- c) 1, 3, 2, 6, 4, 12, 8, 24, ... → Neither (not geometric)
- d) −81, −27, −9, −3, −1, ... → Geometric, r = 1/3

**Example 7:** g_n geometric with g_1 = 12 and r = 2. Find g_n and g_4.
- g_n = 12 · 2^(n−1); g_4 = 12 · 2^3 = 96.

**Part II — Example 3:** g_n geometric with g_3 = −2 and g_6 = 128. Find g_n and g_11.
- 128 = −2 · r^(6−3), so 128 = −2r^3, r^3 = −64, r = −4.
- g_n = −2 · (−4)^(n−3); g_11 = −2 · (−4)^8 = −2 · 65536 = −131072.

## Independent Practice Description

Students classify sequences from tables and lists as arithmetic, geometric, or neither, then write explicit formulas. Problems include finding a_n from a single term and common difference/ratio, from two terms, and evaluating specific terms. Worksheet A includes sequences like 12, 7, 2, −3, −8, ... (arithmetic, d = −5) and −5, 10, −20, 40, ... (geometric, r = −2). Problems 13–18 focus on geometric sequences with conditions like g_1 = 5 and r = −2, or g_2 = 48 and g_7 = 1.5.

## FRQ Expectations

- FRQ 1 (Function Concepts): Evaluating sequences at specific indices, connecting discrete sequences to continuous function behavior.
- Subskills: identifying sequence type, writing explicit formulas, evaluating terms using a_k + d(n−k) or g_k · r^(n−k).
- AP practices: 1.A (justify), 1.B (interpret), 2.A (calculate).

## App-Build Notes

- Recommended componentKey: `fill-in-the-blank`
- Rationale: Sequence vocabulary and formulas lend themselves naturally to fill-in-the-blank for formulas like a_n = a_0 + ___·n and g_n = g_0 · ___^n.
- Calculator requirement: No calculator needed — arithmetic with integers and simple fractions.
- Graphing needs: Coordinate plane to plot discrete points of sequences (no connecting lines).
- Phase package daily phases:
  - Warm-Up: Evaluate a_n = 4n − 3 for n = 1, 5, 10.
  - Topic Introduction: Define sequence as function from natural numbers to real numbers; fill-in-the-blank vocabulary.
  - Scaffolded Examples: Examples 1–2 (evaluate formulas, classify arithmetic), then Examples 6–7 (classify geometric, write formulas).
  - Guided Practice: Students classify sequences from lists and write formulas given single terms and d or r.
  - Independent Practice: Worksheet A problems 1–12 (arithmetic) and 13–18 (geometric), including two-term problems like g_3 = −2 and g_6 = 128.
  - Exit Evidence. Find the arithmetic rule if a_2 = 11 and a_6 = −1. Check both terms.
  - CAP Reflection: "Why can't we connect the dots when graphing a sequence? How does this relate to the domain?"

## Lesson answers

Use these answers only for [Version 4](../modules/unit-02-exponential-logarithmic/lesson-2-1/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.**

- **(a)** Arithmetic. Each difference is $-5$, so $d=-5$.
- **(b)** Geometric. Each ratio is $-2$, so $r=-2$.
- **(c)** Neither. The first two differences are 2 and $-1$. The first two ratios are 3 and $2/3$.

**Problem 2.** Four steps give $d=(9-7)/(6-2)=1/2$. Thus $a_n=7+(n-2)/2=6+n/2$ and $a_{24}=6+12=18$.

## Independent Practice Key

**Problem 1.** The terms halve. This is geometric with $r=1/2$. Starting at index 1 gives $g_n=-16(1/2)^{n-1}$.

**Problem 2.** Use $g_n=5(-2)^{n-1}$. Five factors give $g_6=5(-2)^5=-160$.

**Problem 3.** Since $r^5=1.5/48=1/32$, the ratio is $1/2$. Thus $g_n=48(1/2)^{n-2}$ and $g_{10}=48/256=3/16$.

**Problem 4.** The ratio is $s_{n+1}/s_n=(2\cdot3^{n+1})/(2\cdot3^n)=3$. The sequence is geometric.

**Problem 5.** The difference is $d=(7-(-9))/(5-3)=8$. Thus $a_n=7+8(n-5)=8n-33$ and $a_{20}=160-33=127$.

**Problem 6.** Both functions have domain $\{0,1,2,3,4\}$. Club A has the constant difference 6, so $A(n)=40+6n$. Club B has the constant ratio 2, so $B(n)=40\cdot 2^n$. At week 3 the clubs have 58 and 320 members. Check the two rules separately.

## Exit Ticket Key

The difference is $(-1-11)/(6-2)=-3$. Use $a_n=11-3(n-2)=17-3n$. Check $a_2=17-6=11$ and $a_6=17-18=-1$.

## Prerequisite check

If the student uses $1/32$ as the common ratio in Independent Practice Problem 3, check the step count.

- **Check.** How many steps connect indices 4 and 7? There are $7-4=3$.
- **Model.** For a geometric sequence with $g_4=2$ and $g_7=54$, solve $r^3=54/2=27$. Thus $r=3$.
- **Retry.** Find the ratio for $g_2=81$ and $g_5=3$. Then $r^3=3/81=1/27$, so $r=1/3$.
- **Return.** Repeat Independent Practice Problem 3. Check the step count in both the formula and the tenth term.
