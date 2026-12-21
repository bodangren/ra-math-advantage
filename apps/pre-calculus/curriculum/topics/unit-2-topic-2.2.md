# Topic 2.2: Change in Linear and Exponential Functions

## CED Identity

- Unit: 2
- Unit title: Exponential and Logarithmic Functions
- AP Exam status: `assessed-on-ap-exam`
- CED topic ID: `2.2`
- Learning-objective families: `2.2.A`, `2.2.B`
- Essential-knowledge families: `2.2.A.*`, `2.2.B.*`
- Mathematical practices: `1.A`, `1.B`, `1.C`, `2.A`, `2.B`, `3.A`, `3.B`, `3.C`

## Source References

- CED topic index: `source/college-board/ced-topic-index.json`
- CED errata: `source/college-board/clarification-guidance.md`
- Passwater instructional source: `source/passwater/unit-2.md`

## CED Learning Objectives

Use the example and problem numbers from the student lesson. The worksheet numbers can differ.

- LO 2.2.A: Construct functions of the real numbers that are comparable to arithmetic and geometric sequences. Use **Example 3**. Check **Problem 4** in Independent Practice.
- LO 2.2.B: Describe similarities and differences between linear and exponential functions. Use **Example 3**. Check **Problem 4** in Independent Practice.

## CED Essential Knowledge

- EK 2.2.A.1: Compare a_n = a_0 + dn with f(x) = b + mx. The starting value is a_0 or b. Each unit step adds d or m.
- EK 2.2.A.2: A known term and difference give a_n = a_k + d(n − k). A point (u,v) and slope m give f(x) = v + m(x − u).
- EK 2.2.A.3: Compare g_n = g_0·r^n with f(x) = a·b^x. Each unit step multiplies the previous value by a fixed factor. For the exponential model, require a ≠ 0, b > 0 and b ≠ 1.
- EK 2.2.A.4: Compare g_n = g_k·r^(n − k) with f(x) = v·b^(x − u). Use a known nonzero value v at input u and a positive unit factor b ≠ 1.
- EK 2.2.A.5: A sequence uses whole-number indices. Its linear or exponential extension can take real inputs. The context can restrict either domain.
- EK 2.2.B.1: Compare outputs over equal input steps. Constant differences support a linear model. A constant positive ratio other than 1 supports an exponential model. Never divide by zero.
- EK 2.2.B.2: Both models use an initial value. A linear model adds the same amount per unit. An exponential model multiplies by the same factor per unit.
- EK 2.2.B.3: For two distinct inputs, use the output difference and input gap to find the slope or arithmetic difference. For compatible nonzero outputs, take the appropriate root of their ratio to find the positive unit factor. An even index gap can leave two possible signs for a geometric sequence.

## Passwater Scaffolding Notes

Passwater scaffolds by first reviewing the parallel between arithmetic/linear and geometric/exponential using a comparison table. The key distinction: linear functions have constant rate of change (additive — the change in y is m·Δx), while exponential functions have constant proportional change (multiplicative — the change in y is b^Δx). Students practice identifying function type from tables by computing differences (constant = linear) or ratios (constant = exponential). Common misconception: "neither" is always a valid answer — not all data fits linear or exponential patterns (e.g., quadratic data, Fibonacci). Passwater uses real-world contexts (rumor spreading, theater seats, bald eagles) to motivate constructing models from two data points.

## Guided Practice

**Example 1:** Selected values — determine if linear, exponential, or neither:
- a) x: 0,3,6,9,12 → f(x): 7,5,3,1,−1 → Linear (constant difference of −2 every 3 units, slope = −2/3)
- b) x: 1,2,3,4,5 → g(x): 0,1,4,9,16 → Neither (quadratic pattern)
- c) x: 0,2,4,6,8 → h(x): 1,2,4,8,16 → Exponential (constant ratio of 2)
- d) x: 5,10,15,20,25 → k(x): 80,40,20,10,5 → Exponential (constant ratio of 1/2)

**Example 2:** A rumor spreads — 43 people heard it on day 3, 140 on day 6. Geometric sequence model. How many by day 10?
- g_6 = g_3 · r^3 → 140 = 43 · r^3 → r^3 = 140/43 → r ≈ 1.4821
- g_10 = 43 · (140/43)^(7/3) ≈ 676 people.

**Example 3:** Theater seats — arithmetic sequence. Fifth row: 31 seats, eleventh row: 49 seats. Twenty-fifth row?
- d = (49 − 31)/(11 − 5) = 18/6 = 3. a_25 = 31 + 3(25 − 5) = 31 + 60 = 91 seats.

**Worksheet A — Problem 5:** Meme spreading — hour 3: 2500 people, hour 6: 20,000. Geometric model. How many by hour 10?
- r^3 = 20000/2500 = 8, so r = 2. g_10 = 2500 · 2^(10−3) = 2500 · 128 = 320,000 people.

**Additional practice.** A population grows from 300 pairs in year 0 to 2400 in year 6. Use a positive geometric ratio. Predict the count in year 4.
- Since r^6 = 8, r = √2. The prediction is 300·(√2)^4 = 1200 pairs.

## Independent Practice Description

Students receive tables and must determine function type by computing differences or ratios. Real-world problems require constructing arithmetic or geometric sequence models from two data points and predicting future values. Worksheet A includes: x: 0,2,4,6,8 → f(x): 1/2, 2, 8, 32, 128 (exponential, ratio = 4); x: 1,2,3,4,5 → g(x): −1, 0, 2, 5, 9 (neither); x: 10,20,30,40,50 → h(x): 100, 50, 25, 12.5, 6.25 (exponential, ratio = 1/2); x: 1,6,11,16,21 → k(x): −9, −2, 5, 12, 19 (linear, slope = 7/5). Modeling problems include flights modeled by arithmetic sequence (11,750 at 5AM, 22,250 at 11AM, predict at 6PM with n = 18) and bald eagle nesting pairs (417 in 1963, 71,400 in 2019, predict in 2000). Worksheet B includes rabbits (geometric, month 3: 64, month 6: 343, predict month 11) and calculator watches (arithmetic, after 2 hours: 4306, after 7 hours: 15,071, total by hour 12).

## FRQ Expectations

- FRQ 2 (Modeling Non-Periodic): Constructing function models from data, interpreting predictions.
- FRQ 1 (Function Concepts): Identifying function type from tabular or graphical data.
- Subskills: classifying data as linear/exponential/neither, constructing models from two points, making predictions, interpreting in context.
- AP practices: 1.B (interpret in context), 2.A (calculate), 3.B (justify model choice).

## App-Build Notes

- Recommended componentKey: `rate-of-change-calculator`
- Rationale: Students need to compute constant differences and constant ratios from tables to classify functions.
- Calculator requirement: Calculator allowed for regression and decimal computations.
- Graphing needs: Scatterplot to visualize data points and fitted models. Connecting lines for linear data, curve for exponential data.
- Phase package daily phases:
  - Warm-Up: Compute differences for 1, 3, 5, 7, 9 and ratios for 3, 6, 12, 24, 48.
  - Topic Introduction: Present comparison table (arithmetic ↔ linear, geometric ↔ exponential); fill-in-the-blank on constant rate vs. proportional change.
  - Scaffolded Examples: Example 1 (classify from tables), Example 3 (arithmetic model from two points).
  - Guided Practice: Students classify tables from Worksheet A and construct geometric model for rumor problem.
  - Independent Practice: Worksheet A problems 1–7 (classification and modeling), Worksheet B problems 1–6.
  - Exit Evidence. The inputs 1, 4, 7, 10 give outputs 81, 27, 9, 3. Which model fits? Give a reason.
  - CAP Reflection: "What is the difference between constant rate of change and constant proportional change? Give an example of each."
  - Extension: Students compare two data sets — one linear, one exponential — and articulate why the classification differs based on differences vs. ratios.

## Lesson answers

Use these answers only for [Version 4](../modules/unit-02-exponential-logarithmic/lesson-2-2/lesson.md). Check the original response separately. A retry gives no automatic credit.

## Guided Practice Key

**Problem 1.**

- **(a)** Linear. Each input step of 3 decreases the output by 2. The slope is $-2/3$.
- **(b)** Neither. The differences are $1,3,5,7$. No factor takes 0 to 1.
- **(c)** Exponential. Each input step of 2 doubles the output. The factor per unit is $\sqrt2$.

**Problem 2.** Over 3 hours the multiplier is $20000/2500=8$. The hourly factor is $\sqrt[3]{8}=2$. From hour 3 to hour 10 there are 7 steps. The model predicts $2500(2)^7=320000$ viewers.

**Problem 3.** Use $L(x)=8+2x$ and $E(x)=8(1/2)^x$ on the real numbers. At 1 the outputs are 10 and 4. For every unit step, the line increases by 2 and the exponential decreases by half of its current value.

## Independent Practice Key

**Problem 1.**

- **(a)** Exponential. Each input step of 2 multiplies the output by 4.
- **(b)** Neither. The differences are $1,2,3,4$. No factor takes 0 to 2.
- **(c)** Exponential. For each input step of 10, the output halves.

**Problem 2.** The hourly increase is $(22250-11750)/(11-5)=1750$ passengers. Another 7 hours give $22250+7(1750)=34500$ passengers by 6 PM.

**Problem 3.** The growth factor over 56 years is $71400/417$. The year 2000 is $2000-1963=37$ years after the start. The estimate is $417(71400/417)^{37/56}\approx12470.46$. Round to 12,470 nesting pairs.

**Problem 4.** The common difference is 6. The common ratio is 9. The rules $L(x)=6+6x$ and $G(x)=3(9)^x$ apply to all real inputs. At $0,1,2$ they give $6,12,18$ and $3,27,243$. Halfway between 1 and 2, $L(1.5)=15$ and $G(1.5)=81$ because $9^{3/2}=27$. Both increase on the real line. Each unit step adds 6 to the linear output and changes the exponential output by a factor of 9. Check the extensions and the comparison separately.

## Exit Ticket Key

The inputs increase by 3. The differences $-54,-18,-6$ vary. The ratios $27/81=9/27=3/9=1/3$ agree. The pattern is exponential.

## Prerequisite check

If the student uses a 56-year factor once per year in Independent Practice Problem 3, check the time units.

- **Check.** How many years separate 1998 and 2004? The interval is $2004-1998=6$ years.
- **Model.** An exponential quantity grows by a factor of 8 in 6 years. The 2-year factor is $8^{2/6}=2$.
- **Retry.** A quantity grows exponentially from 5 to 80 in 8 years. Find its value after 6 years. The value is $5(80/5)^{6/8}=40$.
- **Return.** Repeat Independent Practice Problem 3. Check the two time intervals and the final rounding.
