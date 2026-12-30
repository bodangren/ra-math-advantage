IM1: NOT APPROVED\
IM2: NOT APPROVED\
IM3: NOT APPROVED\
AP Precalculus: NOT APPROVED

## 1. Findings from review 9

| Finding | Decision | Independent evidence | Severity |
|---|---|---|---|
| Incorrect compound inequality choices, skills 194 and 196 | **FIXED** | I solved all 120 forms. The boundaries, solution choices and integer counts agree. | DOES NOT BLOCK |
| Boundary descriptions, skill 190 | **FIXED** | All 60 forms distinguish the shaded region from the boundary circles. The circle keys agree with the inequalities. | DOES NOT BLOCK |
| Incorrect prerequisite for exponential end behavior, skill 950 | **FIXED** | Skill 38 replaces skill 936. The other direct prerequisites are 259, 270, 262 and 918. | DOES NOT BLOCK |
| Numerical results in the activity interface and private export | **NOT FIXED** | Both still contain `score` and `maxScore`. | DOES NOT BLOCK |
| Complete history reads | **NOT FIXED** | `convex/mastery.ts:177–218` still reads complete sets of records with `collect()`. | DOES NOT BLOCK for the planned classes |

### Earlier corrections that review 9 required the author to preserve

| Finding | Decision | Independent evidence | Severity |
|---|---|---|---|
| Sinusoidal models, skill 909 | FIXED | All 12 temperature forms specify the least positive period. Form 3 gives amplitude 26, midline 61 and period 12. | DOES NOT BLOCK |
| Repeated proof corrections, skill 1047 | FIXED | Forms 42 and 46 remain excluded. I compared them with forms 10 and 14. | DOES NOT BLOCK |
| Repeated compositions, skill 955 | FIXED | The 30 two-function forms have different function pairs. Form 2 gives coefficients 3, 15, −1 and 27, 13. | DOES NOT BLOCK |
| Supplied hypotenuse, skill 568 | FIXED | Form 8 requires the student to calculate \(11\sqrt2\), approximately 15.6 m. | DOES NOT BLOCK |
| Unnecessary prerequisite, skill 431 | FIXED | Skill 433 remains its only direct prerequisite. | DOES NOT BLOCK |
| Reports omit required later lessons | FIXED | IM1 Lesson 3.4 identifies Lesson 3.6. IM3 Lesson 6.2 identifies Lesson 6.4. Both notices disappear after assignment. | DOES NOT BLOCK |
| Periodic functions, skill 890 | FIXED | All 60 forms specify a complete cycle. Form 5 has period 9. | DOES NOT BLOCK |
| Polynomial term order, skill 688 | FIXED | The 57 available forms retain the ordering requirements. Forms 19 and 40 distinguish different orders. | DOES NOT BLOCK |
| Change of Base, skill 995 | FIXED | The logarithm conversion requirements remain. Form 4 requires \(\ln105/\ln5\). | DOES NOT BLOCK |
| Question heading gives the proof method | FIXED | `DailyPractice.tsx:104` displays “Question” before submission. | DOES NOT BLOCK |
| Missing parallel-angle prerequisite, skill 1047 | FIXED | Skill 471 remains a direct prerequisite. | DOES NOT BLOCK |
| Approximate angles, skill 543 | FIXED | Form 1 explicitly identifies 23° as an approximation. | DOES NOT BLOCK |
| Invalid evidence from earlier Daily Practice versions | FIXED for the inspected corrections | Version 11 rejects earlier answers to skills 194 and 196. The earlier method, proof and temperature filters remain. | DOES NOT BLOCK |
| Partial success in Daily Practice | FIXED | `DailyPractice.tsx:135` uses the shared three-result function. | DOES NOT BLOCK |
| Repeated binomial expansions | FIXED | Skill 1090 excludes forms 31, 51 and 59. | DOES NOT BLOCK |
| Rectangle answers establish rhombus mastery | FIXED | Skills 1051 and 1146 supply no objective evidence. The rhombus objective uses 543 and 544. | DOES NOT BLOCK |
| Incorrect IM3 Lesson 7.1 simplification | FIXED | The worked solution gives \(x^2/(2y^3)\). | DOES NOT BLOCK |
| Repeated histogram | FIXED | Skill 358 excludes form 54. Form 0 remains available. | DOES NOT BLOCK |
| Objective coverage | FIXED | The graph has 145 IM1 objectives, 123 IM2 objectives, 105 IM3 objectives and 90 AP objectives. | DOES NOT BLOCK |
| AP checks 968 and 776 | FIXED | My replay produced zero evidence records for 968 and 24 distinct question identities for 776. | DOES NOT BLOCK |

**The blocking defect from review 9 is fixed.** I found other defects in the lesson checker, the upgrade path and the shared question bank.

I reviewed revision `aa77fe102` against `abc099691`. I used local source files and in-memory calculations. I did not edit files, install software, commit, push or contact an outside service.

Paths below are relative to `apps/math/`. Form numbers start at zero.

## 2. New findings

### 1. The upgrade prevents submissions in three existing lessons

**Critical — BLOCKS IM1 and IM2**

**Files**

- `convex/seed/integrated.ts:211–231`
- `convex/lib/lesson_review.ts:336–354`
- `convex/activities.ts:2551–2553`

The new exercise text differs from the published text. The integrated course seed checks that the existing exercise already matches the new text.

If the text differs, the seed returns a warning. It does not update the independent exercise.

The submission handler then rejects the exercise with `lesson_practice_changed`.

I loaded the actual lesson data from `abc099691`. I converted it to public exercise data. I passed that data to the current `currentLessonPractice` function.

| Existing lesson | Earlier public data | Current public data |
|---|---|---|
| IM1 6.5 | Rejected | Accepted |
| IM2 8.2 | Rejected | Accepted |
| IM2 12.9 | Rejected | Accepted |
| IM1 5.1, control | Accepted | Accepted |

The correction to the IM1 5.1 answer key did not change its public exercise. It passed the control check.

The new `previous-practice-text.json` mechanism applies to IM3. The integrated course seed does not use it.

**Effect on a class**

A school that installed the earlier lessons can retain the old exercise but cannot accept a new submission for it.

A new installation does not have this specific problem.

**Smallest correction**

Recognize the exact previous public exercise for each changed integrated lesson. Update its public data in place. Keep its activity ID, attempts and progress.

Continue to reject an unrelated local change.

**Search for the complete set**

Compare the public exercise generated from each earlier IM1 and IM2 lesson with its current public exercise. Run the integrated update and submission checks for every difference.

---

### 2. The checker accepts incorrect units and percentages

**High — BLOCKS IM1 and IM2**

**Files**

- `lib/activities/practice-step-form.ts:628–645`
- `lib/activities/lesson-1-1-practice.ts:905–936`
- `lib/courses/independent/index.ts:121–135`

The checker treats a word anywhere in the question as a permitted answer unit. It also permits a percent sign if the question contains a percentage.

The quantity that the student must calculate can have a different unit.

I submitted the following answers to the actual lesson grader.

| Lesson | Required answer | Answer I submitted | Grader |
|---|---|---|---|
| IM1 2.2, question 4 | $90 | `90%` | Correct |
| IM1 2.7, question 3 | 72 km/h | `72 seconds` | Correct |
| IM1 3.2, question 3 | 15 meters | `15 seconds` | Correct |
| IM1 3.4, question 4 | 14 hours | `14%` | Correct |
| IM1 3.5, question 4 | 12 meters | `12 seconds` | Correct |
| IM2 6.1, question 1 | 99 cm² | `99 centimeters` | Correct |
| IM2 6.6, question 1 | 264 cm³ | `264 centimeters` | Correct |

#### IM1 example

`curriculum/im1/independent/module-2.json:416`

A car travels 20 meters per second.

\[
20\left(\frac{3600}{1000}\right)=72\text{ km/h}.
\]

Seconds measure time. They do not measure speed.

I traced the accepted answer through `lessonResults`. It produces positive evidence for the skill that teaches dimensional analysis.

#### IM2 example

`curriculum/im2/independent/module-6.json:295`

The base of the prism is a right triangle.

\[
V=\frac12(6)(8)(11)=264\text{ cm}^3.
\]

The grader accepts a length as a volume. This question has an assigned volume skill.

**Smallest correction**

The integrated exercises already instruct the student to omit units. Enforce that instruction for these exercises.

Where a question explicitly permits units, accept only the unit of the requested quantity. Preserve the difference between length, area and volume.

Apply the same rule to percentages. A percentage in the given information does not establish the form of the answer.

**Search for the complete set**

For every numerical field, append each unit that occurs in its question. Also append `%`. Compare the accepted forms with the requested answer quantity.

Include questions about rates, conversions, discounts, measurements and probability.

---

### 3. A new mixed-number key accepts a different number

**High — BLOCKS IM3**

**Files**

- `curriculum/im3/lesson-4-6-revised.ts:365–373`
- `lib/activities/lesson-1-1-practice.ts:350–362,648–673`

Lesson 4.6, independent exercise 6, asks the student to solve

\[
\sqrt{n+8}=\sqrt{4n-9}.
\]

Squaring gives

\[
n+8=4n-9,
\qquad n=\frac{17}{3}.
\]

The author added `5 2/3` as an alternative answer.

The checker removes spaces. It therefore treats the mixed number as `52/3`.

| Submitted answer | Mathematical value | Grader |
|---|---:|---|
| `17/3` | 5.666… | Correct |
| `52/3` | 17.333… | **Correct** |

At \(n=52/3\), the two radicands are \(76/3\) and \(181/3\). They are unequal.

This exercise supplies evidence for solving square root equations by graphing both sides.

**Smallest correction**

Remove the mixed-number alternative until the checker can distinguish a mixed number from a numerator with two digits.

If mixed numbers are required, parse them before removing spaces.

**Search for the complete set**

Find every text key with a whole number, a space and a fraction. Submit the same characters without the space. Reject the result when the two values differ.

---

### 4. A shared graphing question rejects a correct solution

**High — BLOCKS IM2, IM3 and AP Precalculus**

**Skill 708**\
**File** — `lib/practice/skill-questions/b18.ts:773,813,821–835`\
**Lessons** — IM2 12.3 and IM3 1.2

The question specifies zero on the right side. It does not specify the coefficient of \(x^2\).

The grader requires one particular coefficient.

#### Form 11

The question gives

\[
2x^2-16x=-24.
\]

It asks for an equation with zero on the right. The student must graph the left side.

A student can divide by 2 and write

\[
x^2-8x+12=0.
\]

The resulting graph has these properties.

- Its y-intercept is 12.
- Its vertex is \((4,-4)\).
- Its zeros are 2 and 6.

All four answers follow from the permitted equation.

I submitted `12`, `-4`, `2`, `6` to `checkQuestion`.

| Field | Key | Student answer | Result |
|---|---:|---:|---|
| y-intercept | 24 | 12 | Incorrect |
| Vertex height | −8 | −4 | Incorrect |
| Smaller solution | 2 | 2 | Correct |
| Larger solution | 6 | 6 | Correct |

The application records an unsuccessful result for the skill.

#### Form 55

The question gives

\[
-2x^2+8x=-10.
\]

The student can simplify the equation to

\[
-x^2+4x+5=0.
\]

The y-intercept is 5. The vertex height is 9. The roots are −1 and 5.

I submitted those four answers. The checker rejected the first two.

The affected available forms are:

`11, 19, 23, 31, 35, 39, 47, 51, 55, 59`

#### Additional incorrect instruction

Form 0 directs the student to use whole-number x-values from −8 to −2.

There are no whole numbers in that interval. The required inputs are integers.

I found ten available forms with a negative lower limit in this question family. The second table family also uses “whole-number” where negative inputs can be necessary.

#### Effect on AP Precalculus

I supplied earlier IM2 work on skill 708. I advanced the date by 90 days.

| Current assignment | First question | Second question |
|---|---|---|
| IM3 Module 6 | Skill 824, form 0 | Skill 708, form 11 |
| AP Unit 3 | Skill 890, form 0 | Skill 708, form 11 |

The actual selector chose the defective form as a review question in both courses.

The AP course shares this defect even though its own objectives do not include the IM2 graphing objective.

**Smallest correction**

Tell the student to keep the original coefficient of \(x^2\). Tell the student to subtract the right side from the left side without dividing the equation.

Replace “whole-number x-values” with “integer x-values” where negative values occur.

**Search for the complete set**

Find questions that ask the student to construct an equivalent equation and then report a coefficient, intercept, vertex height or table value. Test a second valid scaling of the equation.

A question that asks only for roots does not have this particular scaling problem.

---

### 5. The checker accepts answers that violate the required form

**High — BLOCKS IM3**

The changed labels specify an answer form. Several grading paths ignore that requirement.

| Lesson | Required form | Accepted answer | Defect |
|---|---|---|---|
| 1.2, exercise 1 | Leading coefficient 3 | `x^2-4x+4=0` | Leading coefficient 1 |
| 5.2, exercise 1, question 28 | Exact fraction | `0.142857` | Rounded decimal |
| 5.2, exercise 3, guided work | Six decimal places | `0.004334` | Incorrect rounding |
| 7.6, exercise 4 | Exact fraction | `2.962962963` | Rounded decimal |
| 8.4, exercise 8 | Probability as a decimal | `11.132%` | Percentage |

#### Leading coefficient

`curriculum/im3/lesson-1-2-revised.ts:190–202`\
`lib/activities/lesson-1-1-practice.ts:1367–1370`

The revised prompt specifies a leading coefficient of 3.

The checker still enables `positiveScale` for a zero-form field with a table. I confirmed that it accepts either side order with a leading coefficient of 1.

The fixed table and related function use a leading coefficient of 3.

A student can therefore produce a supposedly correct equation that does not generate the required table.

#### Exact fraction

`curriculum/im3/lesson-5-2-revised.ts:75`

The exponent equation gives

\[
-x+5=6x+4,
\qquad x=\frac17.
\]

The label now requires an exact fraction. The answer array still explicitly contains `0.142857`.

An exact equality does not hold, because

\[
7(0.142857)=0.999999.
\]

#### Incorrect rounding

`curriculum/im3/lesson-5-2-revised.ts:201`

The periodic rate is

\[
\frac{0.052}{12}=0.004333333\ldots
\]

The correct value to six decimal places is `0.004333`.

The tolerance also accepts `0.004334`.

#### Other affected fields

- `curriculum/im3/lesson-7-6-revised.ts:470,511`
- `curriculum/im3/lesson-8-2-revised.ts:350–355`
- `curriculum/im3/lesson-8-4-revised.ts:689,711`

I independently calculated the normal probabilities in Lesson 8.4. The numerical keys `0.04461` and `0.11132` are correct. The checker permits an answer format that the question explicitly excludes.

**Smallest correction**

Apply the required form before the general equivalence check.

Use exact fraction comparison for exact fractions. Compare correctly rounded values for specified decimal places. Apply positive scaling only where the prompt permits it.

**Search for the complete set**

Find all prompts and field labels that contain these terms:

- `exact fraction`
- `as a decimal`
- `leading coefficient`
- `nearest`
- `decimal places`
- `simplified`
- `expanded`
- `factored`

For each field, submit a numerically close answer and a mathematically equivalent answer in the prohibited form.

---

### 6. The expanded polynomial checker can join separate numbers

**High — BLOCKS IM3**

**File** — `lib/activities/expanded-polynomial-answer.ts:6–9,41–50`

The expression reader removes parentheses around a fraction without checking whether the next character is a digit.

#### Lesson 4.2, guided exercise 4

`curriculum/im3/lesson-4-2-revised.ts:306`

The required pounds-to-stones function is

\[
p(x)=\frac{x}{14}.
\]

I submitted `(1/1)4x`.

The grader returned correct.

The submitted expression means \(4x\). The checker converts it to `1/14x`.

At \(x=14\), the correct answer is 1. The submitted expression gives 56.

#### Lesson 2.4, independent exercise 5

`curriculum/im3/lesson-2-4-revised.ts:427`

The required quotient is

\[
\frac43p^2+\frac19p+\frac{19}{27}.
\]

I submitted:

`4/3p^2+1/9p+(19/2)7`

The grader returned correct.

The last term of that expression is \(133/2\). It is not \(19/27\).

**Smallest correction**

Do not remove parentheses around a fraction if doing so joins two numerical tokens.

Reject an ambiguous expression or preserve the multiplication explicitly.

**Search for the complete set**

For every polynomial key with a denominator of two or more digits, split the denominator before its last digit. Put parentheses around the preceding fraction. Submit the result.

Also test adjacent decimal numbers and exponents.

---

### 7. The checker confuses a variable with a different variable

**High — BLOCKS IM3**

**Files**

- `curriculum/im3/lesson-4-2-revised.ts:447–456`
- `lib/activities/lesson-1-1-practice.ts:350–362`
- `lib/activities/practice-step-form.ts:554–570`

The trapezoid question defines \(B=a+b\). It uses \(A\) for area.

The correct inverse is

\[
h=\frac{2A}{a+b}.
\]

I submitted `2a/(a+b)`.

The grader returned correct.

For example, let \(a=3\), \(b=5\) and \(A=40\).

| Expression | Result |
|---|---:|
| Correct inverse | 10 |
| Accepted incorrect inverse | 0.75 |

Both normalization paths convert letters to lowercase.

**Smallest correction**

Preserve letter case when the same question assigns different meanings to uppercase and lowercase letters.

An alternative is to give the quantities different variable names.

**Search for the complete set**

Find exercises that use both cases of the same letter. Replace each variable with its other case and repeat grading.

---

### 8. Earlier saved work can disappear from the step progress report

**High — BLOCKS IM3**

**Files**

- `convex/lib/independent_history.ts:424–545`
- `curriculum/im3/lesson-4-6-revised.ts:168`
- `curriculum/im3/lesson-7-6-revised.ts:99`

I loaded the earlier grader and exercise definitions from `abc099691`. I used complete sets of answers for the affected exercises.

I then graded the same answers under the current rule and the earlier rules that `independentProgress` tries.

| Exercise | Answer | Earlier grader | Current grader and earlier rule options |
|---|---|---|---|
| 4.6-3 | `2sqrt(x)=11` | Incorrect | Correct |
| 4.6-3 | `-2sqrt(x)=-11` | Incorrect | Correct |
| 7.6-1 | `13y+52-12y-36=18` | Incorrect | Correct |

The earlier grader rejected mathematically valid work.

The new grader correctly accepts it. However, the replay still uses the new answer arrays when it tries the earlier grading rules.

For the first example, the saved part results are:

`1 0 1 1 1 1 1`

Every ordinary replay rule gives:

`1 1 1 1 1 1 1`

For the Lesson 7.6 example, the saved results are:

`1 1 0 1 1 1 1`

Every ordinary replay rule gives:

`1 1 1 1 1 1 1`

The special empty-set exception does not restore these earlier keys.

The validation can return `null`. At line 546, one null result causes the progress calculation to skip that lesson's step.

**Effect on a class**

The student's submission remains in the database. The student and teacher can lose the associated step progress and access to its next check.

This affects unrelated correct parts of the same exercise.

I reproduced the grading disagreement. I traced the resulting omission in the progress code. I did not run a live database migration.

**Smallest correction**

Retain the earlier accepted-answer alternatives for replay of these specific exercises. Validate the complete earlier result. Preserve its original correctness values.

Do not give new mastery credit for a saved miss.

**Search for the complete set**

Compare the previous and current graders for every exercise in `independentSteps`, including its extensions. Use old and new accepted answers. Verify that at least one historical rule reproduces the complete saved result.

---

### 9. A saved written answer can appear blank after conversion to choices

**Medium — DOES NOT BLOCK by itself**

**File** — `components/activities/lesson-1-1/Lesson11PracticeActivity.tsx:332–339,1679–1698,1715–1731`

The component reads the saved answer string. A radio button is selected only when its value equals that string.

For example, Lesson 1.4, exercise 3, previously accepted `negative time`.

The new radio option is “The time from the start cannot be negative”.

The original answer does not select that option.

The stored answer remains available in the submission. The new control cannot represent it.

**Smallest correction**

When a saved answer is absent from the current choices, display the saved text as a read-only answer.

Keep the original submission unchanged.

## 3. Independent verification of the compound inequalities

I reproduced the old skill 196, form 5, directly from `abc099691`.

The old key was:

> Only the numbers below the smaller boundary and the numbers above the larger boundary

That excludes both boundary values.

The inequalities are

\[
3w+1\leq7w-19
\quad\text{or}\quad
7w+8\leq-6.
\]

They give

\[
w\geq5\quad\text{or}\quad w\leq-2.
\]

The new choice is correct. There are nine integers from −10 through −2 and six integers from 5 through 10.

The total is 15.

| Skill and form | Correct solution | Integer count | New key |
|---|---|---:|---|
| 194/0 | \([-8,-5]\) | 4 | Correct |
| 196/5 | \((-\infty,-2]\cup[5,\infty)\) | 15 | Correct |
| 196/50 | \((-\infty,4)\cup[8,\infty)\) | 17 | Correct |

I independently evaluated the inequalities from their displayed expressions. I checked boundary equality, values on both sides of each boundary, the available choices and the integer counts.

| Skill | Forms checked | Failures |
|---|---:|---:|
| 190 | 60 | 0 |
| 194 | 60 | 0 |
| 196 | 60 | 0 |

I also repeated the selector checks.

| Class | Reproduced question |
|---|---|
| IM1 Lesson 6.3 | Skill 194, form 0 |
| IM2 Lesson 1.7, after a miss on 534 | Skill 194, form 0 |
| IM2 Lesson 9.2, during repair of 207 and 205 | Skill 196, form 5, second day |
| IM3 Lesson 6.1, after earlier IM1 work | Skill 196, form 5 |
| AP Lesson 3.1, after earlier IM1 work | Skill 196, form 5 |

Version 11 excludes earlier answers to the two defective skills. The used forms remain unavailable for another attempt.

**Decision — FIXED.**

## 4. Graph and objective review

### Complete graph

| Measure | Independent result |
|---|---:|
| Skills | 1,201 |
| Prerequisite links | 2,077 |
| Directed cycles | 0 |
| Skills without a reported objective | 308 |
| Reported objectives | 463 |

I compared the objective lists with the specified sources. I excluded the seven IM2 topic labels.

| Course | Required | Present |
|---|---:|---:|
| IM1 | 145 | 145 |
| IM2 | 123 | 123 |
| IM3 | 105 | 105 |
| AP Precalculus | 90 | 90 |

The differences in the IM1 and IM2 source text include punctuation and corrected spelling. The IM3 differences include Markdown formatting around \(i\) and \(e\).

I found no missing objective in these comparisons.

### Graph sample

I examined the skill description, direct prerequisites, lessons and objective assignments for 72 sampled skills. I also checked the corrected and preserved skills separately.

| Course group | Sampled skill IDs |
|---|---|
| IM1 | 7, 18, 29, 76, 102, 122, 129, 136, 164, 177, 195, 227, 230, 260, 287, 293, 322, 334, 343, 374, 403, 427, 448, 455, 472, 496, 1042 |
| IM2 | 516, 536, 558, 577, 599, 610, 643, 652, 665, 691, 723, 1058, 1095, 1195 |
| IM3 | 764, 767, 777, 780, 800, 803, 809, 818, 819, 826, 855, 872, 898, 998, 1004, 1011, 1017, 1104, 1160 |
| AP Precalculus | 902, 946, 949, 957, 973, 985, 1067, 1076, 1078, 1184, 1197 |
| Additional shared check | 950 |

Some skills occur in more than one course.

I gave preference to skills that did not appear in the previous review records.

### Selected link checks

- Skill 691 uses polynomial multiplication by a monomial. Its IM2 and IM3 assignments fit the work.
- Skill 764 uses quadratic graphing and boundary inclusion. Its questions test both.
- Skill 973 uses absolute value and average rate of change. The distance from the pole requires the absolute value of the signed radius.
- Skill 1017 uses continuous compounding and logarithmic equations. Both operations are necessary for its time calculations.
- Skill 950 now uses the graph end-behavior skill. Polynomial calculations are no longer required.

I found no additional blocking prerequisite or objective assignment defect in this graph sample.

The incorrect question instructions for skill 708 remain a separate blocking issue.

## 5. Question bank review

I selected two forms from each file from `b01.ts` through `b60.ts`. The main sample contains 120 different skills. I also checked changed questions and the earlier review findings.

The selection favored different seeds and skills that were absent from earlier reviews.

### Main sample

Each entry gives the skill ID and form number.

| Files | Skill/form |
|---|---|
| b01–b05 | 826/23, 809/25, 902/16, 1076/34, 973/34, 1078/50, 7/53, 1025/39, 29/28, 52/9 |
| b06–b10 | 129/9, 53/17, 177/46, 176/39, 577/27, 633/59, 643/10, 675/54, 691/47, 1092/0 |
| b11–b15 | 1095/56, 1099/24, 1104/0, 850/22, 898/0, 907/3, 957/54, 1111/51, 18/21, 305/52 |
| b16–b20 | 322/50, 347/45, 615/2, 569/40, 767/47, 708/55, 855/4, 866/21, 872/4, 876/32 |
| b21–b25 | 985/16, 979/34, 1042/56, 21/49, 76/15, 72/48, 102/18, 91/2, 122/39, 107/54 |
| b26–b30 | 136/18, 146/28, 164/36, 161/14, 195/13, 193/59, 227/59, 213/20, 230/20, 247/19 |
| b31–b35 | 260/51, 253/2, 287/1, 281/19, 293/44, 304/1, 334/32, 320/55, 343/36, 365/10 |
| b36–b40 | 374/14, 381/3, 403/38, 409/20, 427/27, 424/6, 448/55, 429/43, 455/45, 452/24 |
| b41–b45 | 472/45, 485/16, 496/34, 1200/42, 516/55, 517/2, 536/16, 537/23, 558/52, 550/55 |
| b46–b50 | 1058/12, 583/48, 599/40, 1155/32, 610/58, 612/12, 652/53, 651/46, 665/25, 661/57 |
| b51–b55 | 723/12, 719/45, 764/1, 1160/14, 777/32, 780/53, 803/35, 800/14, 819/28, 818/21 |
| b56–b60 | 946/18, 949/39, 1184/5, 1067/26, 1004/6, 998/24, 1011/56, 1017/38, 1197/39, 1195/26 |

### Selected independent calculations

| Skill/form | Calculation | Result |
|---|---|---|
| 826/23 | \(4x+8=2^4\) | \(x=2\), correct |
| 1078/50 | \(2u^2-19u+9=0\) | Roots \(1/2,9\). Angles \(7\pi/3,11\pi/3\), correct |
| 691/47 | \((m-11n)(4m+7n)\) | \(4m^2-37mn-77n^2\), correct |
| 1099/24 | \(5x^2+2x-1=0\) | \((-1\pm\sqrt6)/5\), correct |
| 850/22 | Cancel \(x+3\) | Hole at \((-3,-1/5)\), correct |
| 957/54 | Restrict the original domain to \(x\leq1\) | \(1-\sqrt{(x+1)/6}\), correct |
| 708/55 | Divide the zero equation by 2 | Correct graph rejected |
| 876/32 | \(2.576(3.1/\sqrt{99})\) | 0.80, correct |
| 979/34 | \(9(x+3)^2+25(y+2)^2=225\) | Width 10, height 6, correct |
| 427/27 | \((15+29)/2\) | 22 km, correct |
| 424/6 | \(x^2-2x-35=0\) | 7 is feasible. −5 is rejected, correct |
| 1155/32 | Slant height \(\sqrt{35^2+12^2}\) | 37 ft. Total area 10,080 ft², correct |
| 610/58 | \(99.5(5/11)^2\) | 20.6 in², correct |
| 803/35 | \(r^3=921/(4\pi)\) | 73.29 and 4.18 ft, correct |
| 818/21 | \(-12+36-108+324-972\) | −732, correct |
| 1017/38 | \(\ln(5500/2700)/0.056\) | 12.71 years, correct |

### Additional changed questions

| Skill/form | Independent result |
|---|---|
| 248/8 | Multiplication by −2 eliminates \(x\). The new equation is \(-12y=12\). |
| 276/6 | The transformed function is \(-5(8)^{x-4}-1\). |
| 281/11 | Daily compounding for 12 years gives 4,380 periods. |
| 308/8 | The interval from 45 through the interval containing 56 needs five intervals of width 2.5. |
| 325/10 | The differences from 25% are 5 and 35 percentage points. |
| 416/11 | Four planes give six distinct intersection lines under the stated conditions. |
| 426/6 | Segment addition gives \(31+4k+5=7k+9\). |
| 560/5 | The two geometric mean calculations give 9 and 6. |
| 707/2 | The arch meets the ground at −2 and 3. Its width is 5. |
| 944/14 | \((220+9\cdot25)/(25-4)=21.190476\ldots\). The key gives $21.19. |
| 1047/13 | One required side pair is given directly. Segment addition establishes the other pair. |

### Complete bank checks

I inspected all 65,520 available Daily Practice forms with mechanical checks.

| Check | Failures |
|---|---:|
| Missing numerical key or non-finite number | 0 |
| Choice key absent from available choices | 0 |
| Identical choice strings in one field | 0 |
| Key rejected by the Daily Practice checker | 0 |
| Key exceeds the answer count or length limit | 0 |
| Exact duplicate prompt, field labels and graph data | 0 |

These checks do not prove the mathematics of every form. They also cannot identify every equivalent problem written with different words.

### Does the question prove the skill?

The main concern in the sampled Daily Practice questions is skill 708. A correct graph can produce an unsuccessful result.

For the other inspected questions, the requested numerical features and conclusions generally fit the assigned skill.

A correct set of graph features supplies evidence about those features. It does not establish that the student drew the complete graph correctly.

The same limitation applies to proof plans and written explanations.

## 6. Mastery algorithm and student simulations

I examined the graph, state, selector, question identity, lesson evidence and Convex code.

I ran the application functions with simulated database records. I supplied the assigned lessons directly. I used all five lessons of IM3 Module 6 and all 15 lessons of AP Unit 3.

The two courses shared one student history.

### Strong student and student with large gaps

I permitted up to 12 questions per course per simulated day. Each course stopped this simulation when all its assigned objectives reached mastery.

| History | IM3 Module 6, 10 objectives | AP Unit 3, 20 objectives |
|---|---:|---:|
| Correct from the start | Day 12 | Day 22 |
| Six days of empty answers, then correct | Day 23 | Day 37 |

The first simulation used 408 distinct questions. The second used 720.

I found no repeated skill and form combination in either simulation.

These results describe the simulated students. They do not predict the time that a real class will need.

### Repeated “I do not know this yet”

An empty answer list produces an incorrect result for every required field.

The student with the initial six days of empty answers received the following work during the simulation.

| Question reason | Count |
|---|---:|
| Class | 354 |
| Prerequisite check | 78 |
| Repair | 126 |
| Return to class work | 67 |
| Review | 95 |

The student recovered after correct responses began.

I found no permanent scheduling dead end in this simulation.

### Late joiner

A student with no history began the assigned January work.

The selector could reach earlier prerequisite skills after a miss. The starting module did not prevent repair.

### Concurrent enrollment

The selector shared evidence and used questions between IM3 and AP Precalculus.

The January assignments remained available in both courses.

The shared history also explains why skill 708 blocks AP approval.

### Return after a break

After an extended break, the selector offered earlier review questions.

I also reproduced the specific 90-day return to skill 196, form 5. The corrected choice was available.

### Later-day requirement

I calculated an objective state with one required skill and 12 different correct answers on one school day.

| Evidence | State | Count |
|---|---|---:|
| 12 different correct answers on day one | Proficient | 12 |
| Same question answered again on day two | Proficient | 12 |
| A new correct answer on day two | Mastered | 13 |

The later-day rule works in this calculation.

The algorithm also requires evidence from each required skill. The AP single-skill rules require different question types where specified.

### Question exhaustion

I supplied used records for every form of skills 194 and 196.

The selector reported both skills as exhausted. It did not return another used form.

The application retains a teacher evidence path for exhausted skills.

### First-answer evidence

I checked `lib/mastery/lesson-evidence.ts` and the history builder in `convex/mastery.ts`.

The main safeguards remain:

- Earlier independent attempts take precedence over corrections.
- An answer with assistance does not establish independent evidence.
- A repeated question identity does not supply new evidence.
- A generator version change does not restore a used Daily Practice form.
- A multipart check does not automatically supply several results for the same objective.

The new lesson grading defects can invalidate the input to these safeguards. A correctly implemented mastery calculation cannot correct a false answer result.

## 7. Upgrade and saved work

### IM3 public exercise data

I compared the earlier definitions with the current definitions and the new previous-text file.

| Check | Result |
|---|---:|
| Guided and independent exercise definitions compared | 578 |
| Previous-text entries | 85 |
| Reconstructed public exercises that differed from the earlier exercise | 0 |

The IM3 previous-text mechanism passed this comparison.

The integrated IM1 and IM2 upgrade is a separate problem. See finding 1.

The saved-grade replay problem is also separate. See finding 8.

### Lesson answer checks

I passed the supplied incorrect-answer alternatives from 372 IM1 questions and 384 IM2 questions through the current checker.

None of those supplied incorrect alternatives received a correct result.

My independently constructed answers found the false acceptances in finding 2.

For IM2 Lesson 12.9, the expanded profit answer `9n-45` passed. The unexpanded expressions `9(n-5)` and `15n-(6n+45)` failed. This part of the form requirement works.

## 8. Student, parent and teacher reports

### Visible results

I inspected the student, parent and teacher page code and the shared result components.

I found no additional displayed grade, score or percentage of a student's answers in the inspected reporting paths.

Daily Practice uses the three permitted outcomes:

- Correct
- Partly correct
- Not correct yet

The number of questions answered today is an activity count. It is not a percentage correct.

The objective reports show mastery states, evidence counts and prerequisite information.

**Decision — DOES NOT BLOCK.**

### Activity interface

`app/api/activities/submissions/route.ts:362–374`

The activity submission response still contains `score` and `maxScore`.

`app/api/practice/daily/route.ts` checks the student identity, enrollment, question identity and answer limits. The Daily Practice mutation checks the selected form and version again before saving.

**Decision — DOES NOT BLOCK.**

The numerical activity fields remain a technical interface concern. I found no new evidence that a page presents them as a grade.

### Export and deletion

`convex/studentData.ts:31,76–105,144–153,174–225`

The student data table list includes `skill_answers`.

The export code preserves the answer records and their form information. The deletion code includes those records in its repeated deletion process.

The private export still retains numerical checking data.

**Decision — DOES NOT BLOCK.**

I reviewed the code paths. I did not export or delete a real student's data.

## 9. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has examined every prerequisite link | DOES NOT BLOCK | The graph is provisional. Teacher review can continue after release. |
| No real class has completed the practice | DOES NOT BLOCK | A monitored classroom trial can follow release. |
| The app cannot judge complete drawings or written justifications | DOES NOT BLOCK | A teacher must inspect those parts. The application can check the specified mathematical features. |
| Some IM1 and IM2 lesson questions supply no objective evidence | DOES NOT BLOCK | I counted 112 of 372 IM1 questions and 107 of 384 IM2 questions without a usable evidence skill. Daily Practice supplies another evidence path. |
| 308 skills prove no reported objective | DOES NOT BLOCK | These skills can support diagnosis and prerequisite repair. |
| Plain notation in some IM3 review quizzes | DOES NOT BLOCK | These quizzes do not establish mastery. |
| Numerical results in the activity interface and private export | DOES NOT BLOCK | The inspected pages use categorical results. |
| Complete history reads | DOES NOT BLOCK for the planned classes | The transaction size risk remains. Monitor it as histories increase. |

The absence of a classroom trial is not the reason for withholding approval.

## 10. Exact conditions for approval

### IM1 — NOT APPROVED

1. Repair the upgrade of Lesson 6.5.
2. Verify that an existing published exercise accepts a new submission after the upgrade.
3. Reject incorrect units and percentages in the integrated lesson checker.
4. Verify that incorrect units cannot supply dimensional analysis evidence.
5. Preserve the corrected compound inequality choices and version exclusions.

### IM2 — NOT APPROVED

1. Repair the upgrades of Lessons 8.2 and 12.9.
2. Reject incorrect measurement dimensions and units.
3. Correct the graphing instructions for skill 708.
4. Verify every available skill 708 form that requires a particular graph.
5. Repeat the Lesson 1.7 and Lesson 9.2 prerequisite simulations.
6. Preserve the corrected rhombus and congruence evidence.

### IM3 — NOT APPROVED

1. Correct skill 708 and repeat the earlier-course review simulation.
2. Prevent `52/3` from matching the mixed-number key in Lesson 4.6.
3. Enforce the specified coefficient, fraction, decimal and rounding requirements.
4. Prevent the polynomial checker from joining separate numeric tokens.
5. Preserve the distinction between \(A\) and \(a\) in Lesson 4.2.
6. Confirm that earlier saved Lesson 4.6 and 7.6 attempts retain their step progress.
7. Repeat the Module 6 simulation with earlier gaps.
8. Preserve all 105 objectives and the previous Change of Base and Lesson 7.1 corrections.

### AP Precalculus — NOT APPROVED

1. Correct skill 708 in the shared bank.
2. Repeat the earlier IM2 history that selects skill 708, form 11, during Unit 3.
3. Verify that the corrected question specifies the required graph unambiguously.
4. Repeat the concurrent IM3 and AP simulations with earlier gaps.
5. Preserve all 90 AP objectives, skills 890 and 909, zero evidence from check 968 and the 24 distinct attempts of check 776.

## Release decision

The compound inequality correction passes independent review.

The new lesson checker accepts several mathematically incorrect answers. The upgrade can also prevent submissions or omit earlier step progress. A shared graphing question rejects a valid solution and can reach the January classes.

**I would not release any of the four complete courses at revision `aa77fe102`.**
