IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Findings from review 8

| No. | Finding | Decision | Independent evidence | Severity |
|---|---|---|---|---|
| 1 | Skill 909 permits a second sinusoidal model | **FIXED** | All 12 temperature forms specify the least positive period. I calculated the answers for all 60 forms. The keys agree. | DOES NOT BLOCK |
| 2 | Skill 1047 repeats two proof corrections | **FIXED** | Forms 42 and 46 are excluded. I reproduced their equivalence to forms 10 and 14. The selector skipped both copies. Earlier answers to the excluded forms supplied no evidence. | DOES NOT BLOCK |
| 3 | Skill 955 repeats both compositions | **FIXED** | All 30 line-and-parabola pairs are different. I calculated both compositions for each pair. | DOES NOT BLOCK |
| 4 | Skill 568 gives the exact hypotenuse | **FIXED** | Form 8 asks for the approximation without supplying the exact length. The correct answer is 15.6 m. | DOES NOT BLOCK |
| 5 | Skill 431 requires unnecessary absolute value work | **FIXED** | Skill 433 is now its only direct prerequisite. | DOES NOT BLOCK |
| 6 | Reports do not explain the need for a later lesson | **FIXED** | The report identified IM1 Lesson 3.6 and IM3 Lesson 6.4. The messages disappeared when I assigned those lessons. | DOES NOT BLOCK |
| 7 | The activity interface and private export retain numerical results | **NOT FIXED** | Both still contain `score` and `maxScore`. | DOES NOT BLOCK |
| 8 | Complete histories can exceed a transaction limit | **NOT FIXED** | The mastery calculation still reads complete histories with `collect()`. | DOES NOT BLOCK for the planned classes |

### Earlier corrections that review 8 required the author to preserve

| Finding | Decision | Independent evidence | Severity |
|---|---|---|---|
| Incorrect rule about periodic functions, skill 890 | FIXED | All 60 forms specify a complete cycle. Form 5 has period 9, despite the intermediate peak. | DOES NOT BLOCK |
| Standard-form mastery without term order, skill 688 | FIXED | All 57 available forms check ordering. Forms 19 and 40 require three-term expressions in descending order. | DOES NOT BLOCK |
| Change of Base mastery from calculator values, skill 995 | FIXED | All 60 forms require a quotient, its components or an equivalent logarithmic expression. | DOES NOT BLOCK |
| Question heading supplies the proof postulate | FIXED | `DailyPractice.tsx:104` displays “Question” before submission. | DOES NOT BLOCK |
| Missing parallel-angle prerequisite for skill 1047 | FIXED | Skill 471 remains a direct prerequisite. | DOES NOT BLOCK |
| Incorrect use of approximate angles, skill 543 | FIXED | Form 1 identifies 23° as an approximation and asks for estimates. | DOES NOT BLOCK |
| Earlier generator versions supply invalid evidence | FIXED for the inspected changes | Version 10 excludes earlier temperature answers. The earlier method and proof filters remain active. | DOES NOT BLOCK |
| Daily Practice does not display partial success | FIXED | `DailyPractice.tsx:135` uses the shared three-result function. | DOES NOT BLOCK |
| Repeated binomial expansions | FIXED | Skill 1090 excludes forms 31, 51 and 59. Their expansions agree with the earlier finding. | DOES NOT BLOCK |
| Rectangle questions establish rhombus mastery | FIXED | Skills 1051 and 1146 supply no objective evidence. The rhombus objective requires skills 543 and 544. | DOES NOT BLOCK |
| Incorrect IM3 Lesson 7.1 simplification | FIXED | `curriculum/im3/lesson-7-1-revised.ts:239–243` gives \(x^2/(2y^3)\). | DOES NOT BLOCK |
| Repeated histogram | FIXED | Skill 358 excludes form 54. Form 0 remains available. | DOES NOT BLOCK |
| Objective coverage | FIXED | All 463 required objectives remain present. | DOES NOT BLOCK |
| AP checks 968 and 776 | FIXED | Check 968 supplied zero results. Check 776 supplied 24 distinct question identities. | DOES NOT BLOCK |

**Both blocking defects from review 8 are fixed.** I found a different wrong answer key. I reproduced it through the practice selector in all four courses.

I reviewed revision `abc099691` against `03e0999cd`. I used local source files, curriculum data and independent calculations. I ran application functions with student records in memory.

I did not change files, run the author's temporary simulations, install software, commit, push or contact outside services.

All application paths below are relative to `apps/math/`. Form numbers start at zero.

## 2. New findings

### 1. A correct compound inequality has no correct answer choice

**High — BLOCKS IM1, IM2, IM3 and AP Precalculus**

**Skills 194 and 196**  
**File** — `lib/practice/skill-questions/b15.ts:2326–2387`  
**Lesson** — IM1 6.3  
**Objective** — Solve compound linear inequalities

The generator calculates whether each boundary belongs to the solution.

The answer choices discard that information.

Some questions require the student to select a mathematically incorrect description of the solution set.

#### Example A — Skill 196, form 5

The question asks the student to solve

\[
3w+1\leq7w-19
\quad\text{or}\quad
7w+8\leq-6.
\]

The first inequality gives

\[
20\leq4w \implies w\geq5.
\]

The second gives

\[
7w\leq-14 \implies w\leq-2.
\]

The correct solution is

\[
\boxed{(-\infty,-2]\cup[5,\infty)}.
\]

Both boundary values are solutions.

The application requires this choice.

> Only the numbers below the smaller boundary and the numbers above the larger boundary

That describes

\[
(-\infty,-2)\cup(5,\infty).
\]

It excludes both correct boundary values.

None of the other five choices gives the correct solution.

The last field asks for the number of integer solutions from −10 through 10.

| Calculation | Integer count |
|---|---:|
| Correct solution, with both boundaries | 15 |
| Solution described by the required choice | 13 |
| Application key | 15 |

The two required answers contradict each other.

I submitted the application's four expected responses to `checkQuestion`. It returned four correct fields and no hint.

#### Example B — Skill 196, form 50

The question is

\[
1-3c>-11
\quad\text{or}\quad
9c-5\geq7c+11.
\]

The correct solution is

\[
c<4\quad\text{or}\quad c\geq8.
\]

The application again requires the choice that excludes both boundaries.

The correct integer count is 17. The required description gives 16.

This example has one included boundary. The defect also occurs when both boundaries are included.

#### Example C — Skill 194, form 0

The question is

\[
2x+4\geq-12
\quad\text{and}\quad
3x-7\geq7x+13.
\]

The correct solution is

\[
\boxed{-8\leq x\leq-5}.
\]

The four integer solutions are −8, −7, −6 and −5.

The required choice says:

> Only the numbers between the two boundaries

The choice does not establish that the endpoints belong to the solution. Under the strict interpretation, it excludes two of the four correct integers.

The application accepts this choice together with the count of four.

#### Extent

I independently evaluated the two inequalities in every available form of skills 194 and 196.

I checked each boundary and the values on either side of it. I also counted the integer solutions independently.

| Skill | Available forms | Two-boundary descriptions with an included endpoint | One-sided descriptions with an included endpoint |
|---|---:|---:|---:|
| 194 — intersections | 53 | 15 | 11 |
| 196 — unions | 54 | 16 | 9 |
| **Total** | **107** | **31** | **20** |

The integer counts agree with the mathematical inequalities.

The descriptions fail to represent all the boundary conditions.

The clearest incorrect choices occur in these 16 forms of skill 196.

`5, 7, 10, 12, 17, 25, 27, 30, 32, 35, 37, 45, 50, 52, 55, 57`

The corresponding 15 forms of skill 194 are:

`0, 7, 10, 12, 20, 22, 25, 27, 30, 40, 42, 45, 47, 50, 52`

Skill 190 uses similar descriptions for shaded regions. It separately asks about some endpoint marks. I found 12 available forms with the same wording risk. Include that generator in the correction.

#### Cause

`compoundPair` preserves the strict and non-strict inequality symbols.

`setNumber` examines three positions.

- A value below both boundaries.
- A value between the boundaries.
- A value above both boundaries.

It does not examine the boundaries themselves.

The fixed `SETS` array then supplies six descriptions. These descriptions cannot distinguish open, closed and half-open intervals.

The integer-count calculation uses `member` directly. It retains the endpoint information.

This explains the contradictory answers.

#### Effect on IM1

I assigned Lesson 6.3.

The actual selector gave skill 194, form 0, as the first class question.

After misses on skill 196, the selector reached form 5.

Both skills contribute to the reported objective. The other required skills are 190, 191, 192 and 197.

A student can receive credit for an incorrect solution description.

#### Effect on IM2

I assigned Lesson 1.7 and supplied an incorrect answer to skill 534.

The selector gave skill 194, form 0, as a prerequisite check.

I also assigned Lesson 9.2 and supplied incorrect answers during the repair of skill 207.

The selector gave skill 196, form 5, on the second simulated practice day.

This is a direct IM2 repair path.

#### Effect on IM3 and AP Precalculus

I first simulated IM1 Lesson 6.3 with the actual selector.

The student missed forms 0 and 1 of skill 196. The student then answered forms 2, 3 and 4 correctly.

I retained that history and advanced the date by 90 days.

I started each January course separately with that same earlier history.

| New course | First assigned lesson | Question number | Selected skill | Form | Reason |
|---|---|---:|---:|---:|---|
| IM3 | 6.1 | 2 | 196 | 5 | Review |
| AP Precalculus | 3.1 | 2 | 196 | 5 | Review |

This reproduces the wrong key in both January courses.

A student with an empty history does not necessarily receive this question. A student with earlier IM1 work can receive it immediately.

The shared history and earlier-course review rules operate as designed. They also make this defect relevant to all four complete courses.

#### Smallest correction

Keep the existing inequality generator and integer-count calculation.

Generate the solution choice from the actual boundary values and symbols.

For form 5 of skill 196, the correct option can be:

> \(w\leq-2\) or \(w\geq5\)

For form 0 of skill 194, the correct option can be:

> \(-8\leq x\leq-5\)

Use the existing mathematics to generate the distractors. Include distractors that change the endpoint conditions.

For every generated compound inequality:

1. Solve both inequalities independently.
2. Test both boundaries.
3. Test one value in each adjacent interval.
4. Compare those results with the selected description.
5. Verify that exactly one option is correct.
6. Verify that its integer count agrees with the last field.

Search all question generators for descriptions that use “between,” “below,” “above,” “left of” or “right of” without identifying included endpoints.

Review earlier evidence from the affected forms. Preserve the submitted answers and used seeds. Exclude results that required a false mathematical choice from mastery evidence.

---

### 2. Exponential end behavior requires polynomial work

**Low — DOES NOT BLOCK**

**Skills 950, 936 and 770**  
**File** — `curriculum/skill-links.json`  
**Lesson** — AP 2.3  
**Objective** — AP 2.3.A

Skill 950 requires skill 936. Skill 936 requires skill 770.

The student can therefore receive polynomial leading-term work after missing an exponential function question.

I reproduced the path by assigning AP Lesson 2.3 and missing skill 950. The selector gave skill 936 as a prerequisite check.

For example, skill 950, form 30, asks about

\[
g(x)=-9(5/4)^x,\qquad h(x)=3(3/2)^x.
\]

The student needs exponential growth, reflection, concavity and limit notation.

The student does not need to identify the leading term of a polynomial.

Skill 936, form 0, asks the student to identify the controlling term of

\[
6-3x-4x^7+2x^9.
\]

The common operation is writing limits. The prerequisite also requires a separate polynomial operation.

The extra work is limited. Both topics belong to the AP course. I would allow the class to proceed after the wrong-key correction.

**Smallest correction:** Use a narrower existing prerequisite for interpreting limit notation, if one exists. Otherwise, review the direct link from 936 to 950.

### 3. The activity interface and export retain numerical checking results

**Low — DOES NOT BLOCK**

**Files**

- `app/api/activities/submissions/route.ts:353–371`
- `components/student/PracticeSessionProvider.tsx:292–324`
- `convex/studentData.ts:16–94`

This earlier finding remains open.

The application uses numerical results internally. The activity submission route also returns them. The private export retains them.

I found no displayed course grade or aggregate percentage of correct answers in the inspected student, parent and teacher result paths.

**Smallest correction:** Return the permitted result description and necessary field feedback. Remove unnecessary numerical results from the user-facing export.

### 4. Large mastery histories still require complete reads

**Medium — DOES NOT BLOCK for the planned classes**

**Files**

- `convex/mastery.ts:148–249`
- `convex/studentData.ts:46–64`

The mastery calculation still reads the student's Daily Practice answers and several other histories in one operation.

The available question bank now contains 65,520 forms.

The January simulations remained far below a complete-bank history. Export and deletion have separate mechanisms for processing large sets of records.

I found no data loss in the simulated histories.

**Smallest correction:** Measure the read cost of actual student histories after release. Bound the reads before a student's accumulated history can exceed the transaction limit.

## 3. Independent verification of the two earlier blockers

### Skill 909 — Sinusoidal models

**FIXED — DOES NOT BLOCK**

**File** — `lib/practice/skill-questions/b02.ts:1356`

Form 3 now specifies a least positive period of 12 months.

The greatest temperature is 87°F at month 7. The least temperature is 35°F at month 1.

The amplitude and midline are

\[
a=\frac{87-35}{2}=26,\qquad
d=\frac{87+35}{2}=61.
\]

The required coefficient is

\[
b=\frac{2\pi}{12}=\frac{\pi}{6}.
\]

The model is

\[
T(t)=26\cos\left(\frac{\pi}{6}(t-7)\right)+61.
\]

At month 29,

\[
T(29)=74^\circ\mathrm F.
\]

The model from review 8 was

\[
U(t)=26\cos\left(\frac{\pi}{2}(t-3)\right)+61.
\]

It gives the stated extreme temperatures and repeats after 12 months. Its least positive period is four months.

The revised question excludes it.

| Check | Independent result |
|---|---:|
| Generated forms examined | 60 |
| Numerical model and prediction discrepancies | 0 |
| Temperature forms | 12 |
| Four-month alternatives rejected | 12 |
| Alternative predictions different from the intended prediction | 7 |
| Correct submissions without an error hint | 60 |
| Empty submissions with failure feedback | 60 |

My calculation found seven different alternative predictions. Review 8 reported six. This difference does not affect the correction.

I also checked the six revised AP repair questions in `lib/precalc/practice/periodic-recovery.ts`. The correct results are 4, 5, 3, 7, \((8,9)\) and \((14,3)\).

The AP Lesson 3.7 source and its Convex seed both specify the least positive period.

#### Existing evidence

I supplied all 60 forms to `studentResults` with different question versions.

| Version | Results accepted for skill 909 |
|---|---:|
| 2 | 48 |
| 9 | 48 |
| 10 | 60 |

The 12 earlier temperature answers supplied no evidence.

For AP 3.7.A, I supplied forms 0 through 11 across two days.

| History | Report |
|---|---|
| Version 9, all answers correct | 10 results. Not enough evidence |
| Version 10, correct periods | 12 results. Mastered |
| Version 10, incorrect periods on forms 3 and 8 | 12 results. Not yet proficient |

The IM3 Lesson 9.6 selector reached form 3 during review on simulated day 20.

The AP Lesson 3.7 selector reached form 3 on the first practice day and form 8 on the second.

The earlier failure is corrected in both courses.

### Skill 1047 — Equivalent proofs

**FIXED — DOES NOT BLOCK**

**Files**

- `lib/practice/skill-questions/b42.ts`
- `curriculum/repeated-questions.json`
- `convex/mastery.ts:79–88, 216–249`

I compared proof questions after replacing point names with consistent identifiers.

I compared the given information, conclusion, required corrected reason, missing statements and required postulate. I retained numerical applications when they formed part of the question.

The search examined 957 available questions containing proof instructions or a proof conclusion. I found no further identical normalized task in that search.

This comparison cannot establish that every mathematically equivalent proof has been found.

The two earlier pairs remain equivalent when generated directly.

| Original | Repeated form | Required correction | Current availability |
|---:|---:|---|---|
| 10 | 42 | Step 4. Reflexive Property. SAS. | 10 only |
| 14 | 46 | Step 3. Reflexive Property. SAS. | 14 only |

SAS means side-angle-side.

I then supplied repeated misses to the actual selector.

The selector used forms 0 through 31, then 38 and 54. It reported the skill as exhausted.

It never selected 42 or 46.

I also supplied histories containing all 60 generated proof forms.

| Question version | Accepted results |
|---|---:|
| 2 | 34 |
| 9 | 34 |
| 10 | 34 |

The available bank contains 34 independent forms of skill 1047.

The heading remains neutral before submission. Skill 471 remains a direct prerequisite.

## 4. Graph and objective review

### Objective coverage

I compared the report objectives with the supplied curriculum sources.

| Course | Required | Reported | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | Pass |
| IM2 | 123 | 123 | Pass |
| IM3 | 105 | 105 | Pass |
| AP Precalculus | 90 | 90 | Pass |
| **Total** | **463** | **463** | **Pass** |

The IM1 and IM2 comparison used the upstream objective CSV. I removed the seven IM2 topic labels. I checked the differences caused by spelling corrections.

The IM3 comparison used the 105 lesson goals in `measure/course-objectives.md`.

All 90 AP objective codes matched.

### Graph structure

| Check | Result |
|---|---:|
| Skills | 1,201 |
| Prerequisite links | 2,077 |
| Root skills | 62 |
| Skills without a reported objective | 308 |
| Cycles found | 0 |

The graph remains shared across the four courses.

I independently checked the availability of required skills at the first listed lesson of each objective.

| Course | Objectives that require a later lesson |
|---|---:|
| IM1 | 9 |
| IM2 | 11 |
| IM3 | 1 |
| AP Precalculus | 0 |

The new report message addresses this condition.

### Graph sample

I examined lesson assignments, objective assignments and direct prerequisites for 104 sampled skills. I also followed selected prerequisite paths through earlier courses.

| Course group | Sampled skill numbers |
|---|---|
| IM1 | 157, 492, 442, 208, 495, 158, 423, 186, 438, 196, 222, 171, 1045, 109, 1044, 214, 1190, 297, 481, 412, 382, 426, 294, 421, 317, 259 |
| IM2 | 696, 698, 1059, 634, 605, 1091, 660, 729, 1053, 1085, 630, 684, 588, 601, 683, 540, 647, 1147, 585, 518, 541, 662, 642, 701, 593, 589 |
| IM3 | 791, 843, 805, 1108, 794, 1008, 1071, 789, 1070, 779, 758, 774, 804, 904, 908, 1191, 813, 1171, 858, 816, 1106, 1174, 859, 1073, 1105, 1169 |
| AP Precalculus | 950, 778, 1179, 1178, 1075, 984, 1185, 264, 934, 1039, 844, 860, 927, 995, 1118, 948, 902, 781, 825, 983, 766, 928, 911, 1067, 1076, 936 |

Some skills belong to more than one course.

I gave preference to skills that were absent from the earlier review records.

The link from skill 936 to skill 950 needs teacher review. I found no additional blocking lesson or objective assignment error in this sample.

### Corrected skill 431

Form 0 gives \(A=(-7,1)\), a distance of 5 and an x-coordinate of −4 for point B.

\[
(-4+7)^2+(y-1)^2=25
\]

\[
(y-1)^2=16
\]

\[
y=-3\quad\text{or}\quad y=5.
\]

The key is correct. Skill 433 supplies the distance formula. Skill 21 is no longer required.

## 5. Question review

I used the 104 skills listed in Section 4 for the main mathematical sample. I selected different available form numbers. I also examined changed questions and earlier findings separately.

The sample includes all four courses and earlier prerequisite material.

### Selected independent calculations

| Skill / form | Independent calculation | Result |
|---|---|---|
| 157 / 41 | Original intercepts −18 and 6. Inverse intercepts 6 and −18. | Matches |
| 492 / 19 | Dodecagon angle 150°. Square angle 90°. Only the square tessellates alone. | Matches |
| 442 / 23 | Side lengths \(\sqrt{10},\sqrt{10},\sqrt{20}\). Perimeter 10.8. Area 5. | Matches |
| 208 / 15 | \([-2,3)\cup(11,16]\). Gap 8. | Matches |
| 186 / 33 | \(x\geq-7,\ y\leq-10\). | Matches |
| 196 / 50 | \(c<4\) or \(c\geq8\). | **Incorrect choice** |
| 1045 / 7 | Subtract the equations. \(x=-3,\ y=6\). | Matches |
| 1190 / 21 | \(6(x+1)=4(x+3)\). \(x=3\). Perimeter 24. | Matches |
| 382 / 21 | New mean 57, median 56 and mode 55. | Matches |
| 696 / 8 | \((5x-8)(y-7)\). | Matches |
| 1091 / 4 | \(4(7r+5s)(7r-5s)\). | Matches |
| 660 / 9 | Vertex \((6,8)\). Solutions 3 and 9. | Matches |
| 729 / 57 | Least domain values 0, 0 and 7. | Matches |
| 1053 / 26 | \(KN=12,\ KO=8,\ KM=18\). | Matches |
| 630 / 37 | \(P(B\mid A)=0.22/0.5=0.44\). Dependent. | Matches |
| 588 / 13 | Center \((-3,5)\). Radius 15. | Matches |
| 601 / 17 | Lateral area \(216\pi\). Total area \(360\pi\). | Matches |
| 1147 / 36 | \(DE=24(25/30)=20\). | Matches |
| 585 / 16 | Tangency distances 12 and 6. Five integer distances strictly between them. | Matches |
| 541 / 29 | \(x=13,\ KE=14,\ KM=28\). | Matches |
| 589 / 0 | Right triangle with legs 6 and 8. Inradius 2. Center \((-3,-3)\). | Matches |
| 791 / 52 | Two positive sign changes. One negative sign change. | Matches |
| 843 / 13 | \(f(7.9)=-37,\ f(7.99)=-397\). | Matches |
| 805 / 4 | Candidate 16 gives 8 and 0. No real solution. | Matches |
| 1108 / 36 | Cotangent period 30°. Intercept 15°. Intermediate value 0.2. | Matches |
| 794 / 45 | Difference \(-4x^2-4x-6\). Sum \(2x^2-6x-2\). | Matches |
| 1071 / 9 | \(3x-3=5x-17\). \(x=7\). Both arguments equal 18. | Matches |
| 789 / 28 | \(p(3)=-90\). The binomial is not a factor. | Matches |
| 779 / 0 | Quotient \(x^2+4x+3\). Remainder 0. | Matches |
| 804 / 47 | Squaring gives candidates −2 and 6. Only 6 is valid. | Matches |
| 1191 / 19 | Critical values −4, −2, 1 and 6. Solution \((-\infty,-4)\cup(-2,1)\cup(6,\infty)\). | Matches |
| 1106 / 29 | \((25y+4x)/(30x^2y)\). | Matches |
| 1174 / 13 | \(x=(8-(7/4)^3)/5\approx0.53\). | Matches |
| 1169 / 5 | \(3x(x^2+49)^2\). Roots 0 and \(\pm7i\), with multiplicities 1, 2 and 2. | Matches |
| 984 / 43 | Vector length 29. Unit vector \(\langle20/29,-21/29\rangle\). | Matches |
| 1185 / 33 | \(4x+9\geq4\). \(x\geq-1.25\). | Matches |
| 1039 / 32 | Determinants 3 and −6. Product determinant −18. | Matches |
| 844 / 0 | Hole \((2,-5/3)\). Vertical asymptote \(x=5\). | Matches |
| 995 / 2 | \(8\log(41)/\log(11)-4\approx8.389\). | Matches |
| 902 / 56 | First positive solution of \(4\csc(2x)-3=-11\) is \(7\pi/12\). | Matches |
| 781 / 13 | Coefficients −405 and −90. Six terms. | Matches |
| 983 / 38 | Tip distance \(\sqrt{128}\approx11.31\). Angle approximately 76°. | Matches |
| 911 / 37 | Principal angle \(\pi/3\). Second cosine \(20/29\). | Matches |
| 1067 / 26 | \(x=3+\log_6(17)\approx4.581\). | Matches |

### Changed composition questions

Skill 955, form 0, uses

\[
f(x)=4x-5,\qquad g(x)=x^2-2x+4.
\]

The two compositions are

\[
g(f(x))=16x^2-48x+39,
\]

\[
f(g(x))=4x^2-8x+11.
\]

Form 30 now uses

\[
g(x)=x^2-4x-3.
\]

The new compositions are

\[
f(g(x))=4x^2-16x-17,
\]

\[
g(f(x))=16x^2-56x+42.
\]

All requested coefficients agree with the keys.

I checked all 30 line-and-parabola pairs. I found no repeated pair.

### Changed special-triangle question

Skill 568, form 8, supplies two legs of 11 m.

\[
c=\sqrt{11^2+11^2}=11\sqrt2\approx15.6.
\]

The other answers are

\[
\sin45^\circ=\cos45^\circ=\frac{\sqrt2}{2},
\qquad \tan45^\circ=1.
\]

The revised label does not reveal the exact hypotenuse.

### Evidence of the stated skill

The compound inequality defect affects the evidence for skills 194 and 196. A student cannot demonstrate the correct full solution through the required choice in the affected questions.

For the other sampled questions, I found no additional blocking case where the accepted response established an unrelated objective.

The limitations on checking drawings and written proofs remain. These limitations require teacher judgment.

### Complete bank checks

I generated all 60 forms of each of the 1,201 skills.

| Check | Result |
|---|---:|
| Generated forms before exclusions | 72,060 |
| Available forms | 65,520 |
| Exact duplicate prompt, chart and field-label combinations | 0 |
| Choice fields with a missing keyed option | 0 |
| Choice fields with duplicate options | 0 |
| Stored keys rejected by their checker | 0 |
| Detected answer-count or answer-length violations | 0 |
| Differences between calculated and stored guess chances | 0 |

These checks establish internal consistency. They do not establish that every answer is mathematically correct.

Skill 196 demonstrates the difference. Its incorrect choice passes the internal checks.

## 6. Mastery algorithm and student simulations

**DOES NOT BLOCK for the scheduling algorithm itself**

I reviewed:

- `lib/mastery/graph.ts`
- `lib/mastery/state.ts`
- `lib/mastery/next.ts`
- `lib/mastery/questions.ts`
- `lib/mastery/lesson-evidence.ts`
- `convex/mastery.ts`
- `convex/dailyPractice.ts`

I ran the application scheduling and evidence functions with simulated database records. I supplied the assigned lesson lists directly.

The simulations used all five lessons of IM3 Module 6 and all 15 lessons of AP Unit 3. One student history served both courses.

### Strong student and student with large gaps

I allowed up to 12 questions per course per simulated day.

For the second student, I submitted empty responses during the first six days. The student then answered correctly.

| History | IM3 Module 6 | AP Unit 3 |
|---|---:|---:|
| Assigned objectives | 10 | 20 |
| Correct answers from the start | All mastered on day 12 | All mastered on day 21 |
| Six days of empty answers, then correct answers | All mastered on day 24 | All mastered on day 34 |

The strong student used 412 distinct questions before the break.

The student with early gaps used 762 distinct questions before the break.

No completed skill and form combination returned in either simulation.

These results describe the simulated histories. They do not predict classroom completion times.

### Repeated “I do not know this yet”

The checker returned an incorrect result for every required field when I submitted an empty answer list.

The six-day simulation used 81 prerequisite checks, 132 repair questions and 67 returns to class work before the student completed the assigned objectives.

The student could recover.

I found no permanent scheduling dead end in that simulation.

### Late joiner

A student with no earlier history could start the assigned January lessons.

After misses, the selector reached earlier skills. The starting unit did not prevent prerequisite repair.

### Concurrent enrollment

The same student could practice IM3 and AP Precalculus.

The daily question counts remained separate. The mastery history remained shared.

The shared history also explains why the incorrect earlier inequality question can reach the January classes.

### Return after a break

I advanced the date by 90 days. I supplied an incorrect first answer in each course and resumed correct practice.

| Earlier history | IM3 recovery | AP recovery |
|---|---:|---:|
| Strong student | 2 days | 2 days |
| Student with early gaps | 4 days | 3 days |

The complete simulations used 460 and 858 different skill and form combinations.

### Later-day requirement

I separately checked skills 688, 995 and 890.

| Evidence | Report |
|---|---|
| 11 correct answers | Not enough evidence |
| 12 correct answers on one school day | Proficient |
| One more correct answer on a later school day | Mastered |

The application requires at least 12 combined independent answers. It also requires evidence from each required skill.

A single-skill AP objective requires evidence from both question types.

### Question exhaustion

I supplied incorrect answers for every available form of selected required skills.

I then supplied correct paper evidence in the format the mastery calculation accepts.

| Course | Exhausted skills | Initial report | Further correct paper results | Final report |
|---|---|---|---:|---|
| IM1 | 503, 1047 | Difficulty | 27 | Mastered |
| IM2 | 688 | Difficulty | 27 | Mastered |
| IM3 | 995 | Difficulty | 27 | Mastered |
| AP Precalculus | 890 | Difficulty | 27 | Mastered |

The selector identified the exhausted skills.

The paper evidence allowed the student to recover. This can require considerable teacher work.

**DOES NOT BLOCK.** The inspected exhaustion cases have a recovery path.

### Lesson evidence

I passed the independent lesson questions and checkpoints through the evidence conversion functions.

| Course | Questions and checkpoints | Counted | Excluded |
|---|---:|---:|---:|
| IM1 | 465 | 312 | 153 |
| IM2 | 480 | 328 | 152 |
| **Total** | **945** | **640** | **305** |

The evidence conversion excludes incomplete work.

For the AP checks, I generated 24 attempts each for checks 776 and 968.

Check 776 supplied 24 distinct question identities. Check 968 supplied zero results.

## 7. Student, parent, teacher and data handling

### Visible results

**DOES NOT BLOCK**

The shared result function in `lib/practice/outcome.ts:1–5` returns the three permitted descriptions.

- Correct
- Partly correct
- Not correct yet

I inspected Daily Practice, lesson practice, student knowledge-state reporting, parent reporting and teacher reporting.

I found no remaining displayed course grade or aggregate percentage of correct answers in those paths.

Evidence counts and work-completion counts remain visible.

The numerical activity interface and export issue remains open.

### Daily Practice submission and question identity

**DOES NOT BLOCK**

`app/api/practice/daily/route.ts` checks the student account, enrollment, course, form and answer structure.

`convex/dailyPractice.ts:48–95` checks the current version and selected question before recording the submission.

The stored record includes:

- Student and course.
- Skill and form.
- Question version.
- Selection reason.
- Submitted answers.
- Field results.
- Submission time.

The form identifies the generator seed.

An identical retry can recover its earlier feedback. A conflicting submission cannot replace the completed answer.

The mastery history records the used form before it filters invalid earlier evidence. A corrected generator does not automatically make a used form available again.

### Export and deletion

**DOES NOT BLOCK on source inspection**

`convex/studentData.ts` includes Daily Practice answers, lesson submissions, earlier skill attempts and related records.

I verified the following protections in the source.

- Large exports support pagination.
- The export removes credential and secret fields.
- Deletion requires the matching username.
- Deletion checks account and organization consistency.
- Deletion removes roster-import references.
- Large deletions support repeated calls.
- Paper evidence uses the Daily Practice answer table.

I did not execute a live deletion or export. I did not inspect production records or deployment status.

## 8. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has examined every link | DOES NOT BLOCK | Continue the teacher review after release. Correct confirmed errors. |
| No real class has used Daily Practice | DOES NOT BLOCK | A monitored first classroom use is reasonable after the blocking correction. |
| The app cannot judge drawings and written justifications | DOES NOT BLOCK | Teachers must assess these parts. The automatic fields must still establish the checked mathematics. |
| Some IM1 and IM2 questions provide only partial evidence | DOES NOT BLOCK | I confirmed 305 exclusions from 945 questions and checkpoints. Daily Practice can provide further evidence. |
| 308 skills prove no reported objective | DOES NOT BLOCK | These skills can support diagnosis, prerequisite checks and repair. |
| Some IM3 review quizzes use plain mathematical notation | DOES NOT BLOCK | These quizzes do not establish mastery. |

The absence of classroom trials is not the reason for withholding approval.

## 9. Exact conditions for approval

### IM1 — NOT APPROVED

1. Correct the solution descriptions in skills 194 and 196.
2. Check the related shaded-region descriptions in skill 190.
3. Verify every available compound inequality against its boundary values and integer count.
4. Prevent earlier answers that required an incorrect choice from supplying mastery evidence.
5. Preserve all used exercise seeds.
6. Preserve the 145 objectives, corrected proof exclusions and neutral question heading.

### IM2 — NOT APPROVED

1. Complete the shared compound inequality correction.
2. Repeat the Lesson 1.7 prerequisite path from skill 534 to skill 194.
3. Repeat the Lesson 9.2 repair path from skill 207 to skill 196.
4. Verify that both paths give mathematically correct choices.
5. Preserve the 123 objectives, standard-form correction and rhombus evidence correction.

### IM3 — NOT APPROVED

1. Complete the shared compound inequality correction.
2. Repeat the Lesson 6.1 simulation with the earlier IM1 history that selected skill 196, form 5.
3. Verify that the review question has a correct solution choice and a consistent integer count.
4. Preserve the 105 objectives, Change of Base correction, Lesson 7.1 correction and corrected skill 909.

### AP Precalculus — NOT APPROVED

1. Complete the shared compound inequality correction.
2. Repeat the Lesson 3.1 simulation with the earlier IM1 history that selected skill 196, form 5.
3. Repeat the complete Unit 3 simulation with earlier gaps and concurrent IM3 enrollment.
4. Preserve the 90 objectives, corrected skills 890 and 909, zero evidence from check 968 and the 24 distinct attempts of check 776.

**Release decision**

The author corrected both blockers from review 8.

The new compound inequality defect is a wrong mathematical key. It can reach every course through the shared practice system. I reproduced that behavior with the application selector.

I would withhold approval of all four complete courses until this correction passes independent verification.