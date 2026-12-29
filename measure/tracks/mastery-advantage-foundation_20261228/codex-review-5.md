IM1: NOT APPROVED  
IM2: NOT APPROVED  
IM3: NOT APPROVED  
AP Precalculus: NOT APPROVED

## 1. Earlier findings

I reviewed commit `ac0cf9c7b`. I compared the current code and data with the earlier findings and the graph at `cb600501b`.

**The review scheduling defect is fixed. The question repetition defect remains. I also found an incorrect answer key and unsupported AP mastery credit.**

All file paths below are relative to `apps/math/`, unless stated otherwise. Skill numbers identify entries in `curriculum/skill-links.json`. Form numbers start at zero.

| Review 4 | Earlier finding | Decision | Independent evidence | Severity |
|---|---|---|---|---|
| A | A missed review can stop further practice | **FIXED** | I tested all 976 objective and skill pairs. Each missed skill became available again after one correct return. | DOES NOT BLOCK |
| B | Earlier IM3 answers establish different skills | **FIXED** | All three forms of 359 and 360 give no credit. All three forms of 810 now record 262, which covers exponential asymptotes. | DOES NOT BLOCK |
| C | AP checks establish skills that they do not test | **PARTLY FIXED** | 923 no longer records 1024. Check 930 no longer records 1035. Check 968 can still establish matrix mastery without a matrix calculation that the app verifies. | **BLOCKS** |
| D | The AP query discards attempts 13–24 of 776 | **FIXED** | I generated the 24 attempts. The history calculation retained 24 distinct results for 790. | DOES NOT BLOCK |
| E | Daily Practice repeats completed mathematics | **PARTLY FIXED** | The exclusion list removes all seven named examples. Other available forms repeat the same exercises in all four courses. | **BLOCKS** |
| F | Independent lesson answers establish too much | **FIXED for the reported examples** | IM1 13.3 question 1 now records 1083. IM1 14.6 questions 3 and 4 give no credit. They can no longer establish proof skill 511. | DOES NOT BLOCK |
| G | Prerequisite paths misdirect students | **PARTLY FIXED** | The named trigonometry and rotation paths changed. Two new prerequisite paths still send students to unnecessary work. | See finding 5 |

### Review 3 findings that remained open in review 4

| Review 3 | Finding | Decision | Evidence |
|---:|---|---|---|
| 2 | Incorrect AP check credit | **PARTLY FIXED** | Check 940 gives no credit in all 12 attempts. Check 968 remains a problem. |
| 4 | Completed exercises return | **PARTLY FIXED** | The named repetitions are excluded. Skills 36, 1029, 818 and 1021 have additional repetitions. |
| 6 | History limits remove evidence | **FIXED for the reported failures** | The general history query has no earlier answer-count cutoff. Check 776 retains all 24 distinct attempts. |
| 7 | Teacher review counts and practice disagree | **FIXED** | The teacher report and practice selection use `dueReviews`. The repair calculation now supplies the second correct answer. |
| 9 | Incorrect prerequisites | **PARTLY FIXED** | Skills 1062, 1158 and 1192 have the new angle paths. Skill 1120 no longer requires 891. See finding 5. |
| 10 | Lesson answers establish too much | **FIXED for the reported lesson examples** | I checked the earlier IM1 and IM2 examples and the two additional IM1 examples from review 4. |
| 11 | Earlier questions retain identities with different meanings | **FIXED for the reported failures** | The old IM3 practice results pass through the new mapping. The stored answers remain unchanged. |

I did not find evidence that the corrections reintroduced the earlier addition and subtraction error. IM2 11.1 questions 3 and 4 record 686 and 1088 separately.

## 2. Findings that block approval

### 1. AP check 968 can establish matrix mastery without verified matrix work

**High — BLOCKS AP Precalculus**

**Files and skills**

- `lib/precalc/practice/matrices-transfer.ts:223–270`
- `curriculum/precalc/check-part-skills.json:183–187`
- `lib/mastery/lesson-evidence.ts:144–168`
- Skills 993 and 1121
- AP objective 4.14.B

**What happens**

A student can receive `mastered` for applying matrix models to predict future and past states.

The student can obtain this result through a scalar calculation. The app does not require the student to construct, read, multiply or invert a matrix.

**Evidence**

The first question has two tanks with 160 liters in total. Each tank transfers one quarter of its water to the other tank.

Let \(A\) be the volume in the first tank.

The complete calculation is

\[
A_{\text{next}}
=\frac34A+\frac14(160-A)
=\frac12A+40.
\]

The inverse calculation is

\[
A_{\text{previous}}=2(A-40).
\]

For attempt 1, the student starts with 16 liters.

- After one minute, the volume is 48 liters.
- After two minutes, the volume is 64 liters.
- The separate reading of 70 liters gives an earlier volume of 40 liters.
- The total stays at 160 liters.

The remaining answers are `No` and `More than one`.

These answers agree with the key.

The feedback itself teaches the scalar calculation.

I generated all 12 attempts. Each uses the same transfer rule. Each attempt supplies one result for 993 and one for 1121.

I supplied six correct attempts on six school days to the actual history and objective report functions.

| Report | Actual result |
|---|---|
| AP 4.14.B | **Mastered, 12 results** |
| Daily Practice matrix questions answered | 0 |
| Matrix entries supplied | 0 |
| Inverse matrix entries supplied | 0 |

The Daily Practice question for 993 requires the determinant, entries of the inverse and a recovered state. Check 968 bypasses these requirements.

**Smallest correction**

Remove the mastery assignments for both groups of check 968. Keep the question as practice.

Alternatively, require and check the transition matrix and the relevant inverse calculation before assigning the two skills.

**Search for similar failures**

For every AP check that supplies more than one skill, isolate each group of answers. Compare the required operation with the corresponding Daily Practice skill. Check whether a simpler operation can produce every required answer.

---

### 2. IM2 rejects a mathematically correct answer

**High — BLOCKS IM2**

**Files and skill**

- `lib/practice/skill-questions/b09.ts:1838–1871`
- `lib/practice/check-fields.ts:12–19`
- Skill 670
- IM2 10.2, *Use the power of a quotient property*

**What happens**

A student gives a correct equivalent fraction. The app marks two parts incorrect. It records an unsuccessful skill result.

**Evidence**

Form 7 asks for positive \(c\) and \(d\) such that

\[
\left(\frac{ca^m}{db^k}\right)^2
=\frac{9a^{10}}{64b^2}.
\]

The stored answer is

\[
c=3,\quad d=8,\quad m=5,\quad k=1.
\]

The following answer is also correct.

\[
c=6,\quad d=16,\quad m=5,\quad k=1.
\]

In fact,

\[
\left(\frac{6a^5}{16b}\right)^2
=\frac{36a^{10}}{256b^2}
=\frac{9a^{10}}{64b^2}.
\]

I submitted `6, 16, 5, 1` to `checkQuestion`.

The result was

```text
[false, false, true, true]
```

The prompt requires positive numbers. It does not require relatively prime integers.

I found **15 available forms** with this defect.

```text
3, 7, 11, 15, 19, 23, 27, 31, 35, 39,
43, 47, 51, 55, 59
```

**Smallest correction**

Change the prompt to require positive integers \(c\) and \(d\) with no common factor greater than 1.

The existing keys then give the unique required pair.

**Search for similar failures**

Find questions that ask students to recover separate coefficients from a ratio. Multiply both submitted coefficients by the same positive integer. Check whether the changed answer still satisfies all stated conditions.

Apply the same test to equations that permit a common scale factor.

---

### 3. Daily Practice still repeats completed exercises

**High — BLOCKS all four courses**

**Files**

- `curriculum/repeated-questions.json`
- `lib/mastery/questions.ts:12–20`
- `convex/mastery.ts:206–219`
- `lib/mastery/state.ts:39–51`
- `lib/practice/skill-questions/types.ts:20–34`

The current exclusion list removes 2,430 forms. That correction is useful.

The remaining bank still contains equivalent exercises. The app treats them as different evidence because their form numbers differ.

#### IM1 and IM2 — skill 36

`lib/practice/skill-questions/b05.ts:1290`

Forms 2 and 44 show the same graph.

| Property | Form 2 | Form 44 |
|---|---|---|
| Subject | Sea bird | Dolphin |
| First point | (0, 4) | (0, 4) |
| Second point | (4, −4) | (4, −4) |
| Third point | (10, 2) | (10, 2) |
| Initial elevation | 4 | 4 |
| First zero | 2 | 2 |
| Second zero | 8 | 8 |
| Time below zero | 6 | 6 |

The graph, questions and answers are identical. Only the animal changes.

I found six such pairs.

```text
2/44, 5/47, 8/50, 11/53, 14/56, 17/59
```

Skill 36 supplies evidence for both courses.

- IM1 3.4, *Find both axis intercepts*
- IM2 8.2, *Identify intercepts of graphs of functions*

I supplied a history through form 43. The actual selector subsequently issued form 44 in both courses.

#### IM1 — skill 1029

Forms 0 and 30 ask the student to graph these equations from their intercepts.

\[
5x-4y=20
\]

\[
-5x+4y=-20
\]

The second equation is the first equation multiplied by −1.

Both require the intercepts \((4,0)\) and \((0,-5)\). Both require the answer `It rises`.

The bank contains 20 pairs with identical answer sets. Form 0 and form 30 are a confirmed repetition of the same line.

#### IM2 — skill 1149

Forms 34 and 46 give a height of 18 meters and an elevation angle of 21°.

One question uses a cliff and a swimmer. The other uses a building and a sensor.

Both require

\[
d=\frac{18}{\tan21^\circ},\qquad
s=\frac{18}{\sin21^\circ}.
\]

The objects change. The triangle and the requested calculations stay the same.

#### IM3 — skill 818

`lib/practice/skill-questions/b55.ts:370`

Forms 3 and 4 occur consecutively.

Form 3 gives a weekly reading problem. Form 4 gives summation notation.

Both ask for

\[
\sum_{k=3}^{7}2(2)^{k-1}.
\]

Both require the same three answers.

| Field | Answer |
|---|---:|
| First term | 8 |
| Number of terms | 5 |
| Sum | 248 |

The terms are \(8,16,32,64,128\). Their sum is 248.

I reproduced the repetition through the normal selector. After two initial misses on skill 818, the student received forms 0, 1, 2, 3 and 4.

I also supplied a controlled history for objective 5g.

| Evidence | Report |
|---|---|
| Four results for 815, three for 817 and four for 818 | Not enough evidence, 11 results |
| Add the repeated exercise in 818 form 4 | **Mastered, 12 results** |

The repeated calculation can supply the final result for mastery.

#### IM3 — skill 768

Forms 2 and 30 use the same system.

Form 2 gives

\[
x^2-9x=y-29,\qquad -4x+y=7.
\]

Form 30 gives

\[
y=x^2-9x+29,\qquad y=4x+7.
\]

Both reduce to

\[
x^2-13x+22=0.
\]

Both solutions are \((2,15)\) and \((11,51)\).

The rearrangement changes the initial presentation. The system and the requested ordered pairs are unchanged.

#### AP Precalculus — skill 1021

Forms 0, 18, 36 and 54 give the same equation in different arrangements.

\[
\begin{aligned}
2\sin^2\theta-3\sin\theta+1&=0\\
2\sin^2\theta-3\sin\theta&=-1\\
2\sin^2\theta+1&=3\sin\theta\\
2\sin^2\theta&=3\sin\theta-1.
\end{aligned}
\]

All four questions use \(0\leq\theta<2\pi\).

All four explicitly require the substitution \(u=\sin\theta\) and factoring.

\[
(2u-1)(u-1)=0.
\]

The required roots are \(1/2\) and 1. The required angles are

\[
\frac{\pi}{6},\quad \frac{\pi}{2},\quad \frac{5\pi}{6}.
\]

I supplied a history through form 17. The selector subsequently issued form 18.

This affects AP objective 3.10.A.

**Smallest correction**

Exclude the later equivalent forms. Replace them with different numerical problems where necessary.

Preserve earlier form identities. Do not renumber questions that students have answered.

**Search for similar failures**

Compare the mathematical data of each problem before comparing its wording.

| Question type | Compare |
|---|---|
| Graph reading | Coordinates, curves, scales and requested features |
| Linear equations | Coefficients after moving all terms to one side and removing a common factor |
| Systems | The normalized equations and requested solutions |
| Series | First term, ratio, lower index and upper index |
| Trigonometric equations | Function, polynomial coefficients, interval and requested roots |
| Right triangles | Given lengths, angles and requested lengths |
| Context problems | Numerical data and operations after removing names and objects |

I found 68 skills with candidate pairs when I compared numerical inputs, charts and answer values. Some candidates were different problems with the same answers. They require mathematical inspection.

Do not exclude a question only because its answer matches another answer.

---

### 4. Five IM2 report objectives have no corresponding entry in the supplied objective list

**High — BLOCKS IM2 reporting**

**Files**

- `curriculum/skill-links.json`
- `lib/mastery/graph.ts:61–83`
- `measure/tracks/graph-node-practice-program_20260907/hs-objective-coverage.csv`

The earlier reviews accepted the count of 128 IM2 objectives. My comparison of the names does not support that conclusion.

The source file contains 130 IM2 rows. Its review decision column identifies **seven** rows as topic labels.

| Source ID | Topic label |
|---|---|
| IM2-M01-L01 | Perpendicular Bisectors |
| IM2-M01-L02 | Angle Bisectors |
| IM2-M01-L03 | Medians and Altitudes of Triangles |
| IM2-M01-L04 | Inequalities in One Triangle |
| IM2-M01-L05 | Indirect Proof |
| IM2-M01-L06 | The Triangle Inequality |
| IM2-M01-L07 | Inequalities in Two Triangles |

I compared the remaining names. I allowed for punctuation and obvious spelling corrections.

The application reports these five additional objectives.

| Skill | Lesson | Additional report objective |
|---:|---|---|
| 28 | 8.1 | Test whether a relation is a function |
| 1028 | 8.2 | Test for line symmetry |
| 31 | 8.3 | Use function notation |
| 673 | 10.4 and 10.5 | Write expressions with rational exponents |
| 1087 | 10.5 | Perform operations with radical expressions |

These are useful skills. I found no matching IM2 objective entries in the specified source list.

The arithmetic explains the apparent agreement.

\[
130-7+5=128.
\]

A matching total does not establish matching objectives.

**Effect**

A teacher can receive mastery reports for objectives that the specified source list does not contain.

The teacher's instruction about two topic labels also conflicts with the review decisions in the source file. I cannot resolve that conflict by assuming which five entries the teacher intended.

**Smallest correction**

Reconcile the seven source labels and the five additional report objectives with the teacher's authoritative list.

Keep useful skills in Daily Practice. Remove unsupported report assignments unless the teacher confirms those objectives.

Compare every IM2 report name with its source entry. Do not use the total alone as the acceptance test.

## 3. Other findings

### 5. Two new prerequisite paths require more work than the target needs

**Medium — DOES NOT BLOCK on the evidence reviewed**

**Skills 1194, 732, 1197 and 288**

#### Skill 1194

The new skill correctly asks students to find all angles for a given exact trigonometric value.

Form 0 gives

\[
\sin\theta=-\frac12.
\]

The reference angle is 30°. The quadrants are III and IV. The solutions are 210° and 330°.

The graph requires 732. That skill asks students to use a Pythagorean identity to calculate a missing trigonometric value.

The target does not require that calculation.

I simulated a miss on 1194 after correct answers on 567 and 568. The selector requested 732.

Recognizing signs in quadrants is relevant. Calculating a missing radical with a Pythagorean identity is additional work.

#### Skill 1197

The new skill asks students to recover a common ratio from an odd power.

Form 0 gives

\[
a_1=1,\qquad a_4=-8.
\]

Therefore,

\[
r^3=-8,\qquad r=-2,\qquad a_5=16.
\]

The graph requires 288. Its question asks the student to recover the initial term from two nonconsecutive terms. It includes an even-power example and a positive-ratio restriction.

The student does not need to recover the initial term to solve 1197.

I simulated a miss on 1197. The selector requested 288.

**Judgment**

Both paths can supply related mathematical practice. I did not establish that either path prevents progress. I would correct both links during graph refinement.

**Smallest correction**

Use the existing skill that supplies the necessary operation. Remove the additional prerequisite when the target does not require that operation.

Search all new links by solving the target with the information already supplied in its question.

### 6. Some objectives cannot finish until a later lesson opens

**Low — DOES NOT BLOCK**

**Files**

- `lib/mastery/graph.ts:49–83`
- `convex/mastery.ts:140–205`

I assigned one lesson at a time and supplied correct answers.

| Assigned lesson | Objective | Observed result |
|---|---|---|
| IM1 3.4 | Use graphs to solve equations | 12 results, not enough evidence |
| IM2 11.3 | Multiply binomials | 12 results, not enough evidence |
| IM2 11.3 | Multiply polynomials | 12 results, not enough evidence |
| IM3 6.2 | 6c | 14 results, not enough evidence |

These objectives include skills from later lessons.

For example, IM3 6c requires 1016 and 1187 from Lesson 6.4. The selector correctly limits the class to the material taught so far.

The report can confuse a student who has completed all available work.

**Smallest correction**

Show the later lesson that supplies the remaining evidence. Keep the existing evidence requirement.

### 7. Numerical checking data remains in the activity interface and private export

**Medium — DOES NOT BLOCK**

**Files**

- `app/api/activities/submissions/route.ts:352–371`
- `app/api/practice/daily/route.ts`
- `lib/practice/outcome.ts`
- `convex/studentData.ts:70–125`

The activity submission interface still returns `score` and `maxScore`.

The private account export also retains numerical assessment fields.

The reviewed student, parent and teacher displays use the permitted result descriptions.

- Correct
- Partly correct
- Not correct yet

I inspected the student lesson and prerequisite pages, parent portal, teacher student report, checkpoint history, AP teacher course controls and competency rating controls.

The AP teacher rating control stores a number. Its displayed choices use the permitted descriptions.

The Daily Practice route returns individual answer checks and feedback. I found no individual numerical grade in the reviewed displays.

**Smallest correction**

Return the result description directly from activity interfaces that do not need numerical checking data.

Keep the private export complete.

### 8. Full history reads still have a transaction capacity limit

**Medium — DOES NOT BLOCK for the planned classes**

**Files**

- `convex/mastery.ts:48–90`
- `convex/studentData.ts:11–14`

The mastery calculation collects the student's complete Daily Practice history and other relevant evidence.

This preserves earlier evidence. It also makes the calculation depend on the total size of that history.

The repository documents a transaction read limit of 32,000 rows. A sufficiently large history can exceed the available transaction capacity.

I did not reproduce a capacity failure in a deployed database.

**Smallest correction**

Measure transaction usage during the first release. Correct the history access pattern before students approach the limit. Preserve older evidence.

## 4. Independent verification

### Objective coverage

I compared the application graph with the supplied source files.

| Course | Source entries | Report objectives | Result |
|---|---:|---:|---|
| IM1 | 145 | 145 | All names matched after removing final punctuation |
| IM2 | 130 | 128 | Five additional report objectives require reconciliation |
| IM3 | 105 | 105 | All codes present |
| AP Precalculus | 90 | 90 | All codes present |

The IM1 Module 7 report now includes the parallel and perpendicular line objective.

### Graph

The current graph contains the following.

| Measure | Result |
|---|---:|
| Skills | 1,200 |
| Prerequisite links | 2,066 |
| Directed cycles | 0 |
| Skills without a report objective | 291 |
| Available Daily Practice forms | 69,570 |
| Minimum available forms for one skill | 24 |

I compared the current incoming prerequisite lists with the graph at `cb600501b`.

I inspected more than 80 skills with changed or new links across the four courses. The sample includes all six new skills.

| Area | Sample skill IDs |
|---|---|
| IM1 | 9, 48, 53, 80, 110, 115, 123, 221, 239, 255, 504 |
| IM2 | 530, 574, 579, 624, 646, 655, 693, 711, 718, 736, 1062, 1158, 1192 |
| IM3 | 769, 772, 773, 790, 795, 796, 799, 810, 841, 842, 856, 861, 887, 914, 995, 1016, 1173, 1177, 1188 |
| AP Precalculus | 929, 935, 937, 939, 943, 946, 947, 952, 958, 961, 967, 968, 972, 974, 978, 979, 986, 987, 1033, 1037, 1038, 1065, 1067, 1076, 1111, 1116, 1120, 1180, 1181, 1182 |
| New skills | 1194–1199 |

The graph contains two methods for 234 that occur in later lessons. Both belong to an alternative-method group. Skill 225 supplies an earlier method. I accept this arrangement.

The earlier 1120 problem is fixed. The rotation questions supply sine and cosine. The graph now requires matrix work through 990.

### Question bank

I generated and checked all **69,570 available forms** through the application checker.

The checker accepted its own stored answers for every available form. This establishes internal compatibility. It does not establish mathematical correctness.

I separately examined and calculated answers for a sample of more than 100 skills with different forms.

The mathematical sample included the following skills.

```text
0, 2, 7, 8, 14, 17, 19, 21, 23, 29, 30, 36,
48, 49, 53, 55, 91, 115, 151, 159, 221, 225,
239, 247, 303, 420, 436, 499, 560, 574, 579, 598,
624, 650, 664, 666, 667, 670, 679, 682, 690, 691,
693, 711, 715, 718, 720, 726, 736, 743, 756, 768,
769, 772, 773, 781, 783, 790, 793, 795, 799, 801,
808, 810, 814, 818, 826, 829, 835, 836, 841, 842,
856, 861, 887, 914, 929, 937, 946, 952, 958, 961,
967, 974, 978, 979, 995, 1016, 1021, 1022, 1026,
1029, 1050, 1062, 1088, 1089, 1090, 1120, 1128,
1129, 1154, 1158, 1160, 1161, 1166, 1170, 1181,
1184, 1192, 1194, 1195, 1196, 1197, 1198, 1199
```

Some independent calculations follow.

| Skill | Calculation | Result |
|---:|---|---|
| 21 | \(\lvert2x+13\rvert=5\) | −9 and −4. Correct. |
| 574 | \(c^2=20^2+12^2-480\cos56^\circ\) | \(c\approx16.6\). Correct. |
| 624 | Two independent events with probability \(4/9\) | \(16/81\). Correct. |
| 670 | \(6/16=3/8\) | Valid answer rejected. |
| 691 | \((2x-11)(4x+7)\) | \(8x^2-30x-77\). Correct. |
| 715 | \(2x^2+x-6=0\) | −2 and 1.5. Correct. |
| 718 | \(3x^2+5x=-1\) | \((-5\pm\sqrt{13})/6\). Correct. |
| 756 | \((7+i)/(2+i)\) | \(3-i\). Correct. |
| 790 | Zeros \(3,5-2i,5+2i\) | \(x^3-13x^2+59x-87\). Correct. |
| 818 | \(8+16+32+64+128\) | 248. Correct, repeated. |
| 826 | \(4\log_9(2x+1)+4=12\) | \(x=40\). Correct. |
| 841 | Add the two rational expressions in form 0 | \(7/[(x-1)(x+6)]\). Correct after cancellation. |
| 952 | \(64(1/2)^x-1\) | Outputs 63, 31, 15, 7, 3. Correct. |
| 961 | \(\log_{1/2}(2x+5)\leq1\) | \(x\geq-2.25\). Correct. |
| 979 | \(4(x-2)^2+9(y+1)^2=36\) | Center \((2,-1)\). Rightmost \(x=5\). Lowest \(y=-3\). Correct. |
| 1016 | \(\ln(7x)/6+3=5\) | \(x=e^{12}/7\approx23250.6845\). Correct. |
| 1158 | \(2\cos^2\theta+\cos\theta-1=0\) | 60°, 180°, 300°. Correct. |
| 1192 | \(2\sin^2\theta=-\sin\theta\) on \([-180°,180°)\) | −180°, −150°, −30°, 0°. Correct. |

#### Six new skills

| Skill | Independent check | Result |
|---:|---|---|
| 1194 | \(\cos\theta=-1/2\) on \([-180°,180°)\) | −120°, 120°. Correct. |
| 1195 | \(\sin\theta=-1\) on \([-270°,90°)\) | −90°. Correct. |
| 1196 | \(\log_{1/3}(9)\) and \((1/3)^{-1}\) | −2 and 3. Correct. |
| 1197 | \(a_1=1,\ a_4=64\) | \(r=4,\ a_5=256\). Correct. |
| 1198 | \(xw-5x=8-7w\) | \(w=(5x+8)/(x+7)\), with \(x\ne-7\). Correct. |
| 1199 | Boat travels 6 km against a current and 5 km with it | \(6/(x-1)+5/(x+1)=3\). Correct. |

I independently enumerated the integer-degree solutions for all 98 available forms of 1194 and 1195. Every angle list matched the key.

### AP checks

I generated the scheduled attempts for all 112 checks. I also generated attempts 13–24 for 776.

| Check | Current result |
|---:|---|
| 776 | 24 distinct results for 790 |
| 916 | Eight credited attempts |
| 918 | Eight credited attempts |
| 921 | Attempt-dependent assignment to 969 or 1023 |
| 923 | Only the sum and difference group records 970 |
| 925 | Attempt-dependent assignment to 1079 or 972 |
| 930 | Only the circle group records 977 |
| 933 | Attempt-dependent assignment to 981 or 1117 |
| 940 | No credit |
| 968 | Incorrectly establishes 993 and 1121 without sufficient matrix evidence |

I did not independently solve every field of every AP attempt. I examined the mathematical requirements of selected groups, including the earlier failures.

### Lesson evidence

I counted the current IM1 and IM2 mappings.

| Source | Questions | Without usable skill credit |
|---|---:|---:|
| IM1 independent work | 372 | 114 |
| IM1 checkpoints | 93 | 42 |
| IM2 independent work | 384 | 106 |
| IM2 checkpoints | 96 | 45 |
| **Total** | **945** | **307** |

The excluded proportion is approximately 32.5%.

I also evaluated the current evidence mapping for all 315 older IM3 practice forms. Of these, 249 supply skill evidence.

I accept the removal of partial-operation evidence. A question can remain useful for instruction without contributing to mastery.

### Student simulations

I ran the actual graph, state, selection, history and reporting functions. I supplied database records and lesson assignments in memory.

The simulated school dates started on 4 January 2027. I used the application's Bangkok school-day calculation.

| Student | Observed result | Judgment |
|---|---|---|
| Strong IM1 student | Three initial objectives mastered in three days, with 24 combined answers | Pass |
| Strong IM2 student | Initial objective mastered in four days, with 17 answers | Pass |
| Strong IM3 late joiner | All ten Module 6 objectives mastered in 12 days, with 144 answers | Pass |
| Strong AP late joiner | All three objectives in 3.1 and 3.2 mastered in four days, with 36 answers | Pass |
| IM1 student with 24 initial misses | Initial objectives mastered in nine days, with 69 answers | Pass |
| IM2 student with 24 initial misses | Initial objective mastered in five days, with 60 answers | Pass |
| IM3 student with 24 initial misses | All ten Module 6 objectives mastered in 17 days, with 204 answers | Pass |
| AP student with 24 initial misses | Initial three objectives mastered in seven days, with 82 answers | Pass |
| Repeated uncertainty | Empty answers produce incorrect results. Subsequent correct work can restore progress. | Pass |
| Concurrent IM3 and AP enrollment | Eight AP answers left the IM3 daily count at zero. Both courses subsequently reached mastery. | Pass |
| Return after 45, 90 and 120 days | Correct work after a missed review restored the assigned objectives in the tested histories | Pass |
| Exhausted question bank | Teacher paper evidence restored mastery | Pass |
| Later-day requirement | Twelve same-day correct answers gave `proficient`. A correct answer on a later day gave `mastered`. | Pass |

#### Complete missed-review check

I established a successful history for each required skill of each objective. I advanced the date, recorded an incorrect review, recorded one correct return and advanced the date again.

I then used the actual selector to find the next opportunity for that skill.

| Course | Objective and skill pairs tested | Failures |
|---|---:|---:|
| IM1 | 358 | 0 |
| IM2 | 271 | 0 |
| IM3 | 203 | 0 |
| AP Precalculus | 144 | 0 |
| **Total** | **976** | **0** |

This resolves the main scheduling defect of review 4.

#### Question exhaustion

I exhausted the available forms of IM1 skills 0 and 1 with predominantly incorrect answers.

The teacher report identified both skills as exhausted. I supplied correct paper results through the application's paper-evidence representation.

The reports recovered after 24 additional rounds of paper evidence.

This is a substantial amount of teacher work. It provides a functioning recovery path.

### Question generation time

I generated 69,570 available questions locally. The longest individual generation time I observed was approximately 72 milliseconds.

I did not reproduce the earlier two-second generation problem.

This local result does not certify execution time in a deployed Convex transaction.

### Export and deletion

**DOES NOT BLOCK**

I inspected `convex/studentData.ts:15–231`.

- The export includes `skill_answers` and `im3_skill_attempts`.
- Large tables support additional export pages.
- The export removes credential and secret fields.
- Deletion checks the username and account ownership.
- Deletion supports repeated calls.
- Deletion removes references from earlier roster imports.
- Paper evidence uses the same answer table.

I did not execute deletion against a real account.

## 5. Known limits

| Limit | Decision | Reason |
|---|---|---|
| No teacher has inspected every link | DOES NOT BLOCK | Teacher inspection can follow release. Confirmed wrong paths still require correction when they misdirect students. |
| No real class has used the practice | DOES NOT BLOCK | The first classroom trial can follow release. Monitor the results. |
| The app cannot judge drawings or written justifications | DOES NOT BLOCK | The teacher can judge those parts. The app must accurately describe the evidence it checks. |
| About one third of IM1 and IM2 lesson questions give no mastery credit | DOES NOT BLOCK | My count supports this estimate. Excluding incomplete evidence is appropriate. |
| Some skills have no report objective | DOES NOT BLOCK | I counted 291 such skills. They can support instruction, prerequisite checks and repair. |

## 6. Exact conditions for approval

### IM1 — NOT APPROVED

1. Remove the confirmed repeated exercises in skills 36 and 1029.
2. Search the remaining graph-reading and equation banks for equivalent exercises.
3. Verify that a student cannot receive a completed exercise under another form number.
4. Preserve all 145 source objectives.
5. Preserve the corrected evidence assignments for 13.3 and 14.6.

### IM2 — NOT APPROVED

1. Correct all 15 ambiguous forms of skill 670.
2. Verify that the prompt specifies a unique answer or that the checker accepts equivalent coefficients.
3. Remove the repeated exercises in skills 36 and 1149.
4. Reconcile the five additional report objectives with the seven topic-label decisions in the source file.
5. Preserve separate addition and subtraction evidence.
6. Preserve the corrected trigonometric equation progression.

### IM3 — NOT APPROVED

1. Remove the repeated geometric series in skill 818.
2. Remove equivalent systems from skill 768.
3. Search other expression, equation and series banks for equivalent mathematics.
4. Confirm that a repeated calculation cannot supply the final result for objective 5g.
5. Preserve all 105 lesson objectives and the corrected older practice mappings.
6. Repeat the Module 6 simulation after the corrections.

### AP Precalculus — NOT APPROVED

1. Remove unsupported matrix credit from check 968 or require sufficient matrix evidence.
2. Verify that six correct scalar tank calculations cannot establish objective 4.14.B.
3. Remove the repeated equations in skill 1021.
4. Search the other trigonometric equation banks for equivalent rearrangements.
5. Preserve the 24 distinct attempts of 776.
6. Preserve all 90 AP objective codes.
7. Repeat Unit 3 practice with earlier-course gaps, missed reviews, long breaks and concurrent IM3 enrollment.

## 7. Review limits

This review was local and read-only. I did not edit files, install dependencies, commit, push or contact outside services.

I used in-memory records for the student simulations. I inspected the persistence and authorization code separately. I did not run a deployed Convex server or sign in through real student, parent and teacher accounts.

The mathematical sample does not certify every answer in the complete bank.

**I would not release any of the four courses for mastery reporting on 4 January 2027 in the reviewed state.**

The scheduling corrections are substantial. The remaining incorrect answer, repeated evidence and unsupported mastery reports are sufficient to withhold approval.